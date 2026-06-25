import { Paperclip, Send, WandSparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Panel } from "../../shared/ui";
import { validateDraftContent } from "./draftValidation";
import {
    MOCK_MESSAGE_DRAFT_TEMPLATES,
    type MessageDraft,
    type MessageDraftTemplate,
    type SaveMessageDraftBody,
} from "./messageDraftTypes";
import type { MessageThreadType } from "./messageTypes";

type DraftLoadStatus = "idle" | "loading" | "success" | "error";
type DraftActionStatus = "idle" | "loading" | "success" | "error";

type DraftConversation = {
    accountId: string;
    threadType: MessageThreadType;
    threadId: string;
    title: string;
};

type DraftComposerPanelProps = {
    conversation?: DraftConversation;
    draft: MessageDraft | null;
    loadStatus: DraftLoadStatus;
    actionStatus: DraftActionStatus;
    actionMessage?: string;
    error?: string;
    onSave: (body: SaveMessageDraftBody) => Promise<void> | void;
    onDelete: () => Promise<void> | void;
    onSend?: (text: string, attachments?: File[]) => Promise<void> | void;
    aiInstructionDefault?: string;
    onSuggestAi?: (instruction: string) => Promise<string> | string;
};

function formatDraftTime(value?: string) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" }).format(date);
}

function templateById(templateId: string): MessageDraftTemplate | undefined {
    return MOCK_MESSAGE_DRAFT_TEMPLATES.find((template) => template.id === templateId);
}

function formatFileSize(size: number): string {
    if (!Number.isFinite(size) || size <= 0) return "0 B";
    if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    if (size >= 1024) return `${Math.round(size / 1024)} KB`;
    return `${Math.round(size)} B`;
}

export function DraftComposerPanel({
    conversation,
    draft,
    loadStatus,
    actionStatus,
    actionMessage,
    error,
    onSave,
    onDelete,
    onSend,
    aiInstructionDefault = "",
    onSuggestAi,
}: DraftComposerPanelProps) {
    const [selectedTemplateId, setSelectedTemplateId] = useState("");
    const [content, setContent] = useState("");
    const [attachments, setAttachments] = useState<File[]>([]);
    const [aiInstruction, setAiInstruction] = useState(aiInstructionDefault);
    const [suggestStatus, setSuggestStatus] = useState<DraftActionStatus>("idle");
    const [suggestMessage, setSuggestMessage] = useState<string | undefined>();
    const [sendConfirmOpen, setSendConfirmOpen] = useState(false);
    const attachmentInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setSelectedTemplateId(draft?.templateId ?? "");
        setContent(draft?.content ?? "");
        setAttachments([]);
        setAiInstruction(aiInstructionDefault);
        setSuggestStatus("idle");
        setSuggestMessage(undefined);
        setSendConfirmOpen(false);
        if (attachmentInputRef.current) attachmentInputRef.current.value = "";
    }, [aiInstructionDefault, conversation?.accountId, conversation?.threadType, conversation?.threadId, draft]);

    const trimmedContent = content.trim();
    const warnings = useMemo(() => validateDraftContent(content), [content]);
    const isBusy = loadStatus === "loading" || actionStatus === "loading" || suggestStatus === "loading";
    const canSend = Boolean(onSend && (trimmedContent || attachments.length));
    const attachmentSummary = attachments.length
        ? `${attachments.length} file đính kèm: ${attachments.map((attachment) => attachment.name).join(", ")}`
        : "";

    if (!conversation) {
        return (
            <Panel title="Draft hiện tại" description="Draft không lẫn với timeline tin nhắn thật.">
                <div className="account-state">Chọn hội thoại để tạo draft.</div>
            </Panel>
        );
    }

    function handleTemplateChange(templateId: string) {
        setSelectedTemplateId(templateId);
        const template = templateById(templateId);
        if (template) setContent(template.content);
    }

    async function handleSuggestAi() {
        if (!onSuggestAi) return;

        setSuggestStatus("loading");
        setSuggestMessage(undefined);
        try {
            const instruction = aiInstruction.trim() || aiInstructionDefault.trim();
            const text = await onSuggestAi(instruction);
            setSelectedTemplateId("");
            setContent(text);
            setSuggestStatus("success");
            setSuggestMessage("Đã tạo gợi ý AI. Kiểm tra lại rồi lưu draft nếu phù hợp.");
        } catch (suggestError) {
            setSuggestStatus("error");
            setSuggestMessage(suggestError instanceof Error ? suggestError.message : String(suggestError));
        }
    }

    function handleAttachmentChange(files: FileList | null) {
        const selectedFiles = Array.from(files ?? []);
        setAttachments(selectedFiles);
        setSendConfirmOpen(false);
        if (attachmentInputRef.current) attachmentInputRef.current.value = "";
    }

    function removeAttachment(indexToRemove: number) {
        setAttachments((current) => current.filter((_, index) => index !== indexToRemove));
        setSendConfirmOpen(false);
        if (attachmentInputRef.current) attachmentInputRef.current.value = "";
    }

    async function handleConfirmSend() {
        if (!onSend || (!trimmedContent && !attachments.length)) return;

        if (attachments.length) {
            await onSend(trimmedContent, attachments);
        } else {
            await onSend(trimmedContent);
        }
        setSendConfirmOpen(false);
        setAttachments([]);
        if (attachmentInputRef.current) attachmentInputRef.current.value = "";
    }

    return (
        <Panel title="Draft hiện tại" description={`${conversation.title} · ${conversation.threadType}`}>
            <div className="form-stack message-draft-panel">
                <ol className="message-draft-steps" aria-label="Các bước tạo draft">
                    <li>Chọn mẫu</li>
                    <li>Sửa nội dung</li>
                    <li>Kiểm tra preview</li>
                    <li>Lưu draft</li>
                    <li>Gửi sau xác nhận</li>
                </ol>

                {loadStatus === "loading" ? <div className="account-state">Đang tải draft...</div> : null}
                {loadStatus === "error" ? (
                    <div className="validation-danger">Không tải được draft: {error ?? "lỗi không xác định"}</div>
                ) : null}
                {draft?.updatedAt ? (
                    <div className="account-state">Đã lưu draft lúc {formatDraftTime(draft.updatedAt)}.</div>
                ) : (
                    <div className="account-state">Chưa có draft đã lưu cho hội thoại này.</div>
                )}

                <label>
                    Chọn mẫu
                    <select
                        value={selectedTemplateId}
                        disabled={isBusy}
                        onChange={(event) => handleTemplateChange(event.target.value)}
                    >
                        <option value="">Tự nhập nội dung</option>
                        {MOCK_MESSAGE_DRAFT_TEMPLATES.map((template) => (
                            <option key={template.id} value={template.id}>
                                {template.name}
                            </option>
                        ))}
                    </select>
                </label>

                {onSuggestAi ? (
                    <label>
                        Hướng dẫn AI
                        <textarea
                            rows={3}
                            value={aiInstruction}
                            disabled={isBusy}
                            placeholder="Ví dụ: trả lời ngắn, lịch sự, nhắc MKT kiểm tra trước khi lưu."
                            onChange={(event) => setAiInstruction(event.target.value)}
                        />
                    </label>
                ) : null}

                <label>
                    Nội dung draft
                    <textarea
                        rows={7}
                        value={content}
                        disabled={isBusy}
                        placeholder="Nhập nội dung để preview và lưu draft. Chưa gửi thật ở bước này."
                        onChange={(event) => {
                            setContent(event.target.value);
                            setSendConfirmOpen(false);
                        }}
                    />
                </label>

                <div className="message-draft-attachment-control">
                    <label className={isBusy ? "message-file-picker is-disabled" : "message-file-picker"}>
                        <Paperclip size={16} aria-hidden="true" />
                        <span>Đính kèm file</span>
                        <input
                            ref={attachmentInputRef}
                            type="file"
                            multiple
                            disabled={isBusy}
                            aria-label="Đính kèm file"
                            onChange={(event) => handleAttachmentChange(event.currentTarget.files)}
                        />
                    </label>
                    {attachments.length ? (
                        <ul className="message-draft-attachment-list" aria-label="File đính kèm chuẩn bị gửi">
                            {attachments.map((attachment, index) => (
                                <li key={`${attachment.name}-${attachment.size}-${attachment.lastModified}`}>
                                    <span className="message-draft-attachment-main">
                                        <strong>{attachment.name}</strong>
                                        <span>{formatFileSize(attachment.size)}</span>
                                    </span>
                                    <button
                                        type="button"
                                        className="message-attachment-remove"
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
                </div>

                <div className="message-draft-preview" aria-label="Bản xem trước draft">
                    <strong>Bản xem trước</strong>
                    <p>{content.trim() || "Chưa có nội dung để preview."}</p>
                </div>

                <div className="message-draft-checklist" aria-label="Checklist cảnh báo">
                    <strong>Checklist</strong>
                    {warnings.length ? (
                        <ul>
                            {warnings.map((warning) => (
                                <li key={warning.code}>{warning.message}</li>
                            ))}
                        </ul>
                    ) : (
                        <p>Chưa phát hiện cảnh báo trong draft.</p>
                    )}
                </div>

                {actionMessage ? (
                    <div className={actionStatus === "error" ? "validation-danger" : "validation-success"}>
                        {actionMessage}
                    </div>
                ) : null}
                {suggestMessage ? (
                    <div className={suggestStatus === "error" ? "validation-danger" : "validation-success"}>
                        {suggestMessage}
                    </div>
                ) : null}

                {sendConfirmOpen ? (
                    <div className="message-send-confirm" role="group" aria-label="Xác nhận gửi tin nhắn">
                        <strong>Chuẩn bị gửi thật đến {conversation.title}.</strong>
                        <p>{trimmedContent || "Không có nội dung văn bản."}</p>
                        {attachmentSummary ? <p>{attachmentSummary}</p> : null}
                        <div className="button-row">
                            <Button type="button" variant="danger" disabled={isBusy} onClick={() => void handleConfirmSend()}>
                                Xác nhận gửi
                            </Button>
                            <Button type="button" disabled={isBusy} onClick={() => setSendConfirmOpen(false)}>
                                Hủy
                            </Button>
                        </div>
                    </div>
                ) : null}

                <div className="button-row">
                    <Button
                        type="button"
                        icon={<WandSparkles size={16} aria-hidden="true" />}
                        disabled={isBusy || !onSuggestAi}
                        onClick={() => void handleSuggestAi()}
                    >
                        {suggestStatus === "loading" ? "Đang gợi ý" : "Gợi ý AI"}
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        disabled={isBusy}
                        onClick={() =>
                            void onSave({
                                content,
                                templateId: selectedTemplateId || undefined,
                                warnings,
                            })
                        }
                    >
                        Lưu draft
                    </Button>
                    <Button type="button" variant="danger" disabled={isBusy || !draft} onClick={() => void onDelete()}>
                        Xóa draft
                    </Button>
                    <Button
                        type="button"
                        variant="danger"
                        icon={<Send size={16} aria-hidden="true" />}
                        disabled={isBusy || !canSend}
                        onClick={() => setSendConfirmOpen(true)}
                    >
                        Gửi thật
                    </Button>
                </div>
            </div>
        </Panel>
    );
}
