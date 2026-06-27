import { useEffect, useMemo, useRef, useState } from "react";
import { classifyListenerEvent } from "./messageBoxModel";
import type { MessageThreadType } from "./messageTypes";

export type ListenerStatus = "connecting" | "connected" | "error" | "closed";

export type RefreshPayload = {
    accountId: string;
    eventName: string;
    threadId?: string;
    threadType?: MessageThreadType;
};

export type UseMessageListenersParams = {
    accountIds: string[];
    debounceMs?: number;
    onRefresh: (payload: RefreshPayload) => void;
};

function parseEventPayload(event: MessageEvent) {
    if (typeof event.data !== "string") return event.data as unknown;

    try {
        return JSON.parse(event.data) as unknown;
    } catch {
        return event.data;
    }
}

export function useMessageListeners(params: UseMessageListenersParams): { statuses: Record<string, ListenerStatus> } {
    const { accountIds, debounceMs = 350, onRefresh } = params;
    const [statuses, setStatuses] = useState<Record<string, ListenerStatus>>({});
    const sourcesRef = useRef(new Map<string, EventSource>());
    const timersRef = useRef(new Map<string, ReturnType<typeof setTimeout>>());
    const pendingRefreshRef = useRef(new Map<string, RefreshPayload>());
    const onRefreshRef = useRef(onRefresh);
    const debounceMsRef = useRef(debounceMs);
    const accountKey = accountIds.join("|");
    const activeAccountIds = useMemo(() => Array.from(new Set(accountIds.filter(Boolean))), [accountKey]);

    useEffect(() => {
        onRefreshRef.current = onRefresh;
    }, [onRefresh]);

    useEffect(() => {
        debounceMsRef.current = debounceMs;
    }, [debounceMs]);

    useEffect(() => {
        function clearPending(accountId: string) {
            const timer = timersRef.current.get(accountId);
            if (timer) clearTimeout(timer);
            timersRef.current.delete(accountId);
            pendingRefreshRef.current.delete(accountId);
        }

        function scheduleRefresh(payload: RefreshPayload) {
            clearPending(payload.accountId);
            pendingRefreshRef.current.set(payload.accountId, payload);
            const timer = setTimeout(() => {
                const pending = pendingRefreshRef.current.get(payload.accountId);
                timersRef.current.delete(payload.accountId);
                pendingRefreshRef.current.delete(payload.accountId);
                if (pending) onRefreshRef.current(pending);
            }, debounceMsRef.current);
            timersRef.current.set(payload.accountId, timer);
        }

        function setAccountStatus(accountId: string, status: ListenerStatus) {
            setStatuses((current) => ({ ...current, [accountId]: status }));
        }

        const activeSet = new Set(activeAccountIds);

        for (const [accountId, source] of sourcesRef.current) {
            if (!activeSet.has(accountId)) {
                source.close();
                sourcesRef.current.delete(accountId);
                clearPending(accountId);
                setAccountStatus(accountId, "closed");
            }
        }

        for (const accountId of activeAccountIds) {
            if (sourcesRef.current.has(accountId)) continue;
            if (typeof EventSource === "undefined") {
                setAccountStatus(accountId, "closed");
                continue;
            }

            const source = new EventSource(`/api/${encodeURIComponent(accountId)}/listen`);
            sourcesRef.current.set(accountId, source);
            setAccountStatus(accountId, "connecting");

            const connect = () => setAccountStatus(accountId, "connected");
            source.addEventListener("ready", connect);
            source.addEventListener("connected", connect);
            source.addEventListener("error", () => setAccountStatus(accountId, "error"));

            for (const eventName of ["message", "old_messages"]) {
                source.addEventListener(eventName, (event) => {
                    const hint = classifyListenerEvent(eventName, parseEventPayload(event));
                    if (!hint.shouldRefresh) return;

                    scheduleRefresh({
                        accountId,
                        eventName,
                        threadId: hint.threadId,
                        threadType: hint.threadType,
                    });
                });
            }
        }
    }, [activeAccountIds]);

    useEffect(() => {
        return () => {
            for (const timer of timersRef.current.values()) {
                clearTimeout(timer);
            }
            timersRef.current.clear();
            pendingRefreshRef.current.clear();

            for (const source of sourcesRef.current.values()) {
                source.close();
            }
            sourcesRef.current.clear();
        };
    }, []);

    return { statuses };
}
