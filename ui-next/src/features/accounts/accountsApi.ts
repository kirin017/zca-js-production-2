import { apiRequest } from "../../shared/api/client";
import type { AccountSummary } from "./accountTypes";

export const accountsApi = {
    list: () => apiRequest<AccountSummary[]>("/accounts"),
};
