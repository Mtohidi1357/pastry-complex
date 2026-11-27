"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useStoredValue } from "@/hooks/useStoredValue";
import { clearSession } from "./clientSession";
export default function ChangePasswordForm() {
    const token = useStoredValue("token") ?? "", router = useRouter(), sending = useRef(false);
    const [current, setCurrent] = useState(""), [next, setNext] = useState(""), [confirm, setConfirm] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState<string | null>(null), [done, setDone] = useState(false);
    async function submit(e: FormEvent) {
        e.preventDefault(); if (sending.current) return; setError(null);
        if (next !== confirm) { setError("New passwords do not match."); return; }
        sending.current = true; setBusy(true);
        try {
            const res = await fetch("/api/auth/change-password", { method: "POST", cache: "no-store", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword: current, newPassword: next }) });
            const body = await res.json(); if (!res.ok || !body.success) throw new Error(body.error?.message ?? "Password could not be changed.");
            setCurrent(""); setNext(""); setConfirm(""); setDone(true); clearSession();
        } catch (err) { setError(err instanceof Error ? err.message : "Password change failed."); }
        finally { sending.current = false; setBusy(false); }
    }
    const input = "mt-2 block min-h-11 w-full min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-3 text-stone-900";
    return <main className="flex min-h-screen items-center justify-center bg-[#faf5ed] p-4 text-[#39291f]"><section className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"><p className="mb-2 text-sm font-semibold uppercase text-amber-900">Pastry Complex · Your account</p><h1 className="text-2xl font-semibold">Change password</h1>{done ? <><p role="status" className="my-5 rounded-xl bg-emerald-50 p-4 text-emerald-900">Password changed. Other sessions have expired. Sign in with your new password.</p><button className="rounded-xl bg-amber-900 px-4 py-3 text-white" onClick={() => router.replace("/login")}>Sign in</button></> : <><p className="mt-3 text-sm text-stone-600">A temporary password must be replaced before using the application. Use at least 12 characters, up to 72 UTF-8 bytes. Changing it signs out all sessions.</p>{error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-red-900">{error}</p>}<form onSubmit={submit}><fieldset className="mt-5 min-w-0 space-y-4" disabled={busy}><label className="block">Current or temporary password<input required type="password" autoComplete="current-password" className={input} value={current} onChange={e => setCurrent(e.target.value)} /></label><label className="block">New password<input required type="password" autoComplete="new-password" minLength={12} maxLength={72} className={input} value={next} onChange={e => setNext(e.target.value)} /></label><label className="block">Confirm new password<input required type="password" autoComplete="new-password" minLength={12} maxLength={72} className={input} value={confirm} onChange={e => setConfirm(e.target.value)} /></label><button type="submit" className="min-h-11 w-full rounded-xl bg-amber-900 px-4 py-3 font-semibold text-white disabled:opacity-50">{busy ? "Changing…" : "Change password"}</button><button type="button" className="min-h-11 w-full rounded-xl border border-stone-300 px-4 py-3" onClick={() => { clearSession(); router.replace("/login"); }}>Sign out</button></fieldset></form></>}</section></main>;
}
