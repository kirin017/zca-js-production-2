import type { ReactNode } from "react";

export function Panel({
    title,
    description,
    actions,
    id,
    className,
    tabIndex,
    children,
}: {
    title?: string;
    description?: string;
    actions?: ReactNode;
    id?: string;
    className?: string;
    tabIndex?: number;
    children: ReactNode;
}) {
    const panelClassName = ["ui-panel", className].filter(Boolean).join(" ");

    return (
        <section id={id} className={panelClassName} tabIndex={tabIndex}>
            {title || description || actions ? (
                <header className="ui-panel-header">
                    <div>
                        {title ? <h2>{title}</h2> : null}
                        {description ? <p>{description}</p> : null}
                    </div>
                    {actions ? <div className="ui-panel-actions">{actions}</div> : null}
                </header>
            ) : null}
            <div className="ui-panel-body">{children}</div>
        </section>
    );
}
