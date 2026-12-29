import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminPage() {
  return <main className="min-h-screen bg-[#080b12] p-6 text-white"><div className="mx-auto max-w-3xl pt-16"><Link href="/" className="inline-flex items-center gap-2 text-xs text-slate-400"><ArrowLeft size={14}/> Back</Link><div className="surface mt-10 p-8"><LockKeyhole className="text-[#e8b95f]" size={26}/><h1 className="mt-5 text-2xl font-semibold">Operations console</h1><p className="mt-3 text-sm leading-7 text-slate-400">Administrative functions remain disabled until server-side authentication, role claims, audit logging and access policies are implemented and tested.</p><p className="mt-5 text-xs text-amber-200">SETUP MODE · NO OPERATIONAL DATA</p></div></div></main>;
}
