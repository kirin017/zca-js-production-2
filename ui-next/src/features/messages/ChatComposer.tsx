import { Paperclip, Send, X } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "../../shared/ui";

type ChatComposerProps = {
    targetLabel: string;
    suggestedText?: string;
    disabled?: boolean;
    onSend: (text: string, attachments: File[]) => Promise<void> | void;
};

function formatFileSize(size: number): string {
    if (!Number.isFinite(size) || size <= 0) return "0 B";
    if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    if (size >= 1024) return `${Math.round(size / 1024)} KB`;
    return `${Math.round(size)} B`;
}

function errorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return String(error);
}

export function ChatComposer({ targetLabel, suggestedText, disabled = false, onSend }: ChatComposerProps) {
    const [text, setText] = useState("");
    const [attachments, setAttachments] = useState<File[]>([]);
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);
    const isComposingRef = useRef(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (suggestedText !== undefined) {
            setText(suggestedText);
            setError("");
        }
    }, [suggestedText]);

    const trimmedText = text.trim();
    const isBusy = disabled || sending;
    const canSend = !isBusy && Boolean(trimmedText || attachments.length);

    function handleAttachmentChange(event: ChangeEvent<HTMLInputElement>) {
        const selectedFiles = Array.from(event.currentTarget.files ?? []);
        if (selectedFiles.length) {
            setAttachments((current) => [...current, ...selectedFiles]);
            setError("");
        }
    }

    function removeAttachment(indexToRemove: number) {
        setAttachments((current) => current.filter((_, index) => index !== indexToRemove));
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    async function sendNow() {
        if (!canSend) return;

        setSending(true);
        setError("");
        try {
            const filesToSend = attachments;
            await onSend(trimmedText, filesToSend);
            setText("");
            setAttachments([]);
            if (fileInputRef.current) fileInputRef.current.value = "";
        } catch (sendError) {
            setError(errorMessage(sendError));
        } finally {
            setSending(false);
        }
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void sendNow();
    }

    function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key !== "Enter" || event.shiftKey || isComposingRef.current) return;

        event.preventDefault();
        void sendNow();
    }

    return (
        <form className="chat-composer" aria-label={`Gửi tin nhắn đến ${targetLabel}`} onSubmit={handleSubmit}>
            <div className="chat-composer-target">{targetLabel}</div>

            {attachments.length ? (
                <ul className="chat-composer-attachments" aria-label="File chuẩn bị gửi">
                    {attachments.map((attachment, index) => (
                        <li key={`${attachment.name}-${attachment.size}-${attachment.lastModified}-${index}`}>
                            <span>
                                <strong>{attachment.name}</strong>
                                <span>{formatFileSize(attachment.size)}</span>
                            </span>
                            <button
                                type="button"
                                disabled={isBusy}
                                aria-label={`Xóa file ${attachment.name}`}
                                onClick={() => removeAttachment(index)}
                            >
                                <X size={14} aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}

            <div className="chat-composer-row">
                <label
                    className={
                        isBusy
                            ? "message-file-picker chat-attach-button is-disabled"
                            : "message-file-picker chat-attach-button"
                    }
                >
                    <Paperclip size={16} aria-hidden="true" />
                    <span>Đính kèm</span>
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        disabled={isBusy}
                        aria-label="Đính kèm file"
                        onChange={handleAttachmentChange}
                    />
                </label>

                <textarea
                    aria-label="Nhập tin nhắn"
                    rows={1}
                    value={text}
                    disabled={isBusy}
                    onChange={(event) => {
                        setText(event.currentTarget.value);
                        setError("");
                    }}
                    onCompositionStart={() => {
                        isComposingRef.current = true;
                    }}
                    onCompositionEnd={() => {
                        isComposingRef.current = false;
                    }}
                    onKeyDown={handleKeyDown}
                />

                <Button
                    type="submit"
                    variant="primary"
                    icon={<Send size={16} aria-hidden="true" />}
                    disabled={!canSend}
                >
                    {sending ? "Đang gửi" : "Gửi"}
                </Button>
            </div>

            {error ? (
                <div className="validation-danger" role="alert">
                    {error}
                </div>
            ) : null}
        </form>
    );
}
