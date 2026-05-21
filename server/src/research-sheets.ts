import { createSign } from "node:crypto";
import { readFile } from "node:fs/promises";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";

export type ResearchItem = {
    createdAt: string;
    accountId: string;
    threadType: string;
    threadId: string;
    senderId?: string;
    senderName?: string;
    title: string;
    url: string;
    documentType: string;
    department: string;
    tags: string[];
    status: string;
    priority: string;
    summary: string;
    sourceText: string;
};

type ServiceAccount = {
    client_email: string;
    private_key: string;
};

type GoogleToken = {
    accessToken: string;
    expiresAt: number;
};

let cachedServiceAccount: ServiceAccount | null = null;
let cachedToken: GoogleToken | null = null;

export function isResearchSheetsConfigured(): boolean {
    return !!getSheetId() && (!!process.env.GOOGLE_SERVICE_ACCOUNT_JSON || !!process.env.GOOGLE_SERVICE_ACCOUNT_PATH);
}

export function isResearchCaptureEnabled(): boolean {
    if (!isResearchSheetsConfigured()) return false;
    return readBooleanEnv("RESEARCH_BOT_ENABLED", true);
}

export function shouldReplyOnAutoCapture(): boolean {
    return readBooleanEnv("RESEARCH_REPLY_ON_AUTO", false);
}

export function shouldReplyOnCommandCapture(): boolean {
    return readBooleanEnv("RESEARCH_REPLY_ON_COMMAND", false);
}

export function getResearchSheetName(): string {
    return process.env.RESEARCH_SHEET_NAME?.trim() || "Research Inbox";
}

export function getResearchCommandPrefixes(): string[] {
    const raw = process.env.RESEARCH_COMMAND_PREFIXES ?? "/luu,/lưu,/save,/research";
    return raw
        .split(",")
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean);
}

export function detectResearchCommand(text: string): boolean {
    const trimmed = text.trim().toLowerCase();
    return getResearchCommandPrefixes().some((prefix) => trimmed === prefix || trimmed.startsWith(`${prefix} `));
}

export async function appendResearchItems(items: ResearchItem[]): Promise<void> {
    if (!items.length) return;

    const sheetId = getSheetId();
    if (!sheetId) throw new Error("Missing RESEARCH_SHEET_ID");

    await ensureResearchHeader(sheetId);
    await appendValues(sheetId, `${quoteSheetName(getResearchSheetName())}!A:O`, items.map(itemToRow));
}

async function ensureResearchHeader(sheetId: string): Promise<void> {
    await ensureSheetExists(sheetId, getResearchSheetName());

    const range = `${quoteSheetName(getResearchSheetName())}!A1:O1`;
    const token = await getAccessToken();
    const response = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(range)}`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        },
    );

    if (!response.ok) {
        throw new Error(`Google Sheets read failed ${response.status}: ${await response.text()}`);
    }

    const json = (await response.json()) as { values?: unknown[][] };
    if (Array.isArray(json.values) && json.values.length > 0 && json.values[0]?.length) return;

    await updateValues(sheetId, range, [RESEARCH_HEADERS]);
}

async function ensureSheetExists(sheetId: string, sheetName: string): Promise<void> {
    const token = await getAccessToken();
    const metadataResponse = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}?fields=sheets.properties.title`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        },
    );

    if (!metadataResponse.ok) {
        throw new Error(`Google Sheets metadata failed ${metadataResponse.status}: ${await metadataResponse.text()}`);
    }

    const metadata = (await metadataResponse.json()) as { sheets?: Array<{ properties?: { title?: string } }> };
    const exists = (metadata.sheets ?? []).some((sheet) => sheet.properties?.title === sheetName);
    if (exists) return;

    const createResponse = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}:batchUpdate`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                requests: [
                    {
                        addSheet: {
                            properties: {
                                title: sheetName,
                            },
                        },
                    },
                ],
            }),
        },
    );

    if (!createResponse.ok) {
        throw new Error(`Google Sheets create sheet failed ${createResponse.status}: ${await createResponse.text()}`);
    }
}

async function appendValues(sheetId: string, range: string, values: unknown[][]): Promise<void> {
    const token = await getAccessToken();
    const url = new URL(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(range)}:append`,
    );
    url.searchParams.set("valueInputOption", "USER_ENTERED");
    url.searchParams.set("insertDataOption", "INSERT_ROWS");

    const response = await fetch(url, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ values }),
    });

    if (!response.ok) {
        throw new Error(`Google Sheets append failed ${response.status}: ${await response.text()}`);
    }
}

async function updateValues(sheetId: string, range: string, values: unknown[][]): Promise<void> {
    const token = await getAccessToken();
    const url = new URL(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(range)}`,
    );
    url.searchParams.set("valueInputOption", "USER_ENTERED");

    const response = await fetch(url, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ values }),
    });

    if (!response.ok) {
        throw new Error(`Google Sheets update failed ${response.status}: ${await response.text()}`);
    }
}

async function getAccessToken(): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    if (cachedToken && cachedToken.expiresAt - 60 > now) return cachedToken.accessToken;

    const serviceAccount = await loadServiceAccount();
    const assertion = createJwtAssertion(serviceAccount, now);
    const body = new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion,
    });

    const response = await fetch(GOOGLE_TOKEN_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
    });

    if (!response.ok) {
        throw new Error(`Google token failed ${response.status}: ${await response.text()}`);
    }

    const json = (await response.json()) as { access_token?: string; expires_in?: number };
    if (!json.access_token) throw new Error("Google token response did not include access_token");

    cachedToken = {
        accessToken: json.access_token,
        expiresAt: now + (json.expires_in ?? 3600),
    };
    return cachedToken.accessToken;
}

async function loadServiceAccount(): Promise<ServiceAccount> {
    if (cachedServiceAccount) return cachedServiceAccount;

    const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON
        ?? (process.env.GOOGLE_SERVICE_ACCOUNT_PATH
            ? await readFile(process.env.GOOGLE_SERVICE_ACCOUNT_PATH, "utf-8")
            : undefined);
    if (!raw) throw new Error("Missing GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_SERVICE_ACCOUNT_PATH");

    const parsed = JSON.parse(raw) as Partial<ServiceAccount>;
    if (!parsed.client_email || !parsed.private_key) {
        throw new Error("Google service account must include client_email and private_key");
    }

    cachedServiceAccount = {
        client_email: parsed.client_email,
        private_key: parsed.private_key,
    };
    return cachedServiceAccount;
}

function createJwtAssertion(serviceAccount: ServiceAccount, now: number): string {
    const header = {
        alg: "RS256",
        typ: "JWT",
    };
    const claim = {
        iss: serviceAccount.client_email,
        scope: GOOGLE_SHEETS_SCOPE,
        aud: GOOGLE_TOKEN_URL,
        exp: now + 3600,
        iat: now,
    };
    const signingInput = `${base64UrlJson(header)}.${base64UrlJson(claim)}`;
    const signer = createSign("RSA-SHA256");
    signer.update(signingInput);
    signer.end();
    return `${signingInput}.${signer.sign(serviceAccount.private_key, "base64url")}`;
}

function base64UrlJson(value: unknown): string {
    return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function getSheetId(): string | undefined {
    return process.env.RESEARCH_SHEET_ID?.trim();
}

function quoteSheetName(name: string): string {
    return `'${name.replace(/'/g, "''")}'`;
}

function readBooleanEnv(name: string, fallback: boolean): boolean {
    const raw = process.env[name]?.trim().toLowerCase();
    if (!raw) return fallback;
    if (["1", "true", "yes", "y", "on"].includes(raw)) return true;
    if (["0", "false", "no", "n", "off"].includes(raw)) return false;
    return fallback;
}

function itemToRow(item: ResearchItem): string[] {
    return [
        item.createdAt,
        item.accountId,
        item.threadType,
        item.threadId,
        item.senderName ?? "",
        item.senderId ?? "",
        item.title,
        item.url,
        item.documentType,
        item.department,
        item.tags.join(", "),
        item.status,
        item.priority,
        item.summary,
        item.sourceText,
    ];
}

const RESEARCH_HEADERS = [
    "Created At",
    "Account ID",
    "Thread Type",
    "Thread ID",
    "Sender Name",
    "Sender ID",
    "Title",
    "URL",
    "Type",
    "Department",
    "Tags",
    "Status",
    "Priority",
    "Summary",
    "Source Text",
];
