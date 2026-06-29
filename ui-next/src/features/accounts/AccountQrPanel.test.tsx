import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountQrPanel } from "./AccountQrPanel";

class MockEventSource {
    static instances: MockEventSource[] = [];
    url: string;
    listeners = new Map<string, Array<(event: MessageEvent) => void>>();
    close = vi.fn();

    constructor(url: string) {
        this.url = url;
        MockEventSource.instances.push(this);
    }

    addEventListener(event: string, callback: (event: MessageEvent) => void) {
        const current = this.listeners.get(event) ?? [];
        current.push(callback);
        this.listeners.set(event, current);
    }

    emit(event: string, data: unknown) {
        for (const callback of this.listeners.get(event) ?? []) {
            callback({ data: JSON.stringify(data) } as MessageEvent);
        }
    }
}

afterEach(() => {
    MockEventSource.instances = [];
    vi.unstubAllGlobals();
});

describe("AccountQrPanel", () => {
    it("does not start QR login refresh until the operator confirms", async () => {
        vi.stubGlobal("EventSource", MockEventSource);
        const user = userEvent.setup();

        render(<AccountQrPanel accountId="bot1" proxyUrl="http://proxy.local:8080" onDone={vi.fn()} />);

        expect(MockEventSource.instances).toHaveLength(0);

        await user.click(screen.getByRole("button", { name: "Chuẩn bị QR đăng nhập lại" }));
        expect(MockEventSource.instances).toHaveLength(0);
        expect(screen.getByText(/QR đăng nhập lại chỉ bắt đầu sau xác nhận/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Bắt đầu QR đăng nhập lại" }));
        expect(MockEventSource.instances).toHaveLength(1);
        expect(MockEventSource.instances[0].url).toBe(
            "/accounts/bot1/login/qr?proxyUrl=http%3A%2F%2Fproxy.local%3A8080",
        );
    });

    it("renders QR and done events", async () => {
        vi.stubGlobal("EventSource", MockEventSource);
        const onDone = vi.fn();
        const user = userEvent.setup();

        render(<AccountQrPanel accountId="bot1" onDone={onDone} />);

        await user.click(screen.getByRole("button", { name: "Chuẩn bị QR đăng nhập lại" }));
        await user.click(screen.getByRole("button", { name: "Bắt đầu QR đăng nhập lại" }));

        act(() => {
            MockEventSource.instances[0].emit("qr", { image: "abc" });
        });
        expect(screen.getByRole("img", { name: /QR đăng nhập lại/i })).toHaveAttribute(
            "src",
            "data:image/png;base64,abc",
        );

        act(() => {
            MockEventSource.instances[0].emit("done", { accountId: "bot1" });
        });
        expect(await screen.findByText("Đăng nhập lại thành công cho bot1.")).toBeInTheDocument();
        expect(onDone).toHaveBeenCalledOnce();
    });

    it("starts a new account QR login without an existing account id", async () => {
        vi.stubGlobal("EventSource", MockEventSource);
        const onDone = vi.fn();
        const user = userEvent.setup();

        render(<AccountQrPanel mode="login" proxyUrl="http://proxy.local:8080" onDone={onDone} />);

        expect(screen.getByRole("heading", { name: "QR đăng nhập tài khoản mới" })).toBeInTheDocument();
        expect(MockEventSource.instances).toHaveLength(0);

        await user.click(screen.getByRole("button", { name: "Chuẩn bị QR đăng nhập" }));
        expect(MockEventSource.instances).toHaveLength(0);

        await user.click(screen.getByRole("button", { name: "Bắt đầu QR đăng nhập" }));
        expect(MockEventSource.instances).toHaveLength(1);
        expect(MockEventSource.instances[0].url).toBe(
            "/accounts/login/qr?proxyUrl=http%3A%2F%2Fproxy.local%3A8080",
        );

        act(() => {
            MockEventSource.instances[0].emit("done", { accountId: "bot-new", displayName: "Bot New" });
        });
        expect(await screen.findByText("Đăng nhập thành công: Bot New.")).toBeInTheDocument();
        expect(onDone).toHaveBeenCalledWith({ accountId: "bot-new", displayName: "Bot New" });
    });
});
