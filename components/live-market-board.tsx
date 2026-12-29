"use client";

import { useEffect, useMemo, useState } from "react";
import { HubConnectionBuilder, HubConnectionState, type HubConnection } from "@microsoft/signalr";
import { Activity, RefreshCw, Search, Wifi, WifiOff } from "lucide-react";

const API = "https://biquote.io/api";
type AssetType = "Forex" | "Crypto" | "Commodity" | "Index" | "Stock";
type Instrument = { name: string; description?: string; type?: AssetType; exchange?: string; source?: string };
type Tick = {
  symbol: string; description?: string; bid: number; ask: number; mid: number;
  spread?: number; dayDiffPercent?: number; timestamp: string; source?: string;
  marketState?: string; stale?: boolean; quoteAgeSeconds?: number;
};
const CATEGORIES = ["All", "Forex", "Crypto", "Commodity", "Index", "Stock"] as const;
const FALLBACK: Instrument[] = [
  { name: "XAUUSD", description: "Gold / US Dollar", type: "Commodity" },
  { name: "XAGUSD", description: "Silver / US Dollar", type: "Commodity" },
  { name: "EURUSD", description: "Euro / US Dollar", type: "Forex" },
  { name: "GBPUSD", description: "Pound / US Dollar", type: "Forex" },
  { name: "BTCUSD", description: "Bitcoin / US Dollar", type: "Crypto" },
  { name: "ETHUSD", description: "Ethereum / US Dollar", type: "Crypto" },
  { name: "US500", description: "US S&P 500 Index CFD", type: "Index" },
  { name: "US30", description: "US 30 Index CFD", type: "Index" },
];

function normaliseInstruments(payload: unknown): Instrument[] {
  const rows = Array.isArray(payload) ? payload : (payload as { items?: unknown[]; symbols?: unknown[] })?.items ?? (payload as { symbols?: unknown[] })?.symbols ?? [];
  return rows.flatMap((row) => {
    if (!row || typeof row !== "object") return [];
    const item = row as Record<string, unknown>;
    const name = String(item.name ?? item.symbol ?? "").trim().toUpperCase();
    if (!/^[A-Z0-9._-]{2,24}$/.test(name)) return [];
    const rawType = String(item.type ?? "").toLowerCase();
    const type = rawType === "forex" ? "Forex" : rawType === "crypto" ? "Crypto" : rawType === "commodity" ? "Commodity" : rawType === "index" ? "Index" : rawType === "stock" ? "Stock" : undefined;
    return [{ name, description: String(item.description ?? name), type, exchange: String(item.exchange ?? ""), source: String(item.source ?? "") }];
  });
}

function formatPrice(value: number, symbol: string) {
  if (!Number.isFinite(value)) return "—";
  const digits = /JPY|HUF|TRY|ZAR/.test(symbol) ? 3 : /BTC|ETH|XAU|XAG|USOIL|UKOIL/.test(symbol) ? 2 : 5;
  return value.toLocaleString("en-US", { maximumFractionDigits: digits });
}

export default function LiveMarketBoard() {
  const [instruments, setInstruments] = useState<Instrument[]>(FALLBACK);
  const [ticks, setTicks] = useState<Record<string, Tick>>({});
  const [connectionState, setConnectionState] = useState<"connecting" | "live" | "offline">("connecting");
  const [lastError, setLastError] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [search, setSearch] = useState("");
  const [catalogLoaded, setCatalogLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    let connection: HubConnection | undefined;
    let subscribed: string[] = [];

    const loadCatalog = async () => {
      try {
        const response = await fetch(`${API}/symbols?quotedWithinDays=7`, { cache: "no-store" });
        if (!response.ok) throw new Error("Instrument catalogue unavailable");
        const rows = normaliseInstruments(await response.json());
        if (active && rows.length) {
          setInstruments(rows);
          setCatalogLoaded(true);
          return rows;
        }
      } catch { /* use live-active list below */ }
      try {
        const response = await fetch(`${API}/active`, { cache: "no-store" });
        if (!response.ok) throw new Error("Active instrument list unavailable");
        const rows = normaliseInstruments(await response.json());
        if (active && rows.length) {
          setInstruments(rows);
          setCatalogLoaded(true);
          return rows;
        }
      } catch { /* retain safe starter list */ }
      return FALLBACK;
    };

    const loadSnapshot = async (symbols: string[]) => {
      try {
        const next: Record<string, Tick> = {};
        for (let i = 0; i < symbols.length; i += 100) {
          const query = new URLSearchParams();
          symbols.slice(i, i + 100).forEach((symbol) => query.append("symbols", symbol));
          const response = await fetch(`${API}/latest?${query.toString()}`, { cache: "no-store" });
          if (!response.ok) throw new Error(`Snapshot request failed (${response.status})`);
          const payload = await response.json();
          for (const symbol of symbols.slice(i, i + 100)) {
            const candidate = payload?.[symbol];
            if (candidate && typeof candidate.mid === "number" && candidate.timestamp) next[symbol] = candidate as Tick;
          }
        }
        if (!active) return;
        setTicks((current) => ({ ...next, ...current }));
        setLastError("");
      } catch (error) {
        if (active) setLastError(error instanceof Error ? error.message : "Market snapshot unavailable");
      }
    };

    void (async () => {
      const catalog = await loadCatalog();
      if (!active) return;
      subscribed = catalog.map((item) => item.name);
      await loadSnapshot(subscribed);
      connection = new HubConnectionBuilder().withUrl("https://biquote.io/hubs/tick").withAutomaticReconnect().build();
      connection.on("ReceiveTick", (tick: Tick) => {
        if (!active || !tick?.symbol || !subscribed.includes(tick.symbol) || typeof tick.mid !== "number") return;
        setTicks((current) => ({ ...current, [tick.symbol]: tick }));
      });
      connection.onreconnecting(() => active && setConnectionState("connecting"));
      connection.onreconnected(async () => {
        if (!active || !connection) return;
        try {
          for (let i = 0; i < subscribed.length; i += 100) await connection.invoke("Subscribe", subscribed.slice(i, i + 100));
          setConnectionState("live");
          await loadSnapshot(subscribed.slice(0, 100));
        } catch { setConnectionState("offline"); }
      });
      connection.onclose(() => active && setConnectionState("offline"));
      try {
        await connection.start();
        for (let i = 0; i < subscribed.length; i += 100) await connection.invoke("Subscribe", subscribed.slice(i, i + 100));
        if (active) setConnectionState("live");
      } catch (error) {
        if (active) {
          setConnectionState("offline");
          setLastError(error instanceof Error ? error.message : "Live connection unavailable");
        }
      }
    })();

    return () => {
      active = false;
      if (connection && connection.state !== HubConnectionState.Disconnected) void connection.stop();
    };
  }, []);

  const visibleInstruments = useMemo(() => instruments.filter((item) =>
    (category === "All" || item.type === category) &&
    (!search || item.name.toLowerCase().includes(search.toLowerCase()) || item.description?.toLowerCase().includes(search.toLowerCase()))
  ), [instruments, category, search]);
  const updatedAt = useMemo(() => {
    const timestamps = Object.values(ticks).map((tick) => new Date(tick.timestamp).getTime()).filter(Number.isFinite);
    return timestamps.length ? new Date(Math.max(...timestamps)) : null;
  }, [ticks]);

  return (
    <div className="mt-9 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div><div className="flex items-center gap-2 text-sm font-extrabold text-[#17243a]"><Activity size={17} className="text-blue-600"/> Global Live Markets</div><p className="mt-1 text-[11px] text-slate-500">Forex · Crypto · Metals · Energy · Indices · Selected stock CFDs</p></div>
        <div className="flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5 text-[10px] font-bold text-slate-600">
          {connectionState === "live" ? <Wifi size={13} className="text-emerald-600"/> : connectionState === "connecting" ? <RefreshCw size={13} className="animate-spin text-amber-600"/> : <WifiOff size={13} className="text-rose-600"/>}
          {connectionState === "live" ? "STREAM CONNECTED" : connectionState === "connecting" ? "CONNECTING" : "STREAM OFFLINE"}
        </div>
      </div>
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">{CATEGORIES.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} className={`rounded-lg px-3 py-2 text-[10px] font-bold transition ${category === item ? "bg-[#1e5eff] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{item === "Commodity" ? "Commodities" : item === "Index" ? "Indices" : item === "Stock" ? "Stocks" : item}</button>)}</div>
        <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-slate-400"><Search size={14}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search symbol or market" className="w-full min-w-0 text-xs text-slate-700 outline-none sm:w-48"/></label>
      </div>
      <div className="flex items-center justify-between px-5 py-3 text-[10px] text-slate-500"><span>{visibleInstruments.length} instruments in view · {Object.keys(ticks).length} quotes cached</span><span>{catalogLoaded ? "Provider catalogue" : "Starter catalogue"}</span></div>
      <div className="grid max-h-[720px] gap-px overflow-y-auto bg-slate-100 sm:grid-cols-2 lg:grid-cols-3">
        {visibleInstruments.map(({ name, description }) => {
          const tick = ticks[name];
          const age = tick ? Date.now() - new Date(tick.timestamp).getTime() : Infinity;
          const stale = !Number.isFinite(age) || age > 300_000 || tick?.stale === true;
          const change = tick?.dayDiffPercent;
          return <div key={name} className="bg-white p-4">
            <div className="flex items-start justify-between gap-3"><div><div className="text-[12px] font-extrabold text-[#17243a]">{name}</div><div className="mt-1 line-clamp-1 text-[10px] text-slate-500">{description}</div></div>{typeof change === "number" && !stale && <span className={`rounded-md px-2 py-1 text-[10px] font-bold ${change >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{change > 0 ? "+" : ""}{change.toFixed(2)}%</span>}</div>
            <div className="mt-3 flex items-end justify-between gap-2"><div className="text-[20px] font-black tracking-tight text-[#101a2b] tabular-nums">{tick ? formatPrice(tick.mid, name) : "—"}</div><div className="text-right text-[10px] text-slate-500"><div>Bid {tick ? formatPrice(tick.bid, name) : "—"}</div><div className="mt-1">Ask {tick ? formatPrice(tick.ask, name) : "—"}</div></div></div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[9px] text-slate-400"><span>{tick ? stale ? tick.marketState === "closed" ? "MARKET CLOSED · LAST PRICE" : "STALE · VERIFY FEED" : "INDICATIVE LIVE QUOTE" : "WAITING FOR QUOTE"}</span><span>{tick ? new Date(tick.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Kolkata" }) + " IST" : "—"}</span></div>
          </div>;
        })}
        {!visibleInstruments.length && <div className="bg-white p-8 text-center text-sm text-slate-500 sm:col-span-2 lg:col-span-3">No instruments match this search.</div>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-[10px] leading-5 text-slate-500">
        <span>Source: BiQuote · indicative third-party quotes · not exchange-official or executable prices.</span>
        <span>{updatedAt ? `Last source update: ${updatedAt.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })} IST` : lastError || "Waiting for first market update"}</span>
      </div>
      <p className="px-5 pb-4 text-[10px] leading-5 text-slate-400">Instrument availability and freshness vary by provider and market hours. This feed is for information and research only; verify prices with your broker before trading. The provider catalogue may include instruments that are not currently streaming.</p>
    </div>
  );
}
