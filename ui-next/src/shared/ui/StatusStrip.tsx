import { AlertCircle, CheckCircle2 } from "lucide-react";

type StatusStripProps = {
    tone?: "idle" | "success" | "warning" | "danger";
    message: string;
};

export function StatusStrip({ tone = "idle", message }: StatusStripProps) {
    const Icon = tone === "success" ? CheckCircle2 : AlertCircle;
    return (
        <div className={`status-strip status-strip-${tone}`} role="status">
            <Icon size={16} aria-hidden="true" />
            <span>{message}</span>
        </div>
    );
}
