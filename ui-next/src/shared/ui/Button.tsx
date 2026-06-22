import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    icon?: ReactNode;
};

export function Button({ variant = "secondary", icon, children, className = "", ...props }: ButtonProps) {
    return (
        <button className={`ui-button ui-button-${variant} ${className}`.trim()} {...props}>
            {icon ? <span className="ui-button-icon">{icon}</span> : null}
            <span>{children}</span>
        </button>
    );
}
