"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";

export default function PartnerForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading"); setMessage("");
    const formElement = event.currentTarget;
    const payload = Object.fromEntries(new FormData(formElement).entries());
    try {
      const response = await fetch("/api/partners", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to submit your application.");
      setStatus("success"); setMessage("Thank you. Your partner application has been received."); formElement.reset();
    } catch (error) {
      setStatus("error"); setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }
  return <form onSubmit={submit} className="surface-card space-y-4 p-6 md:p-8">
    <div><h2 className="text-lg font-extrabold text-[#17243a]">Partner application</h2><p className="mt-1 text-xs text-slate-500">Share your details. Our team will review your application.</p></div>
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block text-xs font-bold text-slate-600">Full name *<input className="input-field mt-2" name="name" autoComplete="name" minLength={2} maxLength={100} required placeholder="Your name"/></label>
      <label className="block text-xs font-bold text-slate-600">Email address *<input className="input-field mt-2" name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com"/></label>
    </div>
    <label className="block text-xs font-bold text-slate-600">Phone<input className="input-field mt-2" name="phone" type="tel" autoComplete="tel" maxLength={25} placeholder="+91"/></label>
    <label className="block text-xs font-bold text-slate-600">Partnership type *<select className="input-field mt-2" name="partner_type" required defaultValue=""><option value="" disabled>Select partnership type</option><option value="authorised_partner">Authorised Partner</option><option value="referral_partner">Referral Partner</option></select></label>
    <label className="block text-xs font-bold text-slate-600">Organisation (optional)<input className="input-field mt-2" name="organisation" maxLength={120} placeholder="Business or organisation"/></label>
    <label className="block text-xs font-bold text-slate-600">Tell us about your interest<textarea className="input-field mt-2 min-h-28 resize-y" name="message" maxLength={2000} placeholder="Relevant experience, location and partnership goals"/></label>
    <label aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">Leave this field empty<input tabIndex={-1} autoComplete="off" name="website"/></label>
    <button className="button-primary w-full disabled:cursor-not-allowed disabled:opacity-60" disabled={status === "loading"}>{status === "loading" ? <>Submitting <LoaderCircle size={15} className="animate-spin"/></> : <>Submit application <ArrowRight size={15}/></>}</button>
    {message && <p role="status" className={`flex items-center gap-2 text-xs ${status === "success" ? "text-emerald-700" : "text-rose-600"}`}>{status === "success" && <CheckCircle2 size={15} />}{message}</p>}
    <p className="text-[10px] leading-5 text-slate-400">Submitting this form does not create an agency, brokerage or authorised-partner relationship. All applications are subject to review and written agreement.</p>
  </form>;
}
