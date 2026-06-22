export type ApiEnvelope<T> = { ok: true; data: T } | { ok: false; error: string; data?: unknown };

export type ApiRequestOptions = {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
    signal?: AbortSignal;
    headers?: Record<string, string>;
};

export class ApiError extends Error {
    status: number;
    data: unknown;

    constructor(message: string, status: number, data?: unknown) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = {
        Accept: "application/json",
        ...options.headers,
    };

    let body: BodyInit | undefined;
    if (options.body !== undefined) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(options.body);
    }

    const response = await fetch(path, {
        method: options.method ?? (body ? "POST" : "GET"),
        headers,
        body,
        signal: options.signal,
    });

    let json: ApiEnvelope<T>;
    try {
        json = (await response.json()) as ApiEnvelope<T>;
    } catch {
        throw new ApiError(`Invalid JSON response from ${path}`, response.status);
    }

    if (!response.ok || !json.ok) {
        const error = json.ok ? response.statusText || "Request failed" : json.error;
        throw new ApiError(error, response.status, json.ok ? undefined : json.data);
    }

    return json.data;
}
