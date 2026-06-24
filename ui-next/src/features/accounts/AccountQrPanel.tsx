import { useEffect, useRef, useState } from "react";
import { Button, Panel } from "../../shared/ui";
import { buildAccountQrLoginUrl, buildNewAccountQrLoginUrl } from "./accountOperationsApi";

type QrPanelState = "idle" | "confirming" | "streaming" | "success" | "error";

type AccountQrPanelProps = {
    mode?: "login" | "relogin";
    accountId?: string;
    proxyUrl?: string;
    proxyOptions?: Array<{ value: string; label: string }>;
    onProxyUrlChange?: (value: string) => void;
    onDone: (result?: Record<string, unknown>) => void | Promise<void>;
};

function parseEventData(event: MessageEvent): Record<string, unknown> {
    try {
        const parsed = JSON.parse(String(event.data));
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
    } catch {
        return {};
    }
}

export function AccountQrPanel({
    mode = "relogin",
    accountId,
    proxyUrl,
    proxyOptions,
    onProxyUrlChange,
    onDone,
}: AccountQrPanelProps) {
    const [state, setState] = useState<QrPanelState>("idle");
    const isLogin = mode === "login";
    const [message, setMessage] = useState(isLogin ? "QR đăng nhập chưa bắt đầu." : "QR relogin chưa bắt đầu.");
    const [qrImage, setQrImage] = useState<string | undefined>();
    const sourceRef = useRef<EventSource | undefined>(undefined);

    useEffect(() => {
        return () => {
            sourceRef.current?.close();
        };
    }, []);

    function closeSource(source: EventSource) {
        source.close();
        if (sourceRef.current === source) {
            sourceRef.current = undefined;
        }
    }

    function startStream() {
        sourceRef.current?.close();
        setState("streaming");
        setMessage("Đang chờ QR từ Zalo...");
        setQrImage(undefined);

        if (!isLogin && !accountId) {
            setState("error");
            setMessage("Thiếu account id để QR relogin.");
            return;
        }

        const source = new EventSource(
            isLogin ? buildNewAccountQrLoginUrl(proxyUrl) : buildAccountQrLoginUrl(accountId ?? "", proxyUrl),
        );
        sourceRef.current = source;

        source.addEventListener("qr", (event) => {
            const data = parseEventData(event as MessageEvent);
            setQrImage(typeof data.image === "string" ? data.image : undefined);
            setMessage(isLogin ? "Quét QR bằng tài khoản cần thêm." : "Quét QR bằng đúng tài khoản cần relogin.");
        });
        source.addEventListener("scanned", () => setMessage("QR đã được quét. Chờ xác nhận trên thiết bị."));
        source.addEventListener("expired", () => {
            setState("error");
            setMessage("QR đã hết hạn. Bấm chuẩn bị để tạo lại.");
            closeSource(source);
        });
        source.addEventListener("declined", () => {
            setState("error");
            setMessage("QR đã bị từ chối trên thiết bị.");
            closeSource(source);
        });
        source.addEventListener("qr_error", (event) => {
            const data = parseEventData(event as MessageEvent);
            setState("error");
            setMessage(
                typeof data.error === "string"
                    ? data.error
                    : isLogin ? "QR đăng nhập thất bại." : "QR relogin thất bại.",
            );
            closeSource(source);
        });
        source.addEventListener("done", (event) => {
            const data = parseEventData(event as MessageEvent);
            const doneAccountId = typeof data.accountId === "string" ? data.accountId : accountId;
            const displayName = typeof data.displayName === "string" ? data.displayName : undefined;
            setState("success");
            setMessage(
                isLogin
                    ? `Đăng nhập thành công: ${displayName || doneAccountId || "tài khoản mới"}.`
                    : `Đăng nhập lại thành công cho ${doneAccountId}.`,
            );
            closeSource(source);
            void onDone(data);
        });
        source.onerror = () => {
            setState("error");
            setMessage(
                isLogin
                    ? "Mất kết nối QR đăng nhập. Bấm chuẩn bị để thử lại."
                    : "Mất kết nối QR relogin. Bấm chuẩn bị để thử lại.",
            );
            closeSource(source);
        };
    }

    return (
        <Panel
            title={isLogin ? "QR đăng nhập tài khoản mới" : "QR relogin"}
            description={
                isLogin
                    ? "Thêm tài khoản trực tiếp trong UI mới; QR chỉ mở sau xác nhận."
                    : "Không tự khởi động QR khi mở tab."
            }
        >
            <div className="form-stack account-qr-panel">
                <div className={state === "error" ? "validation-danger" : "account-state"}>{message}</div>
                {isLogin && proxyOptions ? (
                    <label>
                        Proxy cho QR đăng nhập
                        <select value={proxyUrl ?? ""} onChange={(event) => onProxyUrlChange?.(event.target.value)}>
                            <option value="">Không dùng proxy</option>
                            {proxyOptions.map((option) => (
                                <option key={`${option.value}-${option.label}`} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </label>
                ) : null}
                {state === "confirming" ? (
                    <div className="validation-danger">
                        {isLogin
                            ? "QR đăng nhập chỉ bắt đầu sau xác nhận. Hãy dùng đúng thiết bị và tài khoản cần thêm."
                            : "QR relogin chỉ bắt đầu sau xác nhận. Hãy dùng đúng thiết bị và tài khoản tương ứng."}
                    </div>
                ) : null}
                {qrImage ? (
                    <img
                        className="account-qr-image"
                        src={qrImage}
                        alt={isLogin ? "QR đăng nhập tài khoản mới" : `QR relogin cho ${accountId}`}
                    />
                ) : null}
                <div className="button-row">
                    <Button
                        type="button"
                        onClick={() => {
                            sourceRef.current?.close();
                            setQrImage(undefined);
                            setState("confirming");
                            setMessage(isLogin ? "Sẵn sàng tạo QR đăng nhập." : "Sẵn sàng tạo QR relogin.");
                        }}
                    >
                        {isLogin ? "Chuẩn bị QR đăng nhập" : "Chuẩn bị QR relogin"}
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        disabled={state !== "confirming" && state !== "error"}
                        onClick={startStream}
                    >
                        {isLogin ? "Bắt đầu QR đăng nhập" : "Bắt đầu QR relogin"}
                    </Button>
                </div>
            </div>
        </Panel>
    );
}
