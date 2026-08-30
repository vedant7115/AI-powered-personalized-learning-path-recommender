/**
 * Centralized API configuration and URL builder.
 * Automatically strips any trailing slashes from the base URL
 * to avoid double-slash (//endpoint) issues.
 */
export const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export function apiUrl(path: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${cleanPath}`;
}
