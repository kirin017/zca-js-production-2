import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatToolsDrawer } from "./ChatToolsDrawer";

describe("ChatToolsDrawer", () => {
    const defaultProps = {
        open: true,
        title: "Khách A",
        handled: false,
        onClose: vi.fn(),
        onSetHandled: vi.fn(),
        onSuggestAi: vi.fn(),
        onSaveCrm: vi.fn(),
        onSyncRecent: vi.fn(),
    };

    it("does not render when closed", () => {
        render(<ChatToolsDrawer {...defaultProps} open={false} />);

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("runs secondary actions from drawer", async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        const onSetHandled = vi.fn();
        const onSuggestAi = vi.fn();
        const onSaveCrm = vi.fn();
        const onSyncRecent = vi.fn();
        render(
            <ChatToolsDrawer
                {...defaultProps}
                message="Đã đồng bộ lúc 09:00."
                onClose={onClose}
                onSetHandled={onSetHandled}
                onSuggestAi={onSuggestAi}
                onSaveCrm={onSaveCrm}
                onSyncRecent={onSyncRecent}
            />,
        );

        const drawer = screen.getByRole("dialog", { name: "Công cụ hội thoại Khách A" });
        expect(drawer).toHaveClass("chat-tools-drawer");
        expect(within(drawer).getByText("Công cụ")).toBeInTheDocument();
        expect(within(drawer).getByRole("heading", { name: "Khách A" })).toBeInTheDocument();
        expect(within(drawer).getByText("Đã đồng bộ lúc 09:00.")).toHaveClass("account-state");

        await user.click(within(drawer).getByRole("button", { name: "Đánh dấu đã xử lý" }));
        await user.click(within(drawer).getByRole("button", { name: "Gợi ý AI" }));
        await user.click(within(drawer).getByRole("button", { name: "Lưu CRM" }));
        await user.click(within(drawer).getByRole("button", { name: "Đồng bộ gần đây" }));
        await user.click(within(drawer).getByRole("button", { name: "Đóng công cụ" }));

        expect(onSetHandled).toHaveBeenCalledWith(true);
        expect(onSuggestAi).toHaveBeenCalledTimes(1);
        expect(onSaveCrm).toHaveBeenCalledTimes(1);
        expect(onSyncRecent).toHaveBeenCalledTimes(1);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("toggles handled conversations back to unhandled and disables actions while busy", async () => {
        const user = userEvent.setup();
        const onSetHandled = vi.fn();
        const onSuggestAi = vi.fn();
        const onSaveCrm = vi.fn();
        const onSyncRecent = vi.fn();
        render(
            <ChatToolsDrawer
                {...defaultProps}
                handled
                busy
                onSetHandled={onSetHandled}
                onSuggestAi={onSuggestAi}
                onSaveCrm={onSaveCrm}
                onSyncRecent={onSyncRecent}
            />,
        );

        const drawer = screen.getByRole("dialog", { name: "Công cụ hội thoại Khách A" });
        const handledButton = within(drawer).getByRole("button", { name: "Chuyển về chưa xử lý" });

        expect(handledButton).toHaveClass("ui-button-secondary");
        expect(handledButton).toBeDisabled();
        expect(within(drawer).getByRole("button", { name: "Gợi ý AI" })).toBeDisabled();
        expect(within(drawer).getByRole("button", { name: "Lưu CRM" })).toBeDisabled();
        expect(within(drawer).getByRole("button", { name: "Đồng bộ gần đây" })).toBeDisabled();

        await user.click(handledButton);

        expect(onSetHandled).not.toHaveBeenCalled();
        expect(onSuggestAi).not.toHaveBeenCalled();
        expect(onSaveCrm).not.toHaveBeenCalled();
        expect(onSyncRecent).not.toHaveBeenCalled();
    });

    it("manages modal focus, Escape close, and focus containment", async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        const trigger = document.createElement("button");
        trigger.textContent = "Mở công cụ";
        document.body.append(trigger);
        trigger.focus();

        const { rerender } = render(<ChatToolsDrawer {...defaultProps} onClose={onClose} />);
        const drawer = screen.getByRole("dialog", { name: "Công cụ hội thoại Khách A" });
        const closeButton = within(drawer).getByRole("button", { name: "Đóng công cụ" });
        const lastButton = within(drawer).getByRole("button", { name: "Đồng bộ gần đây" });

        expect(closeButton).toHaveFocus();

        await user.keyboard("{Escape}");
        expect(onClose).toHaveBeenCalledOnce();

        lastButton.focus();
        await user.tab();
        expect(closeButton).toHaveFocus();

        await user.tab({ shift: true });
        expect(lastButton).toHaveFocus();

        rerender(<ChatToolsDrawer {...defaultProps} open={false} onClose={onClose} />);
        expect(trigger).toHaveFocus();
        trigger.remove();
    });
});
