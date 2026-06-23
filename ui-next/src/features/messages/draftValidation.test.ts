import { describe, expect, it } from "vitest";
import { validateDraftContent } from "./draftValidation";

describe("validateDraftContent", () => {
    it("warns about unresolved placeholders", () => {
        expect(validateDraftContent("Xin chao {{ten_khach}}")).toContainEqual({
            code: "placeholder",
            severity: "warning",
            message: "Còn placeholder chưa điền.",
        });
    });

    it("warns about mojibake artifacts", () => {
        expect(validateDraftContent("Xin chÃ o khÃ¡ch")).toContainEqual({
            code: "mojibake",
            severity: "warning",
            message: "Nội dung có dấu hiệu lỗi mã hóa ký tự.",
        });
    });

    it("warns about generic salutation", () => {
        expect(validateDraftContent("Em chao anh/chị, minh trao doi tiep nhe.")).toContainEqual({
            code: "generic_salutation",
            severity: "warning",
            message: "Xưng hô còn chung chung; nên cá nhân hóa trước khi gửi thật.",
        });
    });

    it("warns about long content", () => {
        expect(validateDraftContent("a".repeat(801))).toContainEqual({
            code: "length",
            severity: "warning",
            message: "Nội dung dài hơn 800 ký tự; nên rút gọn để dễ đọc.",
        });
    });

    it("returns no warnings for concise personalized content", () => {
        expect(validateDraftContent("Em chao anh Long, em gui lai thong tin minh vua trao doi.")).toEqual([]);
    });
});
