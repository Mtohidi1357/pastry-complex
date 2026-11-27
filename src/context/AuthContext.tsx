"use client";
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { LoggedInUser } from "@/features/auth/authTypes";
import { useStoredValue } from "@/hooks/useStoredValue";
import { saveSession, clearSession } from "@/features/auth/clientSession";
type AuthContextType = { user: LoggedInUser | null; token: string | null; login: (username: string, password: string) => Promise<void>; logout: () => void; loading: boolean };
const AuthContext = createContext<AuthContextType | null>(null);
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
export function AuthProvider({ children }: { children: ReactNode }) {
    const router = useRouter(), token = useStoredValue("token"), storedUser = useStoredValue("user"), hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
    let user: LoggedInUser | null = null; try { if (token && storedUser) user = JSON.parse(storedUser) as LoggedInUser; } catch { /* Invalid stored display data is ignored. */ }
    async function login(username: string, password: string) {
        const res = await fetch("/api/auth/login", { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) }), body = await res.json();
        if (!res.ok || !body.success) throw new Error(body.error?.message ?? "Login failed.");
        const session = body.data?.token; if (typeof session?.token !== "string" || !session.user) throw new Error("Invalid login response.");
        saveSession(session); router.replace(session.user.mustChangePassword ? "/change-password" : "/dashboard/inbox"); router.refresh();
    }
    function logout() { clearSession(); router.replace("/login"); }
    return <AuthContext.Provider value={{ user, token: token ?? null, login, logout, loading: !hydrated }}>{children}</AuthContext.Provider>;
}
export function useAuth() { const context = useContext(AuthContext); if (!context) throw new Error("useAuth must be used inside AuthProvider."); return context; }
