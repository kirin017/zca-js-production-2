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

function normalizeQrImageSrc(image: unknown) {
    if (typeof image !== "string") return undefined;
    const value = image.trim();
    if (!value) return undefined;
    return value.startsWith("data:image/") ? value : `data:image/png;base64,${value}`;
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
    const [message, setMessage] = useState(isLogin ? "QR đăng nhập chưa bắt đầu." : "QR đăng nhập lại chưa bắt đầu.");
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
            setMessage("Thiếu mã tài khoản để đăng nhập lại bằng QR.");
            return;
        }

        const source = new EventSource(
            isLogin ? buildNewAccountQrLoginUrl(proxyUrl) : buildAccountQrLoginUrl(accountId ?? "", proxyUrl),
        );
        sourceRef.current = source;

        source.addEventListener("qr", (event) => {
            const data = parseEventData(event as MessageEvent);
            setQrImage(normalizeQrImageSrc(data.image));
            setMessage(isLogin ? "Quét QR bằng tài khoản cần thêm." : "Quét QR bằng đúng tài khoản cần đăng nhập lại.");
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
                    : isLogin ? "QR đăng nhập thất bại." : "QR đăng nhập lại thất bại.",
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
                    : "Mất kết nối QR đăng nhập lại. Bấm chuẩn bị để thử lại.",
            );
            closeSource(source);
        };
    }

    return (
        <Panel
            title={isLogin ? "QR đăng nhập tài khoản mới" : "QR đăng nhập lại"}
            description={
                isLogin
                    ? "Thêm tài khoản trực tiếp tại đây; QR chỉ mở sau xác nhận."
                    : "Không tự khởi động QR khi mở tab."
            }
        >
            <div className="form-stack account-qr-panel">
                <div className={state === "error" ? "validation-danger" : "account-state"}>{message}</div>
                {proxyOptions ? (
                    <label>
                        {isLogin ? "Proxy cho QR đăng nhập" : "Proxy cho QR đăng nhập lại"}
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
                            : "QR đăng nhập lại chỉ bắt đầu sau xác nhận. Hãy dùng đúng thiết bị và tài khoản tương ứng."}
                    </div>
                ) : null}
                {qrImage ? (
                    <img
                        className="account-qr-image"
                        src={qrImage}
                        alt={isLogin ? "QR đăng nhập tài khoản mới" : `QR đăng nhập lại cho ${accountId}`}
                    />
                ) : null}
                <div className="button-row">
                    <Button
                        type="button"
                        onClick={() => {
                            sourceRef.current?.close();
                            setQrImage(undefined);
                            setState("confirming");
                            setMessage(isLogin ? "Sẵn sàng tạo QR đăng nhập." : "Sẵn sàng tạo QR đăng nhập lại.");
                        }}
                    >
                        {isLogin ? "Chuẩn bị QR đăng nhập" : "Chuẩn bị QR đăng nhập lại"}
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        disabled={state !== "confirming" && state !== "error"}
                        onClick={startStream}
                    >
                        {isLogin ? "Bắt đầu QR đăng nhập" : "Bắt đầu QR đăng nhập lại"}
                    </Button>
                </div>
            </div>
        </Panel>
    );
}
