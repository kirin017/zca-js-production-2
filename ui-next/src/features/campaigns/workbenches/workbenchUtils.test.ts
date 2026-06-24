import { describe, expect, it } from "vitest";
import {
    filterQueueItems,
    filterSourceGroups,
    findTemplateRowForGroup,
    hasUnsafeZaloLink,
    parseTemplateRowsText,
    unresolvedTemplateTokens,
} from "./workbenchUtils";

describe("workbenchUtils", () => {
    it("filters source groups by search and status", () => {
        const result = filterSourceGroups(
            [
                { source_group_id: "1", source_group_name: "Healthy Moms", status: "active" },
                { source_group_id: "2", source_group_name: "Spam Group", status: "rejected" },
            ],
            { search: "healthy", status: "active" },
        );

        expect(result).toHaveLength(1);
        expect(result[0].source_group_id).toBe("1");
    });

    it("filters imported source groups by backend source_link", () => {
        const result = filterSourceGroups(
            [
                { source_group_id: "src_food", source_group_name: "Nguon F&B", source_link: "https://zalo.me/g/food" },
                {
                    source_group_id: "src_trade",
                    source_group_name: "Nguon Ban Si",
                    source_link: "https://zalo.me/g/trade",
                },
            ],
            { search: "g/food" },
        );

        expect(result.map((group) => group.source_group_id)).toEqual(["src_food"]);
    });

    it("detects unresolved double-curly placeholders", () => {
        expect(unresolvedTemplateTokens("Xin chào {{name}}, CTA {{CTA/chuyển đổi}}")).toEqual([
            "name",
            "CTA/chuyển đổi",
        ]);
    });

    it("ignores resolved placeholders using normalized variable keys", () => {
        expect(
            unresolvedTemplateTokens("CTA {{CTA/chuyen doi}} cho {{workbook_group_name}} {{missing}}", {
                "CTA/chuyển đổi": "Đặt deal hôm nay",
                workbook_group_name: "Nhom An Lanh",
            }),
        ).toEqual(["missing"]);
    });

    it("parses pasted placeholder rows and matches them by group name", () => {
        const parsed = parseTemplateRowsText("Nhóm Zalo final\tCTA/chuyển đổi\nNhom An Lanh\tĐặt deal hôm nay");

        expect(parsed.headers).toEqual(["Nhóm Zalo final", "CTA/chuyển đổi"]);
        expect(parsed.rows).toEqual([
            {
                "Nhóm Zalo final": "Nhom An Lanh",
                "CTA/chuyển đổi": "Đặt deal hôm nay",
            },
        ]);
        expect(
            findTemplateRowForGroup(
                { groupId: "src_match", groupName: "Nhom An Lanh" },
                parsed.rows,
                "Nhóm Zalo final",
            ),
        ).toEqual({
            "Nhóm Zalo final": "Nhom An Lanh",
            "CTA/chuyển đổi": "Đặt deal hôm nay",
        });
    });

    it("detects unsafe Zalo links", () => {
        expect(hasUnsafeZaloLink("javascript:alert(1)")).toBe(true);
        expect(hasUnsafeZaloLink("https://zalo.me/g/example")).toBe(false);
    });

    it("filters queue items by status and account", () => {
        const result = filterQueueItems(
            [
                { action_id: "a1", status: "failed", type: "send_message", account_id: "acc1" },
                { action_id: "a2", status: "queued", type: "post_group", account_id: "acc2" },
            ],
            { status: "failed", accountId: "acc1" },
        );

        expect(result.map((item) => item.action_id)).toEqual(["a1"]);
    });
});
