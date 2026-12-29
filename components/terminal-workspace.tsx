"use client";

import { useMemo, useState } from "react";
import {
  Activity, Bell, ChevronDown, CircleHelp, Command, LayoutDashboard,
  LineChart, ListFilter, Search, Settings2, ShieldCheck, Star, Wallet,
  ArrowDownRight, ArrowUpRight, Plus, X, Menu, Clock3
} from "lucide-react";

type Quote = { symbol: string; name: string; price: number; change: number; category: string };
type Order = { id: string; symbol: string; side: "BUY" | "SELL"; type: string; qty: number; price: number; status: string; time: string };

const initialQuotes: Quote[] = [
  { symbol: "NIFTY 50", name: "Nifty 50", price: 26142.35, change: 0.62, category: "INDEX" },
  { symbol: "BANKNIFTY", name: "Nifty Bank", price: 59428.8, change: -0.31, category: "INDEX" },
  { symbol: "SENSEX", name: "BSE Sensex", price: 85642.1, change: 0.44, category: "INDEX" },
  { symbol: "GOLD", name: "Gold (indicative)", price: 132482.0, change: 0.85, category: "COMMODITY" },
  { symbol: "USDINR", name: "US Dollar / INR", price: 89.72, change: -0.08, category: "CURRENCY" },
  { symbol: "RELIANCE", name: "Reliance Industries", price: 1542.6, change: 1.12, category: "EQUITY" },
];

const initialOrders: Order[] = [
  { id: "PS-10042", symbol: "RELIANCE", side: "BUY", type: "LIMIT", qty: 10, price: 1530, status: "FILLED", time: "10:42:18" },
  { id: "PS-10041", symbol: "NIFTY 50", side: "SELL", type: "MARKET", qty: 25, price: 26110, status: "PENDING", time: "10:31:04" },
];

const money = (value: number) => value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function TerminalWorkspace() {
  const [active, setActive] = useState("Overview");
  const [search, setSearch] = useState("");
  const [watchlist, setWatchlist] = useState(["NIFTY 50", "BANKNIFTY", "GOLD", "RELIANCE"]);
  const [orders, setOrders] = useState(initialOrders);
  const [ticket, setTicket] = useState({ symbol: "NIFTY 50", side: "BUY" as "BUY" | "SELL", qty: "1", type: "MARKET" });
  const [showTicket, setShowTicket] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState("Demo environment · Orders are simulated and no real money is involved.");

  const filtered = useMemo(() => initialQuotes.filter(q => (q.symbol + q.name).toLowerCase().includes(search.toLowerCase())), [search]);
  const nav = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Markets", icon: LineChart },
    { label: "Watchlist", icon: Star },
    { label: "Orders", icon: Activity },
    { label: "Positions", icon: ListFilter },
    { label: "Funds", icon: Wallet },
  ];

  function placeDemoOrder() {
    const qty = Number(ticket.qty);
    if (!Number.isInteger(qty) || qty < 1) { setNotice("Enter a valid whole-number quantity."); return; }
    const quote = initialQuotes.find(q => q.symbol === ticket.symbol);
    if (!quote) { setNotice("Select a supported demo instrument."); return; }
    const next: Order = {
      id: "PS-" + (10043 + orders.length),
      symbol: ticket.symbol,
      side: ticket.side,
      type: ticket.type,
      qty,
      price: quote.price,
      status: ticket.type === "MARKET" ? "SIMULATED" : "PENDING",
      time: new Date().toLocaleTimeString("en-IN", { hour12: false }),
    };
    setOrders(current => [next, ...current]);
    setNotice(`${next.side} ${qty} ${next.symbol} submitted to the paper-trading simulator.`);
    setShowTicket(false);
    setActive("Orders");
  }

  return (
    <main className="min-h-screen bg-[#080D17] text-slate-100">
      <div className="flex min-h-screen">
        <aside className={`${mobileNav ? "fixed inset-y-0 left-0 z-50 flex" : "hidden"} w-64 shrink-0 flex-col border-r border-white/10 bg-[#0B1220] p-5 lg:sticky lg:top-0 lg:flex lg:h-screen`}>
          <a href="/" className="mb-9 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-amber-400 text-slate-950 font-black">P</span>
            <span><b className="block text-sm tracking-wide">PROSTOCKFUND</b><small className="text-[9px] tracking-[.22em] text-slate-500">TRADING TERMINAL</small></span>
            <button className="ml-auto lg:hidden" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18}/></button>
          </a>
          <p className="mb-3 px-3 text-[10px] font-bold tracking-[.18em] text-slate-500">WORKSPACE</p>
          <nav className="space-y-1">
            {nav.map(item => <button key={item.label} onClick={() => { setActive(item.label); setMobileNav(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${active === item.label ? "bg-amber-400/10 text-amber-300 ring-1 ring-amber-400/20" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}><item.icon size={17}/>{item.label}</button>)}
          </nav>
          <div className="mt-auto rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-amber-300"><ShieldCheck size={15}/> PAPER ACCOUNT</div>
            <p className="text-[11px] leading-5 text-slate-400">Practice with simulated funds. This environment does not route orders to an exchange or broker.</p>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/10 bg-[#080D17]/90 px-4 backdrop-blur-xl sm:px-7">
            <div className="flex items-center gap-3">
              <button className="lg:hidden" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20}/></button>
              <div><p className="text-sm font-semibold">{active}</p><p className="text-[10px] text-slate-500">Market workspace / India</p></div>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-[10px] font-semibold text-emerald-300 sm:inline-flex"><span className="mr-2 mt-1 size-1.5 rounded-full bg-emerald-400"/> DEMO DATA</span>
              <button className="rounded-xl border border-white/10 p-2 text-slate-400" aria-label="Notifications"><Bell size={17}/></button>
              <button className="flex items-center gap-2 rounded-xl border border-white/10 px-2 py-1.5"><span className="grid size-7 place-items-center rounded-lg bg-slate-700 text-xs font-bold">PS</span><ChevronDown size={14}/></button>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] p-4 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-xs text-slate-500">MONDAY, 29 DECEMBER 2026 · INDICATIVE SNAPSHOT</p><h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Good evening, Trader.</h1></div>
              <button onClick={() => setShowTicket(true)} className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-xs font-extrabold text-slate-950 hover:bg-amber-300"><Plus size={15}/> New order</button>
            </div>

            <div role="status" className="mb-6 flex items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-xs text-amber-200"><CircleHelp size={15} className="shrink-0"/>{notice}</div>

            <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["PAPER BALANCE","₹10,00,000.00","Virtual starting balance"],
                ["PORTFOLIO VALUE","₹10,00,000.00","No live holdings"],
                ["DAY'S P&L","₹0.00","0.00% today"],
                ["OPEN POSITIONS","0","No active positions"],
              ].map(([label,value,sub]) => <article key={label} className="rounded-2xl border border-white/10 bg-[#0D1626] p-5"><p className="text-[10px] font-bold tracking-[.15em] text-slate-500">{label}</p><p className="mt-3 text-2xl font-bold tabular-nums">{value}</p><p className="mt-1 text-[11px] text-slate-500">{sub}</p></article>)}
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.35fr_.85fr]">
              <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0D1626]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5"><div><h2 className="text-sm font-bold">Market overview</h2><p className="mt-1 text-[11px] text-slate-500">Sample values for interface testing · not live prices</p></div><div className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2"><Search size={14} className="text-slate-500"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search symbol" className="w-28 bg-transparent text-xs outline-none placeholder:text-slate-600 sm:w-40"/></div></div>
                <div className="overflow-x-auto"><table className="w-full min-w-[520px] text-left text-xs"><thead className="bg-white/[.025] text-[10px] uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3">Instrument</th><th className="px-5 py-3">Category</th><th className="px-5 py-3 text-right">Last price</th><th className="px-5 py-3 text-right">Change</th><th className="px-5 py-3 text-right">Action</th></tr></thead><tbody>{filtered.map(q=><tr key={q.symbol} className="border-t border-white/5 hover:bg-white/[.025]"><td className="px-5 py-4"><b>{q.symbol}</b><span className="mt-1 block text-[10px] text-slate-500">{q.name}</span></td><td className="px-5 py-4 text-slate-500">{q.category}</td><td className="px-5 py-4 text-right font-semibold tabular-nums">{money(q.price)}</td><td className={`px-5 py-4 text-right font-semibold ${q.change >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{q.change > 0 ? "+" : ""}{q.change.toFixed(2)}%</td><td className="px-5 py-4 text-right"><button onClick={()=>{setTicket(t=>({...t,symbol:q.symbol}));setShowTicket(true);}} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold hover:border-amber-400/50 hover:text-amber-300">Trade</button></td></tr>)}</tbody></table></div>
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#0D1626]">
                <div className="flex items-center justify-between border-b border-white/10 p-5"><div><h2 className="text-sm font-bold">My watchlist</h2><p className="mt-1 text-[11px] text-slate-500">{watchlist.length} instruments</p></div><Star size={16} className="text-amber-300"/></div>
                <div className="divide-y divide-white/5">{watchlist.map(symbol=>{const q=initialQuotes.find(x=>x.symbol===symbol);if(!q)return null;return <div key={symbol} className="flex items-center justify-between px-5 py-4"><div><b className="text-xs">{q.symbol}</b><p className="mt-1 text-[10px] text-slate-500">{q.name}</p></div><div className="text-right"><b className="text-xs tabular-nums">{money(q.price)}</b><p className={`mt-1 text-[10px] ${q.change>=0?"text-emerald-400":"text-rose-400"}`}>{q.change>0?"+":""}{q.change}%</p></div><button onClick={()=>setWatchlist(v=>v.filter(x=>x!==symbol))} className="ml-3 text-slate-600 hover:text-rose-400" aria-label={`Remove ${symbol}`}><X size={14}/></button></div>})}</div>
                <div className="p-4"><button onClick={()=>setActive("Markets")} className="w-full rounded-lg border border-dashed border-white/15 py-2.5 text-[11px] font-semibold text-slate-400 hover:border-amber-400/40 hover:text-amber-300">Browse instruments</button></div>
              </section>
            </div>

            <section className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0D1626]">
              <div className="flex items-center justify-between border-b border-white/10 p-5"><div><h2 className="text-sm font-bold">Recent orders</h2><p className="mt-1 text-[11px] text-slate-500">Paper-trading order activity</p></div><button onClick={()=>setActive("Orders")} className="text-[11px] font-semibold text-amber-300">View all</button></div>
              <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-xs"><thead className="text-[10px] uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3">Order ID</th><th className="px-5 py-3">Instrument</th><th className="px-5 py-3">Side</th><th className="px-5 py-3">Type</th><th className="px-5 py-3 text-right">Qty</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Time</th></tr></thead><tbody>{orders.slice(0,5).map(o=><tr key={o.id} className="border-t border-white/5"><td className="px-5 py-4 text-slate-500">{o.id}</td><td className="px-5 py-4 font-semibold">{o.symbol}</td><td className={`px-5 py-4 font-bold ${o.side==="BUY"?"text-emerald-400":"text-rose-400"}`}>{o.side}</td><td className="px-5 py-4 text-slate-400">{o.type}</td><td className="px-5 py-4 text-right">{o.qty}</td><td className="px-5 py-4"><span className="rounded-full bg-slate-700/50 px-2.5 py-1 text-[10px]">{o.status}</span></td><td className="px-5 py-4 text-slate-500">{o.time}</td></tr>)}</tbody></table></div>
            </section>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[10px] text-slate-600"><span className="inline-flex items-center gap-2"><Clock3 size={13}/> Sample market snapshot · not exchange data</span><span>ProStockFund · Independent rebuild · Demo mode</span></div>
          </div>
        </section>
      </div>

      {showTicket && <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-labelledby="ticket-title"><div className="w-full max-w-md rounded-t-3xl border border-white/10 bg-[#101A2B] p-6 sm:rounded-3xl"><div className="mb-5 flex items-center justify-between"><div><h2 id="ticket-title" className="text-lg font-bold">New paper order</h2><p className="mt-1 text-xs text-slate-500">Simulated execution only</p></div><button onClick={()=>setShowTicket(false)} aria-label="Close order ticket" className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={18}/></button></div><div className="grid grid-cols-2 gap-2"><button onClick={()=>setTicket(t=>({...t,side:"BUY"}))} className={`rounded-xl py-3 text-xs font-extrabold ${ticket.side==="BUY"?"bg-emerald-400 text-slate-950":"bg-white/5 text-slate-400"}`}>BUY</button><button onClick={()=>setTicket(t=>({...t,side:"SELL"}))} className={`rounded-xl py-3 text-xs font-extrabold ${ticket.side==="SELL"?"bg-rose-400 text-slate-950":"bg-white/5 text-slate-400"}`}>SELL</button></div><label className="mt-5 block text-xs font-semibold text-slate-300">Instrument<select value={ticket.symbol} onChange={e=>setTicket(t=>({...t,symbol:e.target.value}))} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B1220] p-3 text-sm">{initialQuotes.map(q=><option key={q.symbol} value={q.symbol}>{q.symbol}</option>)}</select></label><label className="mt-4 block text-xs font-semibold text-slate-300">Order type<select value={ticket.type} onChange={e=>setTicket(t=>({...t,type:e.target.value}))} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B1220] p-3 text-sm"><option>MARKET</option><option>LIMIT</option><option>STOP LOSS</option></select></label><label className="mt-4 block text-xs font-semibold text-slate-300">Quantity<input type="number" min="1" step="1" value={ticket.qty} onChange={e=>setTicket(t=>({...t,qty:e.target.value}))} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B1220] p-3 text-sm"/></label><button onClick={placeDemoOrder} className="mt-6 w-full rounded-xl bg-amber-400 py-3.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300">Submit simulated order</button><p className="mt-3 text-center text-[10px] leading-5 text-slate-500">No broker connection. No funds are deposited, reserved or transferred.</p></div></div>}
    </main>
  );
}
