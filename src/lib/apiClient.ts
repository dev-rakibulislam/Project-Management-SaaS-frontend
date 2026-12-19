import { ofetch } from "ofetch";

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;
if (!BASE_URL) {
  throw new Error("base url not found");
}

export const AUTH_TOKEN_KEY = "accessToken";

export function getAuthToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
}

const apiClient = ofetch.create({
  baseURL: BASE_URL,
  credentials: "include",
  onRequest({ options }) {
    const token = getAuthToken();
    if (!token) return;

    const headers = new Headers(options.headers);
    if (!headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    options.headers = headers;
  },
});

export default apiClient;
