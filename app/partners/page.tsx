import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Handshake, ShieldCheck } from "lucide-react";
import PartnerForm from "@/components/partner-form";

export const metadata = { title: "Partner with ProStockFund", description: "Apply to explore an authorised or referral partnership with ProStockFund." };

export default function PartnersPage() {
  return <main className="min-h-screen bg-[#f5f8fc]">
    <header className="border-b border-slate-200 bg-white"><div className="container flex h-[72px] items-center justify-between"><Link href="/" className="text-lg font-black tracking-[-.05em] text-[#101a2b]">PROSTOCK<span className="text-blue-600">FUND</span></Link><Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-600"><ArrowLeft size={16}/> Back to home</Link></div></header>
    <section className="container grid gap-10 py-14 lg:grid-cols-[.85fr_1.15fr] lg:items-start">
      <div className="pt-4"><div className="eyebrow">Partner ecosystem</div><h1 className="section-title mt-4">Build a professional relationship with ProStockFund.</h1><p className="section-copy mt-4">Tell us about your organisation and the partnership model you want to explore. Applications are reviewed individually; submission does not guarantee approval.</p>
        <div className="mt-8 space-y-4"><div className="surface-card flex gap-4 p-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600"><Handshake size={20}/></span><div><h2 className="font-bold text-[#17243a]">Authorised Partner</h2><p className="mt-1 text-xs leading-6 text-slate-500">For eligible professionals and businesses seeking a formal partnership, subject to verification and written terms.</p></div></div><div className="surface-card flex gap-4 p-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600"><ShieldCheck size={20}/></span><div><h2 className="font-bold text-[#17243a]">Referral Partner</h2><p className="mt-1 text-xs leading-6 text-slate-500">For individuals or organisations interested in introducing prospective clients under an approved arrangement.</p></div></div></div>
        <p className="mt-6 text-xs leading-6 text-slate-500">No returns, commissions, regulatory status or approval are promised on this page. Any commercial terms will be disclosed in a formal agreement.</p>
        <Link href="/#contact" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-600">General enquiries <ArrowUpRight size={15}/></Link>
      </div>
      <PartnerForm/>
    </section>
  </main>;
}
