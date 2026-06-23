import { useEffect, useRef, useState } from "react";
import { Button, Panel } from "../../shared/ui";
import { buildAccountQrLoginUrl } from "./accountOperationsApi";

type QrPanelState = "idle" | "confirming" | "streaming" | "success" | "error";

type AccountQrPanelProps = {
    accountId: string;
    proxyUrl?: string;
    onDone: () => void;
};

function parseEventData(event: MessageEvent): Record<string, unknown> {
    try {
        const parsed = JSON.parse(String(event.data));
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
    } catch {
        return {};
    }
}

export function AccountQrPanel({ accountId, proxyUrl, onDone }: AccountQrPanelProps) {
    const [state, setState] = useState<QrPanelState>("idle");
    const [message, setMessage] = useState("QR relogin chưa bắt đầu.");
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

        const source = new EventSource(buildAccountQrLoginUrl(accountId, proxyUrl));
        sourceRef.current = source;

        source.addEventListener("qr", (event) => {
            const data = parseEventData(event as MessageEvent);
            setQrImage(typeof data.image === "string" ? data.image : undefined);
            setMessage("Quét QR bằng đúng tài khoản cần relogin.");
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
            setMessage(typeof data.error === "string" ? data.error : "QR relogin thất bại.");
            closeSource(source);
        });
        source.addEventListener("done", () => {
            setState("success");
            setMessage(`Đăng nhập lại thành công cho ${accountId}.`);
            closeSource(source);
            onDone();
        });
        source.onerror = () => {
            setState("error");
            setMessage("Mất kết nối QR relogin. Bấm chuẩn bị để thử lại.");
            closeSource(source);
        };
    }

    return (
        <Panel title="QR relogin" description="Không tự khởi động QR khi mở tab.">
            <div className="form-stack account-qr-panel">
                <div className={state === "error" ? "validation-danger" : "account-state"}>{message}</div>
                {state === "confirming" ? (
                    <div className="validation-danger">
                        QR relogin chỉ bắt đầu sau xác nhận. Hãy dùng đúng thiết bị và tài khoản tương ứng.
                    </div>
                ) : null}
                {qrImage ? (
                    <img className="account-qr-image" src={qrImage} alt={`QR relogin cho ${accountId}`} />
                ) : null}
                <div className="button-row">
                    <Button
                        type="button"
                        onClick={() => {
                            sourceRef.current?.close();
                            setQrImage(undefined);
                            setState("confirming");
                            setMessage("Sẵn sàng tạo QR relogin.");
                        }}
                    >
                        Chuẩn bị QR relogin
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        disabled={state !== "confirming" && state !== "error"}
                        onClick={startStream}
                    >
                        Bắt đầu QR relogin
                    </Button>
                </div>
            </div>
        </Panel>
    );
}
