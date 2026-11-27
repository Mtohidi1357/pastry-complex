"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { saveSession } from "./clientSession";
export default function LoginForm() {
    const [username, setUsername] = useState(""), [password, setPassword] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState<string | null>(null), sending = useRef(false), router = useRouter();
    async function submit(e: FormEvent) {
        e.preventDefault(); if (sending.current) return; sending.current = true; setBusy(true); setError(null);
        try {
            const response = await fetch("/api/auth/login", { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
            const body = await response.json(); if (!response.ok || !body.success) throw new Error(body.error?.message ?? "Login failed.");
            const session = body.data?.token; if (typeof session?.token !== "string" || !session.user) throw new Error("Invalid login response.");
            saveSession(session); setPassword(""); router.replace(session.user.mustChangePassword ? "/change-password" : "/dashboard/inbox"); router.refresh();
        } catch (err) { setError(err instanceof Error ? err.message : "Login failed."); }
        finally { sending.current = false; setBusy(false); }
    }
    return <div className="w-full text-[#39291f]"><h1 className="text-3xl font-semibold">Welcome back</h1><p className="mt-2 text-stone-600">Sign in to your workspace</p>{error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-red-900">{error}</p>}<form onSubmit={submit} className="mt-6 space-y-5"><fieldset disabled={busy} className="min-w-0 space-y-5"><label className="block text-sm font-medium">Username<input autoComplete="username" required maxLength={191} className="mt-2 block w-full min-w-0 rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900" value={username} onChange={e => setUsername(e.target.value)} /></label><label className="block text-sm font-medium">Password<input type="password" autoComplete="current-password" required className="mt-2 block w-full min-w-0 rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900" value={password} onChange={e => setPassword(e.target.value)} /></label><button type="submit" className="min-h-11 w-full rounded-xl bg-amber-900 px-4 py-3 font-semibold text-white disabled:opacity-50">{busy ? "Signing in…" : "Sign in"}</button></fieldset></form></div>;
}
