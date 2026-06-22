import type { ReactNode } from "react";

export function TableWrap({ children }: { children: ReactNode }) {
    return <div className="table-wrap">{children}</div>;
}
