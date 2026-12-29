import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CandlestickChart, CircleHelp } from "lucide-react";

export const metadata: Metadata = { title: "Trading Terminal" };

export default function TerminalPage() {
  return <main className="min-h-screen bg-[#080b12] p-5 text-white sm:p-10"><div className="mx-auto max-w-5xl"><Link href="/" className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white"><ArrowLeft size={14}/> Back to ProStockFund</Link><div className="mt-12 flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-[#e8b95f] text-black"><CandlestickChart/></span><div><p className="text-xs font-bold tracking-[.18em]">PROSTOCKFUND</p><p className="text-[10px] text-slate-500">TRADING WORKSPACE</p></div></div><h1 className="mt-8 text-4xl font-semibold">Terminal foundation</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400">The terminal will be implemented on verified market-data contracts and a server-authoritative paper-trading engine. This clean rebuild intentionally starts without fake quotes or fake account balances.</p><div className="surface mt-8 flex gap-3 p-5 text-sm leading-6 text-amber-100"><CircleHelp className="mt-1 shrink-0 text-[#e8b95f]" size={18}/> Paper mode is the initial execution environment. No broker is connected and no orders or funds can move.</div></div></main>;
}
