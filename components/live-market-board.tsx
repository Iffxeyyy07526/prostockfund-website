"use client";

import { useEffect, useMemo, useState } from "react";
import { HubConnectionBuilder, HubConnectionState, type HubConnection } from "@microsoft/signalr";
import { Activity, RefreshCw, Wifi, WifiOff } from "lucide-react";

const SYMBOLS = ["XAUUSD", "EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"];
type Tick = {
  symbol: string;
  description?: string;
  bid: number;
  ask: number;
  mid: number;
  spread: number;
  dayDiffPercent?: number;
  timestamp: string;
  source?: string;
};
const LABELS: Record<string, string> = {
  XAUUSD: "Gold / US Dollar",
  EURUSD: "Euro / US Dollar",
  GBPUSD: "Pound / US Dollar",
  USDJPY: "US Dollar / Yen",
  AUDUSD: "Australian Dollar / US Dollar",
  USDCAD: "US Dollar / Canadian Dollar",
};

function formatPrice(value: number, symbol: string) {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString("en-US", { minimumFractionDigits: symbol === "USDJPY" ? 3 : 2, maximumFractionDigits: symbol === "USDJPY" ? 3 : 5 });
}

export default function LiveMarketBoard() {
  const [ticks, setTicks] = useState<Record<string, Tick>>({});
  const [connectionState, setConnectionState] = useState<"connecting" | "live" | "offline">("connecting");
  const [lastError, setLastError] = useState("");

  useEffect(() => {
    let active = true;
    let connection: HubConnection | undefined;

    const loadSnapshot = async () => {
      try {
        const query = new URLSearchParams();
        SYMBOLS.forEach((symbol) => query.append("symbols", symbol));
        const response = await fetch(`https://biquote.io/api/latest?${query.toString()}`, { cache: "no-store" });
        if (!response.ok) throw new Error(`Snapshot request failed (${response.status})`);
        const payload = await response.json();
        if (!active) return;
        const next: Record<string, Tick> = {};
        for (const symbol of SYMBOLS) {
          const candidate = payload?.[symbol];
          if (candidate && typeof candidate.mid === "number" && candidate.timestamp) next[symbol] = candidate as Tick;
        }
        setTicks((current) => ({ ...next, ...current }));
        setLastError("");
      } catch (error) {
        if (active) setLastError(error instanceof Error ? error.message : "Market snapshot unavailable");
      }
    };

    void loadSnapshot();
    connection = new HubConnectionBuilder()
      .withUrl("https://biquote.io/hubs/tick")
      .withAutomaticReconnect()
      .build();

    connection.on("ReceiveTick", (tick: Tick) => {
      if (!active || !tick?.symbol || !SYMBOLS.includes(tick.symbol) || typeof tick.mid !== "number") return;
      setTicks((current) => ({ ...current, [tick.symbol]: tick }));
    });
    connection.onreconnecting(() => active && setConnectionState("connecting"));
    connection.onreconnected(async () => {
      if (!active || !connection) return;
      try {
        await connection.invoke("Subscribe", SYMBOLS);
        setConnectionState("live");
        await loadSnapshot();
      } catch { setConnectionState("offline"); }
    });
    connection.onclose(() => active && setConnectionState("offline"));

    void connection.start().then(async () => {
      if (!active || !connection) return;
      await connection.invoke("Subscribe", SYMBOLS);
      if (active) setConnectionState("live");
    }).catch((error) => {
      if (active) {
        setConnectionState("offline");
        setLastError(error instanceof Error ? error.message : "Live connection unavailable");
      }
    });

    return () => {
      active = false;
      if (connection && connection.state !== HubConnectionState.Disconnected) void connection.stop();
    };
  }, []);

  const updatedAt = useMemo(() => {
    const timestamps = Object.values(ticks).map((tick) => new Date(tick.timestamp).getTime()).filter(Number.isFinite);
    return timestamps.length ? new Date(Math.max(...timestamps)) : null;
  }, [ticks]);

  return (
    <div className="mt-9 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div><div className="flex items-center gap-2 text-sm font-extrabold text-[#17243a]"><Activity size={17} className="text-blue-600"/> Live Forex & Gold Watch</div><p className="mt-1 text-[11px] text-slate-500">Indicative OTC / CFD quotes · USD-denominated pairs</p></div>
        <div className="flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5 text-[10px] font-bold text-slate-600">
          {connectionState === "live" ? <Wifi size={13} className="text-emerald-600"/> : connectionState === "connecting" ? <RefreshCw size={13} className="animate-spin text-amber-600"/> : <WifiOff size={13} className="text-rose-600"/>}
          {connectionState === "live" ? "STREAM CONNECTED" : connectionState === "connecting" ? "CONNECTING" : "STREAM OFFLINE"}
        </div>
      </div>
      <div className="grid gap-px bg-slate-100 sm:grid-cols-2 lg:grid-cols-3">
        {SYMBOLS.map((symbol) => {
          const tick = ticks[symbol];
          const quoteAge = tick ? Date.now() - new Date(tick.timestamp).getTime() : Infinity;
          const stale = !Number.isFinite(quoteAge) || quoteAge > 300_000;
          const change = tick?.dayDiffPercent;
          return <div key={symbol} className="bg-white p-5">
            <div className="flex items-start justify-between gap-3"><div><div className="text-[13px] font-extrabold text-[#17243a]">{symbol}</div><div className="mt-1 text-[10px] text-slate-500">{LABELS[symbol]}</div></div>{typeof change === "number" && <span className={`rounded-md px-2 py-1 text-[10px] font-bold ${change >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{change > 0 ? "+" : ""}{change.toFixed(2)}%</span>}</div>
            <div className="mt-4 flex items-end justify-between gap-2"><div className="text-[22px] font-black tracking-tight text-[#101a2b] tabular-nums">{tick ? formatPrice(tick.mid, symbol) : "—"}</div><div className="text-right text-[10px] text-slate-500"><div>Bid {tick ? formatPrice(tick.bid, symbol) : "—"}</div><div className="mt-1">Ask {tick ? formatPrice(tick.ask, symbol) : "—"}</div></div></div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[9px] text-slate-400"><span>{tick ? stale ? "STALE · CHECK FEED" : "INDICATIVE LIVE QUOTE" : "WAITING FOR QUOTE"}</span><span>{tick ? new Date(tick.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Kolkata" }) + " IST" : "—"}</span></div>
          </div>;
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-[10px] leading-5 text-slate-500">
        <span>Source: BiQuote · MT5 broker feed · mid price is indicative, not an executable quote.</span>
        <span>{updatedAt ? `Last source update: ${updatedAt.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })} IST` : lastError || "Waiting for first market update"}</span>
      </div>
      <p className="px-5 pb-4 text-[10px] leading-5 text-slate-400">Market data is provided for informational purposes. Forex and CFD markets may be closed or delayed; verify prices with your broker before making a trading decision.</p>
    </div>
  );
}
