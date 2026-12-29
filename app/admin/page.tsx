import { Activity, AlertTriangle, ArrowUpRight, Database, ShieldCheck, Users, Wallet } from "lucide-react";

const metrics = [
  { label: "Registered users", value: "—", note: "Connect authentication to populate", icon: Users },
  { label: "Trading accounts", value: "—", note: "Not provisioned yet", icon: Wallet },
  { label: "Market feed", value: "Unverified", note: "Provider health check required", icon: Activity },
  { label: "Open incidents", value: "—", note: "Monitoring not configured", icon: AlertTriangle },
];

export const metadata = { title: "Admin | ProStockFund", robots: { index: false, follow: false } };

export default function AdminPage() {
  return <main className="min-h-screen bg-[#080D17] p-5 text-slate-100 sm:p-9">
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div><p className="text-[10px] font-bold tracking-[.2em] text-amber-300">PROSTOCKFUND / OPERATIONS</p><h1 className="mt-2 text-3xl font-bold">Control centre</h1><p className="mt-2 text-sm text-slate-500">Administrative interface foundation · backend authorisation not yet connected</p></div>
        <span className="rounded-full border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-[10px] font-bold text-amber-200">SETUP MODE</span>
      </header>
      <div className="mt-7 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs leading-5 text-amber-100"><ShieldCheck size={17} className="mt-0.5 shrink-0"/> This route is a UI scaffold, not an access-controlled admin system. Do not expose operational data here until server-side role checks and audit logging are implemented.</div>
      <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({label,value,note,icon:Icon})=><article key={label} className="rounded-2xl border border-white/10 bg-[#0D1626] p-5"><Icon className="text-amber-300" size={18}/><p className="mt-5 text-xs text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p><p className="mt-2 text-[10px] text-slate-600">{note}</p></article>)}</section>
      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-white/10 bg-[#0D1626] p-6"><h2 className="font-bold">Implementation queue</h2><ul className="mt-4 space-y-3 text-sm text-slate-400">{["Connect Supabase Auth and server-side role claims","Build user and account management","Add order review and exception monitoring","Implement immutable ledger inspection","Add audit log search and export"].map(item=><li key={item} className="flex gap-3"><span className="mt-1.5 size-1.5 rounded-full bg-amber-300"/>{item}</li>)}</ul></article>
        <article className="rounded-2xl border border-white/10 bg-[#0D1626] p-6"><h2 className="font-bold">System readiness</h2><div className="mt-4 space-y-4 text-xs">{[["Database migrations","Existing schema found"],["Authentication","Needs implementation"],["Role-based access","Not implemented"],["Market-data health","Needs verification"],["Audit logging","Not implemented"]].map(([a,b])=><div key={a} className="flex items-center justify-between gap-4 border-b border-white/5 pb-3"><span className="text-slate-400">{a}</span><span className="text-slate-500">{b}</span></div>)}</div></article>
      </section>
      <footer className="mt-8 flex items-center justify-between text-[10px] text-slate-600"><span>ProStockFund · Independent rebuild</span><span className="inline-flex items-center gap-1"><Database size={12}/> Platform foundation</span></footer>
    </div>
  </main>;
}
