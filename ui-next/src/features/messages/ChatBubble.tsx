import { Badge } from "../../shared/ui";
import { formatConversationTime } from "./messageBoxModel";
import type { SyncedMessage } from "./messageTypes";

type AttachmentRecord = Record<string, unknown>;

type ChatAttachment = {
    key: string;
    kind: "image" | "video" | "file";
    href?: string;
    preview?: string;
    title: string;
    meta?: string;
};

function isRecord(value: unknown): value is AttachmentRecord {
    return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function stringValue(value: unknown): string | undefined {
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function parseParams(value: unknown): AttachmentRecord {
    if (isRecord(value)) return value;
    if (typeof value === "string" && value.trim()) {
        try {
            const parsed = JSON.parse(value) as unknown;
            return isRecord(parsed) ? parsed : {};
        } catch {
            return {};
        }
    }

    return {};
}

function safeUrl(value: unknown): string | undefined {
    const url = stringValue(value);
    if (!url) return undefined;
    return /^(https?:\/\/|\/)/i.test(url) ? url : undefined;
}

function titleFromUrl(url?: string): string | undefined {
    if (!url) return undefined;

    const path = url.split("?")[0]?.split("#")[0] ?? "";
    const segment = path.split("/").filter(Boolean).pop();
    if (!segment) return undefined;

    try {
        return decodeURIComponent(segment);
    } catch {
        return segment;
    }
}

function fileSize(value: unknown): string | undefined {
    const size = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(size) || size <= 0) return undefined;
    if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    if (size >= 1024) return `${Math.round(size / 1024)} KB`;
    return `${Math.round(size)} B`;
}

function attachmentKind(mime: string, title: string, href?: string): ChatAttachment["kind"] {
    const searchableValue = `${title} ${href ?? ""}`.toLowerCase();
    if (mime.startsWith("image/") || /\.(png|jpe?g|gif|webp|bmp|svg)(\?|#|$)/i.test(searchableValue)) {
        return "image";
    }
    if (mime.startsWith("video/") || /\.(mp4|mov|webm|m4v|avi)(\?|#|$)/i.test(searchableValue)) {
        return "video";
    }
    return "file";
}

function attachmentItems(message: SyncedMessage): ChatAttachment[] {
    const attachments = Array.isArray(message.attachments) ? message.attachments : [];

    return attachments.flatMap((attachment, index) => {
        if (!isRecord(attachment)) return [];

        const params = parseParams(attachment.params);
        const href =
            safeUrl(attachment.href) ??
            safeUrl(attachment.url) ??
            safeUrl(attachment.fileUrl) ??
            safeUrl(params.url);
        const preview = safeUrl(attachment.thumb) ?? safeUrl(attachment.thumbUrl) ?? safeUrl(params.thumb) ?? href;
        const title =
            stringValue(attachment.title) ??
            stringValue(attachment.fileName) ??
            stringValue(attachment.name) ??
            stringValue(params.fileName) ??
            titleFromUrl(href) ??
            `Attachment ${index + 1}`;
        const mime = (
            stringValue(attachment.mime) ??
            stringValue(attachment.type) ??
            stringValue(attachment.mimeType) ??
            stringValue(params.mime) ??
            stringValue(params.type) ??
            stringValue(params.mimeType) ??
            ""
        ).toLowerCase();
        const size = fileSize(attachment.size ?? attachment.fileSize ?? params.size ?? params.fileSize);

        return [
            {
                key: `${message.message_id}-${index}-${title}`,
                kind: attachmentKind(mime, title, href),
                href,
                preview,
                title,
                meta: [mime || undefined, size].filter(Boolean).join(" · ") || undefined,
            },
        ];
    });
}

function AttachmentList({ attachments }: { attachments: ChatAttachment[] }) {
    if (!attachments.length) return null;

    return (
        <div className="chat-bubble-attachments">
            {attachments.map((attachment) => {
                if (attachment.kind === "image" && attachment.preview) {
                    return (
                        <a
                            key={attachment.key}
                            className="chat-image-attachment"
                            href={attachment.href ?? attachment.preview}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <img src={attachment.preview} alt={attachment.title} />
                            <span>{attachment.title}</span>
                        </a>
                    );
                }

                if (attachment.kind === "video" && attachment.href) {
                    return (
                        <video
                            key={attachment.key}
                            className="chat-video-attachment"
                            src={attachment.href}
                            controls
                            preload="metadata"
                            aria-label={attachment.title}
                        />
                    );
                }

                const content = (
                    <>
                        <span className="chat-file-mark">FILE</span>
                        <span className="chat-file-main">
                            <strong>{attachment.title}</strong>
                            {attachment.meta ? <span>{attachment.meta}</span> : null}
                        </span>
                    </>
                );

                return attachment.href ? (
                    <a
                        key={attachment.key}
                        className="chat-file-attachment"
                        href={attachment.href}
                        target="_blank"
                        rel="noreferrer"
                    >
                        {content}
                    </a>
                ) : (
                    <span
                        key={attachment.key}
                        className="chat-file-attachment is-disabled"
                        aria-disabled="true"
                    >
                        {content}
                    </span>
                );
            })}
        </div>
    );
}

export function ChatBubble({ message }: { message: SyncedMessage }) {
    const attachments = attachmentItems(message);
    const text = message.message_text?.trim();
    const timeValue = message.sent_at ?? message.synced_at;
    const isOutbound = message.direction === "outbound";
    const className = [
        "chat-bubble",
        isOutbound ? "chat-bubble-outbound" : "chat-bubble-inbound",
        message.hidden ? "chat-bubble-hidden" : undefined,
    ]
        .filter(Boolean)
        .join(" ");
    const senderName = message.sender_name?.trim();
    const accessibleLabel = isOutbound ? "Tin đã gửi" : `Tin đến từ ${senderName || "khách"}`;

    return (
        <article className={className} aria-label={accessibleLabel}>
            {!isOutbound && senderName ? <strong className="chat-bubble-sender">{senderName}</strong> : null}
            {message.hidden ? <Badge tone="neutral">Đã ẩn</Badge> : null}
            {text ? <p>{text}</p> : attachments.length ? null : <p>Không có nội dung văn bản</p>}
            <AttachmentList attachments={attachments} />
            <footer className="chat-bubble-meta">
                <time dateTime={timeValue}>{formatConversationTime(timeValue)}</time>
            </footer>
        </article>
    );
}
