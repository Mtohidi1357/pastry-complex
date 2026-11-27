"use client";
import { notifyAuthChange } from "@/hooks/useStoredValue";
import type { LoggedInUser } from "./authTypes";
export function saveSession(session: { token: string; user: LoggedInUser }) {
    localStorage.setItem("token", session.token); localStorage.setItem("user", JSON.stringify(session.user));
    document.cookie = `token=${encodeURIComponent(session.token)}; path=/; max-age=28800; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
    notifyAuthChange();
}
export function clearSession() {
    localStorage.removeItem("token"); localStorage.removeItem("user"); document.cookie = "token=; path=/; max-age=0; SameSite=Lax"; notifyAuthChange();
}
