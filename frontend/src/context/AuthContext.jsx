import { useEffect, useState } from "react";
import { apiGet, apiPost, getToken, setToken, clearToken } from "../api";
import { AuthContext } from "./auth";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(Boolean(getToken()));

    // On first load, if we have a saved token, ask the API who it belongs to
    useEffect(() => {
        if (!getToken()) return;
        apiGet("/api/accounts/me/")
            .then(setUser)
            .catch((err) => {
                // Only a rejected token means "logged out". A sleeping or
                // unreachable server should not log anyone out.
                if (err.status === 401) clearToken();
            })
            .finally(() => setLoading(false));
    }, []);

    async function login(email, password) {
        const data = await apiPost("/api/accounts/login/", { email, password });
        setToken(data.token);
        setUser(data.user);
    }

    async function logout() {
        try {
            await apiPost("/api/accounts/logout/", {});
        } catch {
            // even if the server call fails, log out locally
        }
        clearToken();
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, setUser, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}