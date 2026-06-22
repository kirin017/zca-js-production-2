import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError } from "../../shared/api/client";
import { accountsApi } from "./accountsApi";
import type { AccountSummary } from "./accountTypes";

export type AccountLoadStatus = "idle" | "loading" | "success" | "error";

type AccountContextValue = {
    accounts: AccountSummary[];
    selectedAccount?: AccountSummary;
    selectedAccountId?: string;
    status: AccountLoadStatus;
    error?: string;
    selectAccount: (accountId: string) => void;
    refreshAccounts: () => Promise<void>;
};

const AccountContext = createContext<AccountContextValue | undefined>(undefined);

function sortAccounts(accounts: AccountSummary[]) {
    return [...accounts].sort((left, right) => {
        if (Boolean(left.active) !== Boolean(right.active)) {
            return left.active ? -1 : 1;
        }
        return left.accountId.localeCompare(right.accountId);
    });
}

function accountErrorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

export function AccountProvider({ children }: { children: ReactNode }) {
    const [accounts, setAccounts] = useState<AccountSummary[]>([]);
    const [selectedAccountId, setSelectedAccountId] = useState<string | undefined>();
    const [status, setStatus] = useState<AccountLoadStatus>("idle");
    const [error, setError] = useState<string | undefined>();

    const refreshAccounts = useCallback(async () => {
        setStatus("loading");
        setError(undefined);
        try {
            const data = sortAccounts(await accountsApi.list());
            setAccounts(data);
            setSelectedAccountId((current) => {
                if (current && data.some((account) => account.accountId === current)) {
                    return current;
                }
                return data[0]?.accountId;
            });
            setStatus("success");
        } catch (loadError) {
            setAccounts([]);
            setSelectedAccountId(undefined);
            setError(accountErrorMessage(loadError));
            setStatus("error");
        }
    }, []);

    useEffect(() => {
        void refreshAccounts();
    }, [refreshAccounts]);

    const selectedAccount = accounts.find((account) => account.accountId === selectedAccountId);

    const value = useMemo<AccountContextValue>(
        () => ({
            accounts,
            selectedAccount,
            selectedAccountId,
            status,
            error,
            selectAccount: setSelectedAccountId,
            refreshAccounts,
        }),
        [accounts, error, refreshAccounts, selectedAccount, selectedAccountId, status],
    );

    return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccountContext() {
    const context = useContext(AccountContext);
    if (!context) {
        throw new Error("useAccountContext must be used within AccountProvider");
    }
    return context;
}
