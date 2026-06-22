import type { ReactNode } from "react";

export function Panel({
    title,
    description,
    actions,
    children,
}: {
    title?: string;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="ui-panel">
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
