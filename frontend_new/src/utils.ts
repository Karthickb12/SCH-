// Basic API helper
const API_URL = "http://127.0.0.1:8000/api";

export async function fetchWithAuth(url: string, token: string | null, options: RequestInit = {}) {
    if (!token) {
        throw new Error("No auth token");
    }

    const headers = {
        ...options.headers,
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
    };

    const res = await fetch(`${API_URL}${url}`, {
        ...options,
        headers,
    });

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.detail || "API Request Failed");
    }

    return res.json();
}
