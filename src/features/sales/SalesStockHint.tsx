"use client";
import { useEffect, useState } from "react";
import { exceedsStock } from "./salesStockMath";
export type SalesStock = { checkedAt: string; products: { id: string; code: string; displayName: string; unit: string; onHand: string; pending: string; available: string }[] };
export function useSalesStock(token: string, reportId?: string) {
    const [snapshot, setSnapshot] = useState<SalesStock | null>(null), [error, setError] = useState<string | null>(null), [refresh, setRefresh] = useState(0), [loading, setLoading] = useState(true);
    useEffect(() => {
        const c = new AbortController(), q = new URLSearchParams(); if (reportId) q.set("reportId", reportId);
        fetch(`/api/sales/availability?${q}`, { signal: c.signal, cache: "no-store", headers: { Authorization: `Bearer ${token}` } }).then(async res => {
            const body = await res.json(); if (!res.ok || !body.success) throw new Error(body.error?.message ?? "Stock could not be checked."); return body.data as SalesStock;
        }).then(value => { if (!c.signal.aborted) { setSnapshot(value); setError(null); } }).catch(err => { if (!c.signal.aborted) { setSnapshot(null); setError(err instanceof Error ? err.message : "Stock check failed."); } }).finally(() => { if (!c.signal.aborted) setLoading(false); });
        return () => c.abort();
    }, [token, reportId, refresh]);
    return { snapshot, error, loading, refresh: () => { setLoading(true); setRefresh(value => value + 1); } };
}
export function StockHint({ stock, productId, quantity }: { stock: SalesStock | null; productId: string; quantity: string }) {
    const product = stock?.products.find(row => row.id === productId); if (!product) return null;
    const over = exceedsStock(quantity, product.available);
    return <div className={`mt-2 rounded-lg p-3 text-sm ${over ? "bg-red-50 text-red-900" : "bg-emerald-50 text-emerald-950"}`} role={over ? "alert" : undefined}><p>On hand <strong>{product.onHand}</strong> · Other submitted sales <strong>{product.pending}</strong></p><p className="mt-1">Available for this report: <strong>{product.available} {product.unit}</strong></p>{over && <p className="mt-1 font-semibold">Quantity exceeds available stock. Reduce it before submitting.</p>}</div>;
}
