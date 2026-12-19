const API_URL = import.meta.env.VITE_API_URL;

export async function apiGet(path) {
    const res = await fetch(`${API_URL}${path}`);
    if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
    }
    return res.json();
}

export async function apiPost(path, body) {
    const res = await fetch(`${API_URL}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const error = new Error("Request failed");
        error.status = res.status;
        error.data = data;
        throw error;
    }
    return data;
}