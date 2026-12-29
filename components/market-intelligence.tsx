"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, CalendarDays, CandlestickChart, Clock3, Newspaper, RefreshCw, TrendingUp } from "lucide-react";

const API = "https://biquote.io/api";
type Row = Record<string, any>;
type Tab = "movers" | "news" | "calendar" | "charts";
const tabs: { id: Tab; label: string; icon: typeof Activity }[] = [
  { id: "movers", label: "Market movers", icon: TrendingUp },
  { id: "news", label: "Market news", icon: Newspaper },
  { id: "calendar", label: "Economic calendar", icon: CalendarDays },
  { id: "charts", label: "Candlestick charts", icon: CandlestickChart },
];
const symbols = ["XAUUSD", "EURUSD", "GBPUSD", "BTCUSD", "ETHUSD", "US30", "US500", "USDJPY"];
const intervals = ["1m", "5m", "15m", "30m", "1h", "4h", "1d"];

function itemsOf(data: any): Row[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.events)) return data.events;
  if (Array.isArray(data?.articles)) return data.articles;
  if (Array.isArray(data?.bars)) return data.bars;
  return [];
}
function dateLabel(value?: string) {
  if (!value) return "Time not supplied";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) + " IST";
}
function pct(value: unknown) {
  const n = Number(value);
  return Number.isFinite(n) ? `${n > 0 ? "+" : ""}${n.toFixed(2)}%` : "—";
}

export default function MarketIntelligence() {
  const [tab, setTab] = useState<Tab>("movers");
  const [movers, setMovers] = useState<Record<string, Row[]>>({ gainers: [], losers: [], active: [] });
  const [summary, setSummary] = useState<Row | null>(null);
  const [news, setNews] = useState<Row[]>([]);
  const [events, setEvents] = useState<Row[]>([]);
  const [bars, setBars] = useState<Row[]>([]);
  const [symbol, setSymbol] = useState("XAUUSD");
  const [interval, setInterval] = useState("15m");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadMovers = useCallback(async () => {
    const [g, l, a, s] = await Promise.all([
      fetch(`${API}/market/gainers?limit=8`, { cache: "no-store" }),
      fetch(`${API}/market/losers?limit=8`, { cache: "no-store" }),
      fetch(`${API}/market/most-active?limit=8`, { cache: "no-store" }),
      fetch(`${API}/market/summary`, { cache: "no-store" }),
    ]);
    if (![g, l, a, s].every((r) => r.ok)) throw new Error("Market movers are temporarily unavailable.");
    const [gj, lj, aj, sj] = await Promise.all([g.json(), l.json(), a.json(), s.json()]);
    setMovers({ gainers: itemsOf(gj), losers: itemsOf(lj), active: itemsOf(aj) });
    setSummary(sj);
  }, []);

  const loadNews = useCallback(async () => {
    const response = await fetch(`${API}/news/market?language=en&country=US&maxResults=20`, { cache: "no-store" });
    if (!response.ok) throw new Error("Market news is temporarily unavailable.");
    setNews(itemsOf(await response.json()));
  }, []);

  const loadCalendar = useCallback(async () => {
    const response = await fetch(`${API}/calendar/upcoming?limit=40&importance=medium`, { cache: "no-store" });
    if (!response.ok) throw new Error("Economic calendar is temporarily unavailable.");
    setEvents(itemsOf(await response.json()));
  }, []);

  const loadBars = useCallback(async () => {
    const response = await fetch(`${API}/${encodeURIComponent(symbol)}/ohlc?interval=${interval}&limit=100`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Candles for ${symbol} are temporarily unavailable.`);
    setBars(itemsOf(await response.json()));
  }, [symbol, interval]);

  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try {
      if (tab === "movers") await loadMovers();
      if (tab === "news") await loadNews();
      if (tab === "calendar") await loadCalendar();
      if (tab === "charts") await loadBars();
    } catch (e) { setError(e instanceof Error ? e.message : "Data request failed."); }
    finally { setLoading(false); }
  }, [tab, loadMovers, loadNews, loadCalendar, loadBars]);

  useEffect(() => { void refresh(); }, [refresh]);

  const chart = useMemo(() => {
    const closed = bars.filter((b) => Number.isFinite(Number(b.open)) && Number.isFinite(Number(b.high)) && Number.isFinite(Number(b.low)) && Number.isFinite(Number(b.close))).sort((a, b) => new Date(a.openTime).getTime() - new Date(b.openTime).getTime());
    if (!closed.length) return null;
    const min = Math.min(...closed.map((b) => Number(b.low)));
    const max = Math.max(...closed.map((b) => Number(b.high)));
    const span = max - min || 1;
    const candleWidth = Math.max(3, Math.min(10, 620 / closed.length - 2));
    const points = closed.map((b, i) => {
      const x = 12 + i * (620 / closed.length) + candleWidth / 2;
      const y = (v: number) => 12 + (max - v) / span * 190;
      const open = Number(b.open), close = Number(b.close);
      return { x, high: y(Number(b.high)), low: y(Number(b.low)), open: y(open), close: y(close), up: close >= open, width: candleWidth };
    });
    return { points, min, max, last: closed[closed.length - 1] };
  }, [bars]);

  return (
    <section className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div><div className="text-sm font-extrabold text-[#17243a]">Market intelligence</div><p className="mt-1 text-[11px] text-slate-500">Market breadth, news, macro events and historical price action</p></div>
        <button onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"><RefreshCw size={13} className={loading ? "animate-spin" : ""}/> Refresh</button>
      </div>
      <div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-3 pt-2">{tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={`inline-flex shrink-0 items-center gap-2 rounded-t-lg px-3 py-3 text-[11px] font-bold ${tab === id ? "border-b-2 border-blue-600 text-blue-700" : "text-slate-500 hover:text-slate-800"}`}><Icon size={14}/>{label}</button>)}</div>
      {error && <div className="mx-4 mt-4 rounded-lg bg-amber-50 px-4 py-3 text-xs text-amber-800">{error} <button onClick={() => void refresh()} className="ml-2 font-bold underline">Retry</button></div>}

      {tab === "movers" && <div className="p-4 sm:p-5">
        {summary && <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">{Object.entries(summary).filter(([k,v]) => typeof v === "number" && /gain|loss|unchanged|total|instrument/i.test(k)).slice(0,4).map(([k,v]) => <div key={k} className="rounded-xl bg-slate-50 p-3"><div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">{k.replace(/([A-Z])/g," $1")}</div><div className="mt-1 text-xl font-black text-[#17243a]">{v}</div></div>)}</div>}
        <div className="grid gap-4 lg:grid-cols-3">{(["gainers","losers","active"] as const).map((kind) => <div key={kind} className="overflow-hidden rounded-xl border border-slate-100"><div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3 text-xs font-extrabold capitalize text-[#17243a]">{kind === "gainers" ? <ArrowUpRight size={15} className="text-emerald-600"/> : kind === "losers" ? <ArrowDownRight size={15} className="text-rose-600"/> : <Activity size={15} className="text-blue-600"/>}{kind === "active" ? "Most active movers" : `Top ${kind}`}</div>{movers[kind].slice(0,8).map((item,i) => <div key={item.symbol ?? i} className="flex items-center justify-between border-b border-slate-50 px-4 py-3 last:border-0"><div><div className="text-[11px] font-bold text-slate-700">{item.symbol ?? item.name ?? "—"}</div><div className="mt-0.5 max-w-[150px] truncate text-[9px] text-slate-400">{item.description ?? item.type ?? ""}</div></div><div className="text-right"><div className={`text-[11px] font-extrabold ${Number(item.changePercent ?? item.dayDiffPercent) >= 0 ? "text-emerald-600" : "text-rose-600"}`}>{pct(item.changePercent ?? item.dayDiffPercent)}</div><div className="text-[9px] text-slate-400">{item.lastPrice ? Number(item.lastPrice).toLocaleString("en-US") : item.rangePercent ? `Range ${pct(item.rangePercent)}` : ""}</div></div></div>)}{!movers[kind].length && <p className="p-4 text-xs text-slate-400">No ranking data returned.</p>}</div>)}</div>
        <p className="mt-3 text-[9px] leading-5 text-slate-400">Most-active ranking is based on relative intraday price range, not traded volume. CFD/FX feeds may report no exchange volume.</p>
      </div>}

      {tab === "news" && <div className="divide-y divide-slate-100">{news.map((item,i) => <article key={item.url ?? item.link ?? i} className="p-4 sm:px-5"><div className="flex flex-wrap items-center gap-2 text-[9px] font-bold uppercase tracking-wider text-slate-400"><span>{item.publisher ?? item.source ?? "Market news"}</span>{item.publishedDate ?? item.publishedAt ?? item.published_at ?? item.date ? <><span>·</span><span>{dateLabel(item.publishedDate ?? item.publishedAt ?? item.published_at ?? item.date)}</span></> : null}</div><a href={item.url ?? item.link ?? "#"} target="_blank" rel="noreferrer" className="mt-1 block text-[13px] font-bold leading-6 text-[#17243a] hover:text-blue-600">{item.title ?? item.headline ?? "Untitled market update"} ↗</a>{item.description ?? item.summary ? <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-slate-500">{item.description ?? item.summary}</p> : null}</article>)}{!news.length && <p className="p-6 text-xs text-slate-400">No news articles returned.</p>}</div>}

      {tab === "calendar" && <div className="divide-y divide-slate-100">{events.map((event,i) => <article key={event.eventId ?? event.id ?? i} className="grid gap-2 p-4 sm:grid-cols-[150px_1fr_auto] sm:items-center sm:px-5"><div className="text-[10px] font-semibold text-slate-500">{dateLabel(event.time ?? event.date ?? event.timestamp)}</div><div><div className="text-[12px] font-bold text-[#17243a]">{event.name ?? event.title ?? "Economic release"}</div><div className="mt-1 text-[10px] text-slate-400">{[event.countryCode ?? event.country, event.currency, event.type].filter(Boolean).join(" · ")}</div></div><div className="flex flex-wrap gap-2 text-[9px]"><span className={`rounded-md px-2 py-1 font-bold uppercase ${String(event.importance).toLowerCase() === "high" ? "bg-rose-50 text-rose-700" : String(event.importance).toLowerCase() === "medium" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"}`}>{event.importance ?? "Scheduled"}</span>{event.actual !== undefined && event.actual !== null ? <span className="rounded-md bg-slate-50 px-2 py-1 text-slate-600">Actual: {event.actual}</span> : null}{event.forecast !== undefined && event.forecast !== null ? <span className="rounded-md bg-slate-50 px-2 py-1 text-slate-600">Forecast: {event.forecast}</span> : null}</div></article>)}{!events.length && <p className="p-6 text-xs text-slate-400">No upcoming events returned.</p>}</div>}

      {tab === "charts" && <div className="p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap gap-2"><select value={symbol} onChange={(e) => setSymbol(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700">{symbols.map((s) => <option key={s}>{s}</option>)}</select><select value={interval} onChange={(e) => setInterval(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700">{intervals.map((s) => <option key={s}>{s}</option>)}</select><button onClick={() => void refresh()} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white">Load chart</button></div>
        {chart ? <><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><div className="text-sm font-extrabold text-[#17243a]">{symbol} · {interval}</div><div className="text-[10px] text-slate-500">O {chart.last.open} · H {chart.last.high} · L {chart.last.low} · C {chart.last.close}</div></div><svg viewBox="0 0 650 225" role="img" aria-label={`${symbol} ${interval} candlestick chart`} className="h-auto w-full overflow-visible rounded-xl bg-slate-50 p-2"><line x1="8" y1="210" x2="642" y2="210" stroke="#cbd5e1"/><line x1="8" y1="12" x2="642" y2="12" stroke="#e2e8f0" strokeDasharray="4 5"/>{chart.points.map((p,i) => <g key={i} stroke={p.up ? "#059669" : "#e11d48"} fill={p.up ? "#10b981" : "#fb7185"}><line x1={p.x} x2={p.x} y1={p.high} y2={p.low} strokeWidth="1.2"/><rect x={p.x-p.width/2} y={Math.min(p.open,p.close)} width={p.width} height={Math.max(1.5,Math.abs(p.close-p.open))} rx=".7"/></g>)}</svg><div className="mt-2 flex justify-between text-[9px] text-slate-400"><span>Low {chart.min.toLocaleString("en-US")}</span><span>{bars.length} bars · timestamps UTC from provider</span><span>High {chart.max.toLocaleString("en-US")}</span></div><p className="mt-3 text-[9px] leading-5 text-slate-400">The newest bar may still be forming. Candles are built from provider mid-prices; Forex/CFD volume is not exchange-traded volume.</p></> : <p className="py-10 text-center text-xs text-slate-400">{loading ? "Loading candles…" : "Select an instrument and load its candles."}</p>}
      </div>}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-[9px] text-slate-400"><span className="inline-flex items-center gap-1"><Clock3 size={11}/> Data from BiQuote public endpoints</span><span>Informational only · not investment advice or execution prices</span></div>
    </section>
  );
}
