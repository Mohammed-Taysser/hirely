import type { ApiErrorEnvelope, ApiSuccessEnvelope } from "@/lib/api/types";

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export type RequestMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestOptions<TBody = unknown> = {
  method?: RequestMethod;
  query?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
  body?: TBody;
  auth?: boolean;
  signal?: AbortSignal;
};

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api").replace(/\/$/, "");

let accessTokenResolver: (() => string | null) | null = null;

export const configureApiAuth = (resolver: () => string | null): void => {
  accessTokenResolver = resolver;
};

const buildQueryString = (
  query?: Record<string, string | number | boolean | undefined | null>,
): string => {
  if (!query) {
    return "";
  }

  const searchParams = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }
    searchParams.set(key, String(value));
  });

  const serialized = searchParams.toString();
  return serialized ? `?${serialized}` : "";
};

const normalizePath = (path: string): string =>
  path.startsWith("http://") || path.startsWith("https://")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

const getErrorMessage = (payload: unknown): string => {
  if (!payload || typeof payload !== "object") {
    return "API request failed";
  }

  const envelope = payload as ApiErrorEnvelope;

  if (typeof envelope.error === "string" && envelope.error.trim()) {
    return envelope.error;
  }

  if (typeof envelope.message === "string" && envelope.message.trim()) {
    return envelope.message;
  }

  if (
    envelope.error &&
    typeof envelope.error === "object" &&
    "message" in envelope.error &&
    typeof envelope.error.message === "string"
  ) {
    return envelope.error.message;
  }

  return "API request failed";
};

export async function apiRequest<TResponse, TBody = unknown>(
  path: string,
  options: RequestOptions<TBody> = {},
): Promise<TResponse> {
  const { method = "GET", query, headers = {}, body, auth = true, signal } = options;

  const requestHeaders: Record<string, string> = { ...headers };

  if (body !== undefined && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (auth && accessTokenResolver) {
    const token = accessTokenResolver();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${normalizePath(path)}${buildQueryString(query)}`, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  const text = await response.text();
  const payload = text ? (JSON.parse(text) as unknown) : undefined;

  if (!response.ok) {
    throw new ApiError(getErrorMessage(payload), response.status, payload);
  }

  if (payload && typeof payload === "object") {
    const envelope = payload as ApiSuccessEnvelope<TResponse>;

    if (envelope.success === false) {
      throw new ApiError(getErrorMessage(envelope), response.status, envelope);
    }

    if (envelope.data !== undefined) {
      return envelope.data;
    }
  }

  return payload as TResponse;
}

export const api = {
  get: <TResponse>(path: string, options: Omit<RequestOptions<never>, "method"> = {}) =>
    apiRequest<TResponse, never>(path, { ...options, method: "GET" }),
  post: <TResponse, TBody = unknown>(
    path: string,
    body?: TBody,
    options: Omit<RequestOptions<TBody>, "method" | "body"> = {},
  ) => apiRequest<TResponse, TBody>(path, { ...options, method: "POST", body }),
  patch: <TResponse, TBody = unknown>(
    path: string,
    body?: TBody,
    options: Omit<RequestOptions<TBody>, "method" | "body"> = {},
  ) => apiRequest<TResponse, TBody>(path, { ...options, method: "PATCH", body }),
  put: <TResponse, TBody = unknown>(
    path: string,
    body?: TBody,
    options: Omit<RequestOptions<TBody>, "method" | "body"> = {},
  ) => apiRequest<TResponse, TBody>(path, { ...options, method: "PUT", body }),
  delete: <TResponse>(
    path: string,
    options: Omit<RequestOptions<never>, "method"> = {},
  ) => apiRequest<TResponse, never>(path, { ...options, method: "DELETE" }),
};
