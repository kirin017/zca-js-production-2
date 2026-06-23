import type { MessageDraftWarning } from "./messageDraftTypes";

export function validateDraftContent(content: string): MessageDraftWarning[] {
    const warnings: MessageDraftWarning[] = [];

    if (/\{\{[^}]+}}/.test(content)) {
        warnings.push({
            code: "placeholder",
            severity: "warning",
            message: "Còn placeholder chưa điền.",
        });
    }

    if (/[ÃÂ�]/.test(content)) {
        warnings.push({
            code: "mojibake",
            severity: "warning",
            message: "Nội dung có dấu hiệu lỗi mã hóa ký tự.",
        });
    }

    if (content.toLowerCase().includes("anh/chị")) {
        warnings.push({
            code: "generic_salutation",
            severity: "warning",
            message: "Xưng hô còn chung chung; nên cá nhân hóa trước khi gửi thật.",
        });
    }

    if (content.length > 800) {
        warnings.push({
            code: "length",
            severity: "warning",
            message: "Nội dung dài hơn 800 ký tự; nên rút gọn để dễ đọc.",
        });
    }

    return warnings;
}
