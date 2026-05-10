import type { ThreadType } from "../../dist/index.js";
import { getSession } from "./sessions.ts";
import { formatCurrency, isPaymentPaid } from "./payos.ts";
import { savePayment, type StoredPayment } from "./store.ts";

export async function notifyPaymentReceived(record: StoredPayment): Promise<boolean> {
    if (!isPaymentPaid(record) || record.notifiedPaidAt) return false;
    if (!record.accountId || !record.threadId || record.threadType === undefined) return false;

    const session = getSession(record.accountId);
    if (!session) return false;

    const text = [
        "Thanh toan da duoc ghi nhan.",
        `Don hang: ${record.orderCode}`,
        `So tien: ${formatCurrency(record.amountPaid || record.amount)} VND`,
        record.description ? `Noi dung: ${record.description}` : "",
    ]
        .filter(Boolean)
        .join("\n");

    await session.api.sendMessage(text, record.threadId, record.threadType as ThreadType);
    record.notifiedPaidAt = new Date().toISOString();
    savePayment(record);
    return true;
}

