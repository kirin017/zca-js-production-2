export const LISTENER_EVENT_TYPES = [
    "ready",
    "ping",
    "message",
    "reaction",
    "undo",
    "typing",
    "group_event",
    "friend_event",
    "seen_messages",
    "delivered_messages",
    "upload_attachment",
    "old_messages",
    "old_reactions",
    "connected",
    "disconnected",
    "error",
] as const;

export type ListenerEventType = (typeof LISTENER_EVENT_TYPES)[number];

export type ListenerConnectionState = "disconnected" | "connecting" | "connected" | "error";

export type ListenerLogEntry = {
    id: string;
    type: ListenerEventType;
    receivedAt: string;
    payload: unknown;
};
