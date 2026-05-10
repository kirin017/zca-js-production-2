import "./env.ts";
import { createHmac } from "node:crypto";
import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";
import type { AttachmentSource } from "../../dist/index.js";
import { getStoredPayment, loadPayments, savePayment, type StoredPayment } from "./store.ts";

const PAYOS_BASE_URL = (process.env.PAYOS_BASE_URL ?? "https://api-merchant.payos.vn").replace(/\/$/, "");
const OPEN_PAYMENT_STATUSES = new Set(["PENDING", "PROCESSING", "UNDERPAID"]);
export const PAYOS_LOCAL_TOOL_COUNT = 6;
const __dirname = dirname(fileURLToPath(import.meta.url));
const PAYOS_QR_DIR = join(__dirname, "..", "data", "payos-qr");

type PayOSConfig = {
    clientId: string;
    apiKey: string;
    checksumKey: string;
    partnerCode?: string;
    returnUrl: string;
    cancelUrl: string;
    webhookUrl?: string;
    defaultTtlMinutes: number;
};

type PayOSCreateRequest = {
    orderCode: number;
    amount: number;
    description: string;
    cancelUrl: string;
    returnUrl: string;
    expiredAt?: number;
    buyerName?: string;
    buyerEmail?: string;
    buyerPhone?: string;
    buyerAddress?: string;
};

type PayOSCreateResponse = {
    bin?: string;
    accountNumber?: string;
    accountName?: string;
    amount: number;
    description: string;
    orderCode: number;
    paymentLinkId?: string;
    status: string;
    checkoutUrl?: string;
    qrCode?: string;
};

type PayOSPaymentResponse = {
    id?: string;
    orderCode: number;
    amount: number;
    amountPaid?: number;
    amountRemaining?: number;
    status: string;
    createdAt?: string;
    canceledAt?: string;
    cancellationReason?: string;
    checkoutUrl?: string;
    description?: string;
    bin?: string;
    accountNumber?: string;
    accountName?: string;
    transactions?: unknown[];
};

type PayOSWebhookPayload = {
    code: string;
    desc: string;
    success: boolean;
    data: {
        orderCode: number;
        amount: number;
        description?: string;
        accountNumber?: string;
        reference?: string;
        transactionDateTime?: string;
        currency?: string;
        paymentLinkId?: string;
        code?: string;
        desc?: string;
        counterAccountBankId?: string;
        counterAccountBankName?: string;
        counterAccountName?: string;
        counterAccountNumber?: string;
        virtualAccountName?: string;
        virtualAccountNumber?: string;
    };
    signature: string;
};

type PayOSEnvelope<T> = {
    code: string;
    desc: string;
    success?: boolean;
    data: T;
    signature?: string;
};

export type PaymentToolContext = {
    accountId?: string;
    threadId?: string;
    threadType?: number;
    customerId?: string;
    customerName?: string;
};

export type CreateManagedPaymentArgs = {
    amount: number;
    description: string;
    ttlMinutes?: number;
    orderCode?: number;
    buyerName?: string;
    buyerEmail?: string;
    buyerPhone?: string;
    buyerAddress?: string;
};

const PAYOS_BANK_BIN_MAP: Record<string, string> = {
    "970403": "Sacombank",
    "970407": "Techcombank",
    "970415": "VietinBank",
    "970416": "ACB",
    "970418": "BIDV",
    "970422": "MB Bank",
    "970423": "TPBank",
    "970432": "VPBank",
    "970436": "Vietcombank",
    "970437": "HDBank",
    "970438": "Bảo Việt Bank",
    "970441": "VIB",
    "970443": "SHB",
    "970448": "OCB",
    "970452": "KienlongBank",
    "970454": "VietCapitalBank",
    "970455": "IBK HCM",
    "970458": "KBank",
};

function getPublicBaseUrl(): string | undefined {
    return process.env.PAYOS_PUBLIC_BASE_URL?.trim().replace(/\/$/, "");
}

function getLocalServerBaseUrl(): string {
    const port = process.env.PORT?.trim() || "3324";
    return `http://localhost:${port}`;
}

function readPayOSConfig(): PayOSConfig {
    const clientId = process.env.PAYOS_CLIENT_ID?.trim();
    const apiKey = process.env.PAYOS_API_KEY?.trim();
    const checksumKey = process.env.PAYOS_CHECKSUM_KEY?.trim();

    if (!clientId || !apiKey || !checksumKey) {
        throw new Error("Missing PAYOS_CLIENT_ID, PAYOS_API_KEY or PAYOS_CHECKSUM_KEY");
    }

    const publicBaseUrl = getPublicBaseUrl();
    const localBaseUrl = getLocalServerBaseUrl();
    const returnUrl =
        process.env.PAYOS_RETURN_URL?.trim() || (publicBaseUrl ? `${publicBaseUrl}/payos/return` : `${localBaseUrl}/payos/return`);
    const cancelUrl =
        process.env.PAYOS_CANCEL_URL?.trim() || (publicBaseUrl ? `${publicBaseUrl}/payos/cancel` : `${localBaseUrl}/payos/cancel`);

    return {
        clientId,
        apiKey,
        checksumKey,
        partnerCode: process.env.PAYOS_PARTNER_CODE?.trim(),
        returnUrl,
        cancelUrl,
        webhookUrl: publicBaseUrl ? `${publicBaseUrl}/payos/webhook` : undefined,
        defaultTtlMinutes: readPositiveNumberEnv("PAYOS_DEFAULT_TTL_MINUTES", 15),
    };
}

function readPositiveNumberEnv(name: string, fallback: number): number {
    const raw = Number(process.env[name]);
    return Number.isFinite(raw) && raw > 0 ? raw : fallback;
}

function createPaymentRequestSignature(payload: PayOSCreateRequest, checksumKey: string): string {
    const signSource = [
        `amount=${payload.amount}`,
        `cancelUrl=${payload.cancelUrl}`,
        `description=${payload.description}`,
        `orderCode=${payload.orderCode}`,
        `returnUrl=${payload.returnUrl}`,
    ].join("&");

    return createHmac("sha256", checksumKey).update(signSource).digest("hex");
}

function sortObjectDeep(value: unknown): unknown {
    if (Array.isArray(value)) return value.map((item) => sortObjectDeep(item));
    if (!value || typeof value !== "object") return value;

    return Object.fromEntries(
        Object.entries(value as Record<string, unknown>)
            .sort(([left], [right]) => left.localeCompare(right))
            .map(([key, item]) => [key, sortObjectDeep(item)]),
    );
}

function stringifySignatureValue(value: unknown): string {
    if (value === null || value === undefined) return "";
    if (Array.isArray(value) || (typeof value === "object" && value !== null)) {
        return JSON.stringify(sortObjectDeep(value));
    }
    return String(value);
}

function createObjectSignature(data: Record<string, unknown>, checksumKey: string): string {
    const signSource = Object.keys(data)
        .sort((left, right) => left.localeCompare(right))
        .map((key) => `${key}=${stringifySignatureValue(data[key])}`)
        .join("&");

    return createHmac("sha256", checksumKey).update(signSource).digest("hex");
}

async function payosRequest<T>(
    path: string,
    init: {
        method: "GET" | "POST";
        body?: Record<string, unknown>;
        verifySignature?: boolean;
        signBody?: boolean;
    },
): Promise<T> {
    const config = readPayOSConfig();
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "x-client-id": config.clientId,
        "x-api-key": config.apiKey,
    };
    if (config.partnerCode) headers["x-partner-code"] = config.partnerCode;

    const response = await fetch(`${PAYOS_BASE_URL}${path}`, {
        method: init.method,
        headers,
        body: init.body
            ? JSON.stringify(
                  init.signBody && Object.keys(init.body).length > 0
                      ? {
                            ...init.body,
                            signature: createObjectSignature(init.body, config.checksumKey),
                        }
                      : init.body,
              )
            : undefined,
    });

    const json = (await response.json()) as PayOSEnvelope<T>;
    if (!response.ok || json.code !== "00") {
        throw new Error(`payOS ${response.status}: ${json.desc || "Request failed"}`);
    }

    if (init.verifySignature && json.signature) {
        const expectedSignature = createObjectSignature(json.data as Record<string, unknown>, config.checksumKey);
        if (expectedSignature !== json.signature) {
            throw new Error("payOS response signature mismatch");
        }
    }

    return json.data;
}

function normalizeDescription(description: string, orderCode: number): string {
    const normalized = description.replace(/\s+/g, " ").trim();
    return normalized || `Thanh toan ${orderCode}`;
}

function upsertPaymentRecord(record: StoredPayment): StoredPayment {
    savePayment(record);
    return record;
}

function mergePaymentRecord(
    existing: StoredPayment | undefined,
    response: PayOSPaymentResponse | PayOSCreateResponse,
    context: PaymentToolContext = {},
): StoredPayment {
    const now = new Date().toISOString();
    return upsertPaymentRecord({
        orderCode: Number(response.orderCode),
        accountId: existing?.accountId ?? context.accountId,
        threadId: existing?.threadId ?? context.threadId,
        threadType: existing?.threadType ?? context.threadType,
        customerId: existing?.customerId ?? context.customerId,
        customerName: existing?.customerName ?? context.customerName,
        paymentLinkId: "paymentLinkId" in response ? response.paymentLinkId : response.id,
        description: response.description ?? existing?.description ?? "",
        amount: response.amount ?? existing?.amount ?? 0,
        amountPaid: "amountPaid" in response ? response.amountPaid ?? 0 : existing?.amountPaid ?? 0,
        amountRemaining:
            "amountRemaining" in response
                ? response.amountRemaining ?? 0
                : existing?.amountRemaining ?? response.amount ?? existing?.amount ?? 0,
        status: response.status ?? existing?.status ?? "PENDING",
        checkoutUrl: response.checkoutUrl ?? existing?.checkoutUrl,
        qrCode: "qrCode" in response ? response.qrCode : existing?.qrCode,
        bin: response.bin ?? existing?.bin,
        accountNumber: response.accountNumber ?? existing?.accountNumber,
        accountName: response.accountName ?? existing?.accountName,
        cancelUrl: existing?.cancelUrl,
        returnUrl: existing?.returnUrl,
        expiresAt: existing?.expiresAt,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        lastWebhookAt: existing?.lastWebhookAt,
        notifiedPaidAt: existing?.notifiedPaidAt,
        cancellationReason: "cancellationReason" in response ? response.cancellationReason ?? existing?.cancellationReason : existing?.cancellationReason,
        metadata: existing?.metadata,
        transactions: "transactions" in response ? response.transactions ?? existing?.transactions : existing?.transactions,
    });
}

export function isPayOSConfigured(): boolean {
    return Boolean(
        process.env.PAYOS_CLIENT_ID?.trim() && process.env.PAYOS_API_KEY?.trim() && process.env.PAYOS_CHECKSUM_KEY?.trim(),
    );
}

export function getPayOSConfigSummary(): Record<string, unknown> {
    const publicBaseUrl = getPublicBaseUrl();
    const localBaseUrl = getLocalServerBaseUrl();
    return {
        enabled: isPayOSConfigured(),
        baseUrl: PAYOS_BASE_URL,
        publicBaseUrl,
        webhookUrl: publicBaseUrl ? `${publicBaseUrl}/payos/webhook` : undefined,
        returnUrl: process.env.PAYOS_RETURN_URL?.trim() || (publicBaseUrl ? `${publicBaseUrl}/payos/return` : `${localBaseUrl}/payos/return`),
        cancelUrl: process.env.PAYOS_CANCEL_URL?.trim() || (publicBaseUrl ? `${publicBaseUrl}/payos/cancel` : `${localBaseUrl}/payos/cancel`),
        localFallbackBaseUrl: localBaseUrl,
        defaultTtlMinutes: readPositiveNumberEnv("PAYOS_DEFAULT_TTL_MINUTES", 15),
    };
}

export function listManagedPayments(): StoredPayment[] {
    return [...loadPayments()].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export function getManagedPaymentRecord(identifier: string): StoredPayment | undefined {
    return getStoredPayment(identifier);
}

export async function createManagedPaymentLink(
    args: CreateManagedPaymentArgs,
    context: PaymentToolContext = {},
): Promise<{ record: StoredPayment; response: PayOSCreateResponse }> {
    const config = readPayOSConfig();
    const orderCode = args.orderCode ?? Date.now();
    const description = normalizeDescription(args.description, orderCode);
    const expiredAt = Math.floor(Date.now() / 1000) + (args.ttlMinutes ?? config.defaultTtlMinutes) * 60;

    const payload: PayOSCreateRequest = {
        orderCode,
        amount: Math.round(args.amount),
        description,
        cancelUrl: config.cancelUrl,
        returnUrl: config.returnUrl,
        expiredAt,
        buyerName: args.buyerName,
        buyerEmail: args.buyerEmail,
        buyerPhone: args.buyerPhone,
        buyerAddress: args.buyerAddress,
    };

    const response = await payosRequest<PayOSCreateResponse>("/v2/payment-requests", {
        method: "POST",
        verifySignature: true,
        body: {
            ...payload,
            signature: createPaymentRequestSignature(payload, config.checksumKey),
        },
    });

    const record = upsertPaymentRecord({
        orderCode,
        accountId: context.accountId,
        threadId: context.threadId,
        threadType: context.threadType,
        customerId: context.customerId,
        customerName: context.customerName,
        paymentLinkId: response.paymentLinkId,
        description: response.description ?? description,
        amount: response.amount,
        amountPaid: 0,
        amountRemaining: response.amount,
        status: response.status,
        checkoutUrl: response.checkoutUrl,
        qrCode: response.qrCode,
        bin: response.bin,
        accountNumber: response.accountNumber,
        accountName: response.accountName,
        cancelUrl: config.cancelUrl,
        returnUrl: config.returnUrl,
        expiresAt: expiredAt,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        metadata: {
            buyerName: args.buyerName,
            buyerEmail: args.buyerEmail,
            buyerPhone: args.buyerPhone,
            buyerAddress: args.buyerAddress,
        },
        transactions: [],
    });

    return { record, response };
}

export async function refreshManagedPayment(
    identifier: string,
    context: PaymentToolContext = {},
): Promise<{ record: StoredPayment; response: PayOSPaymentResponse }> {
    const existing = getStoredPayment(identifier);
    const response = await payosRequest<PayOSPaymentResponse>(`/v2/payment-requests/${encodeURIComponent(identifier)}`, {
        method: "GET",
        verifySignature: true,
    });
    const record = mergePaymentRecord(existing, response, context);
    return { record, response };
}

export async function cancelManagedPayment(
    identifier: string,
    cancellationReason?: string,
): Promise<{ record: StoredPayment; response: PayOSPaymentResponse }> {
    const existing = getStoredPayment(identifier);
    const response = await payosRequest<PayOSPaymentResponse>(
        `/v2/payment-requests/${encodeURIComponent(identifier)}/cancel`,
        {
            method: "POST",
            verifySignature: true,
            signBody: true,
            body: cancellationReason ? { cancellationReason } : {},
        },
    );
    const record = mergePaymentRecord(existing, response);
    return { record, response };
}

export async function registerPayOSWebhookUrl(webhookUrl?: string): Promise<Record<string, unknown>> {
    const config = readPayOSConfig();
    const resolved = webhookUrl?.trim() || config.webhookUrl;
    if (!resolved) {
        throw new Error("Missing webhook URL. Set PAYOS_PUBLIC_BASE_URL or pass webhookUrl explicitly.");
    }

    const response = await payosRequest<Record<string, unknown>>("/confirm-webhook", {
        method: "POST",
        body: { webhookUrl: resolved },
    });

    return { webhookUrl: resolved, response };
}

export async function verifyAndProcessPayOSWebhook(
    payload: string | Buffer | PayOSWebhookPayload,
): Promise<{ record: StoredPayment; webhook: PayOSWebhookPayload["data"] }> {
    const config = readPayOSConfig();
    const body =
        typeof payload === "string"
            ? (JSON.parse(payload) as PayOSWebhookPayload)
            : Buffer.isBuffer(payload)
              ? (JSON.parse(payload.toString("utf-8")) as PayOSWebhookPayload)
              : payload;

    const expectedSignature = createObjectSignature(body.data as Record<string, unknown>, config.checksumKey);
    if (expectedSignature !== body.signature) {
        throw new Error("payOS webhook signature mismatch");
    }

    const existing = getStoredPayment(String(body.data.orderCode));
    let record: StoredPayment;

    try {
        const refreshed = await refreshManagedPayment(String(body.data.orderCode), {
            accountId: existing?.accountId,
            threadId: existing?.threadId,
            threadType: existing?.threadType,
            customerId: existing?.customerId,
            customerName: existing?.customerName,
        });
        record = {
            ...refreshed.record,
            lastWebhookAt: new Date().toISOString(),
            transactions: [...(refreshed.record.transactions ?? []), body.data],
        };
        savePayment(record);
    } catch {
        const now = new Date().toISOString();
        record = upsertPaymentRecord({
            orderCode: Number(body.data.orderCode),
            accountId: existing?.accountId,
            threadId: existing?.threadId,
            threadType: existing?.threadType,
            customerId: existing?.customerId,
            customerName: existing?.customerName,
            paymentLinkId: body.data.paymentLinkId,
            description: body.data.description ?? existing?.description ?? "",
            amount: body.data.amount,
            amountPaid: body.data.amount,
            amountRemaining: 0,
            status: body.data.code === "00" ? "PAID" : existing?.status ?? "UNKNOWN",
            checkoutUrl: existing?.checkoutUrl,
            qrCode: existing?.qrCode,
            bin: existing?.bin,
            accountNumber: body.data.accountNumber ?? existing?.accountNumber,
            accountName: existing?.accountName,
            cancelUrl: existing?.cancelUrl,
            returnUrl: existing?.returnUrl,
            expiresAt: existing?.expiresAt,
            createdAt: existing?.createdAt ?? now,
            updatedAt: now,
            lastWebhookAt: now,
            notifiedPaidAt: existing?.notifiedPaidAt,
            cancellationReason: existing?.cancellationReason,
            metadata: existing?.metadata,
            transactions: [...(existing?.transactions ?? []), body.data],
        });
    }

    return { record, webhook: body.data };
}

export async function buildPaymentQrAttachment(qrCode: string): Promise<AttachmentSource> {
    const size = readPositiveNumberEnv("PAYOS_QR_IMAGE_SIZE", 720);
    const buffer = await QRCode.toBuffer(qrCode, {
        type: "png",
        width: size,
        margin: 2,
        errorCorrectionLevel: "M",
    });

    await mkdir(PAYOS_QR_DIR, { recursive: true });

    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const entries = await readdir(PAYOS_QR_DIR).catch(() => []);
    await Promise.all(
        entries
            .filter((name) => name.startsWith("payos-") && name.endsWith(".png"))
            .map(async (name) => {
                const filePath = join(PAYOS_QR_DIR, name);
                try {
                    const info = await stat(filePath);
                    if (info.mtimeMs < cutoff) {
                        await rm(filePath, { force: true });
                    }
                } catch {
                    // ignore cleanup failures for stale QR files
                }
            }),
    );

    const filePath = join(PAYOS_QR_DIR, `payos-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`);
    await writeFile(filePath, buffer);
    return filePath;
}

export function isPaymentPaid(record: StoredPayment): boolean {
    return record.status === "PAID" || record.amountRemaining <= 0;
}

export function isOpenPayment(record: StoredPayment): boolean {
    return OPEN_PAYMENT_STATUSES.has(record.status);
}

export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("vi-VN").format(amount);
}

export function resolvePayOSBankName(bin?: string): string | undefined {
    if (!bin) return undefined;
    return PAYOS_BANK_BIN_MAP[bin] ?? undefined;
}

export function decoratePaymentRecord<T extends StoredPayment>(record: T): T & { bankName?: string } {
    const bankName = resolvePayOSBankName(record.bin);
    return bankName ? { ...record, bankName } : { ...record };
}

export function formatPaymentSummary(record: StoredPayment): string {
    const bankName = resolvePayOSBankName(record.bin);
    const lines = [
        `Don hang: ${record.orderCode}`,
        `So tien: ${formatCurrency(record.amount)} VND`,
        `Trang thai: ${record.status}`,
    ];

    if (record.amountPaid > 0) lines.push(`Da thanh toan: ${formatCurrency(record.amountPaid)} VND`);
    if (record.amountRemaining > 0) lines.push(`Con lai: ${formatCurrency(record.amountRemaining)} VND`);
    if (bankName) lines.push(`Ngan hang: ${bankName}`);
    else if (record.bin) lines.push(`Ma ngan hang: ${record.bin}`);
    if (record.accountNumber) lines.push(`So tai khoan: ${record.accountNumber}`);
    if (record.accountName) lines.push(`Chu tai khoan: ${record.accountName}`);
    if (record.checkoutUrl) lines.push(`Link thanh toan: ${record.checkoutUrl}`);

    return lines.join("\n");
}
