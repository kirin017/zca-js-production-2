import { Bot, CheckCircle2, RefreshCcw, Save, X } from "lucide-react";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { Button } from "../../shared/ui";

export type ChatToolsDrawerProps = {
    open: boolean;
    title: string;
    handled: boolean;
    busy?: boolean;
    message?: string;
    onClose: () => void;
    onSetHandled: (handled: boolean) => void;
    onSuggestAi: () => void;
    onSaveCrm: () => void;
    onSyncRecent: () => void;
};

export function ChatToolsDrawer({
    open,
    title,
    handled,
    busy = false,
    message,
    onClose,
    onSetHandled,
    onSuggestAi,
    onSaveCrm,
    onSyncRecent,
}: ChatToolsDrawerProps) {
    const drawerRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!open) return undefined;

        const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
        drawerRef.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();

        return () => {
            previousFocus?.focus();
        };
    }, [open]);

    if (!open) return null;

    function focusableElements() {
        return Array.from(
            drawerRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [],
        );
    }

    function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
        if (event.key === "Escape") {
            event.preventDefault();
            onClose();
            return;
        }

        if (event.key !== "Tab") return;

        const focusable = focusableElements();
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
            return;
        }

        if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    return (
        <aside
            ref={drawerRef}
            className="chat-tools-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={`Công cụ hội thoại ${title}`}
            onKeyDown={handleKeyDown}
        >
            <header className="chat-tools-drawer-header">
                <div>
                    <div className="eyebrow">Công cụ</div>
                    <h2>{title}</h2>
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    icon={<X size={16} aria-hidden="true" />}
                    onClick={onClose}
                >
                    Đóng công cụ
                </Button>
            </header>

            <section className="chat-tools-drawer-section" aria-labelledby="chat-tools-status-heading">
                <h3 id="chat-tools-status-heading">Trạng thái</h3>
                <Button
                    type="button"
                    variant={handled ? "secondary" : "primary"}
                    icon={<CheckCircle2 size={16} aria-hidden="true" />}
                    disabled={busy}
                    onClick={() => onSetHandled(!handled)}
                >
                    {handled ? "Chuyển về chưa xử lý" : "Đánh dấu đã xử lý"}
                </Button>
            </section>

            <section className="chat-tools-drawer-section" aria-labelledby="chat-tools-reply-heading">
                <h3 id="chat-tools-reply-heading">Trả lời</h3>
                <Button
                    type="button"
                    icon={<Bot size={16} aria-hidden="true" />}
                    disabled={busy}
                    onClick={onSuggestAi}
                >
                    Gợi ý AI
                </Button>
            </section>

            <section className="chat-tools-drawer-section" aria-labelledby="chat-tools-data-heading">
                <h3 id="chat-tools-data-heading">Dữ liệu</h3>
                <div className="button-row">
                    <Button
                        type="button"
                        icon={<Save size={16} aria-hidden="true" />}
                        disabled={busy}
                        onClick={onSaveCrm}
                    >
                        Lưu CRM
                    </Button>
                    <Button
                        type="button"
                        icon={<RefreshCcw size={16} aria-hidden="true" />}
                        disabled={busy}
                        onClick={onSyncRecent}
                    >
                        Đồng bộ gần đây
                    </Button>
                </div>
            </section>

            {message ? <div className="account-state">{message}</div> : null}
        </aside>
    );
}
