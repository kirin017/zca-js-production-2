import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useMessageListeners } from "./useMessageListeners";

class MockEventSource extends EventTarget {
    static instances: MockEventSource[] = [];

    readonly url: string;
    close = vi.fn();

    constructor(url: string | URL) {
        super();
        this.url = String(url);
        MockEventSource.instances.push(this);
    }
}

function dispatchSse(source: MockEventSource, eventName: string, data: unknown) {
    source.dispatchEvent(new MessageEvent(eventName, { data: JSON.stringify(data) }));
}

afterEach(() => {
    MockEventSource.instances = [];
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("useMessageListeners", () => {
    it("opens one EventSource per active account and closes removed and unmounted streams", () => {
        vi.stubGlobal("EventSource", MockEventSource);

        const { rerender, unmount } = renderHook(
            ({ accountIds }) => useMessageListeners({ accountIds, onRefresh: vi.fn() }),
            { initialProps: { accountIds: ["bot1", "bot2"] } },
        );

        expect(MockEventSource.instances).toHaveLength(2);
        expect(MockEventSource.instances[0].url).toBe("/api/bot1/listen");
        expect(MockEventSource.instances[1].url).toBe("/api/bot2/listen");

        rerender({ accountIds: ["bot2"] });

        expect(MockEventSource.instances[0].close).toHaveBeenCalledTimes(1);
        expect(MockEventSource.instances[1].close).not.toHaveBeenCalled();

        unmount();

        expect(MockEventSource.instances[1].close).toHaveBeenCalledTimes(1);
    });

    it("debounces message refresh callbacks with the latest classified payload", () => {
        vi.useFakeTimers();
        vi.stubGlobal("EventSource", MockEventSource);
        const onRefresh = vi.fn();

        renderHook(() =>
            useMessageListeners({
                accountIds: ["bot1"],
                debounceMs: 200,
                onRefresh,
            }),
        );

        act(() => {
            dispatchSse(MockEventSource.instances[0], "message", { threadId: "old", type: 0 });
            dispatchSse(MockEventSource.instances[0], "message", { threadId: "u1", type: 0 });
            vi.advanceTimersByTime(199);
        });

        expect(onRefresh).not.toHaveBeenCalled();

        act(() => {
            vi.advanceTimersByTime(1);
        });

        expect(onRefresh).toHaveBeenCalledOnce();
        expect(onRefresh).toHaveBeenCalledWith({
            accountId: "bot1",
            eventName: "message",
            threadId: "u1",
            threadType: "user",
        });
    });

    it("tracks listener status transitions", () => {
        vi.stubGlobal("EventSource", MockEventSource);

        const { result } = renderHook(() => useMessageListeners({ accountIds: ["bot1"], onRefresh: vi.fn() }));

        expect(result.current.statuses.bot1).toBe("connecting");

        act(() => {
            dispatchSse(MockEventSource.instances[0], "ready", { message: "connected" });
        });
        expect(result.current.statuses.bot1).toBe("connected");

        act(() => {
            MockEventSource.instances[0].dispatchEvent(new Event("error"));
        });
        expect(result.current.statuses.bot1).toBe("error");
    });

    it("does not crash when EventSource is unavailable", () => {
        vi.stubGlobal("EventSource", undefined);

        const { result } = renderHook(() => useMessageListeners({ accountIds: ["bot1"], onRefresh: vi.fn() }));

        expect(result.current.statuses.bot1).toBe("closed");
        expect(MockEventSource.instances).toHaveLength(0);
    });
});
