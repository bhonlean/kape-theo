const API_URL = import.meta.env.VITE_API_URL;
const TOKEN_KEY = "kape_token";

export function getToken() {
    try {
        return localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
}

export function setToken(token) {
    try {
        localStorage.setItem(TOKEN_KEY, token);
    } catch {
        // storage unavailable: user just stays logged in for this tab
    }
}

export function clearToken() {
    try {
        localStorage.removeItem(TOKEN_KEY);
    } catch {
        // ignore
    }
}

const REQUEST_TIMEOUT_MS = 45000; // Render's free tier can take close to a minute to wake up

async function request(path, { method = "GET", body } = {}) {
    const headers = {};
    if (body) headers["Content-Type"] = "application/json";
    const token = getToken();
    if (token) headers.Authorization = `Token ${token}`;

    let res;
    try {
        res = await fetch(`${API_URL}${path}`, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined,
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
    } catch (cause) {
        // No response at all: offline, server asleep, or too slow
        const timedOut = cause?.name === "TimeoutError";
        const error = new Error(timedOut ? "Request timed out" : "Network error");
        error.status = 0;
        error.timedOut = timedOut;
        error.data = {};
        throw error;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const error = new Error("Request failed");
        error.status = res.status;
        error.data = data;
        throw error;
    }
    return data;
}

export const apiGet = (path) => request(path);
export const apiPost = (path, body) => request(path, { method: "POST", body });
export const apiPatch = (path, body) => request(path, { method: "PATCH", body });