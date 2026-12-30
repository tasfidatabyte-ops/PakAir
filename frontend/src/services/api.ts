import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;
export const API_BASE_URL =
  typeof rawBaseUrl === "string" && rawBaseUrl.trim().length > 0
    ? rawBaseUrl.trim().replace(/\/+$/, "")
    : "http://127.0.0.1:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
});
// No Authorization or custom headers: CORS allows Content-Type only.

export function isCanceledError(error: unknown): boolean {
  if (axios.isCancel(error)) return true;
  if (error instanceof DOMException && error.name === "AbortError") return true;
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "ERR_CANCELED"
  ) {
    return true;
  }
  return false;
}

export function errorMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    if (e.code === "ECONNABORTED") {
      return "The request timed out while waiting for the PakAir API.";
    }
    if (!e.response) {
      return "Cannot reach the PakAir API.";
    }
    const data: unknown = e.response.data;
    if (typeof data === "object" && data !== null && "detail" in data) {
      const detail = (data as { detail: unknown }).detail;
      if (typeof detail === "string" && detail.trim().length > 0) {
        return detail;
      }
      if (Array.isArray(detail)) {
        const msgs = detail
          .map((item) => {
            if (typeof item === "object" && item !== null && "msg" in item) {
              const msg = (item as { msg: unknown }).msg;
              return typeof msg === "string" ? msg : null;
            }
            return null;
          })
          .filter((m): m is string => Boolean(m));
        if (msgs.length > 0) return msgs.join("; ");
      }
    }
    if (e.response.status === 404) return "The requested resource was not found.";
    if (e.response.status === 422) return "The request parameters are invalid.";
    if (e.response.status === 503) return "The service is temporarily unavailable.";
    return "The request could not be completed.";
  }
  return e instanceof Error ? e.message : "The request could not be completed.";
}
