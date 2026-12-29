"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";

export default function LeadForm() {
  const [status, setStatus] = useState<"idle"|"loading"|"success"|"error">("idle");
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading"); setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to submit your enquiry.");
      setStatus("success"); setMessage("Thanks — your enquiry has been received.");
      formElement.reset();
    } catch (error) {
      setStatus("error"); setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }
  return <form onSubmit={submit} className="space-y-4">
    <div><h3 className="text-lg font-extrabold text-[#17243a]">Send an enquiry</h3><p className="mt-1 text-xs text-slate-500">Fields marked * are required.</p></div>
    <div className="grid gap-4 sm:grid-cols-2"><label className="block text-xs font-bold text-slate-600">Full name *<input className="input-field mt-2" name="name" autoComplete="name" minLength={2} maxLength={100} required placeholder="Your name"/></label><label className="block text-xs font-bold text-slate-600">Email address *<input className="input-field mt-2" name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com"/></label></div>
    <label className="block text-xs font-bold text-slate-600">Phone (optional)<input className="input-field mt-2" name="phone" type="tel" autoComplete="tel" maxLength={25} placeholder="+91"/></label>
    <label className="block text-xs font-bold text-slate-600">I’m interested in *<select className="input-field mt-2" name="interest" required defaultValue=""><option value="" disabled>Select an enquiry type</option><option>Markets and products</option><option>Trading tools</option><option>Partner programme</option><option>General enquiry</option></select></label>
    <label className="block text-xs font-bold text-slate-600">Message *<textarea className="input-field mt-2 min-h-28 resize-y" name="message" minLength={10} maxLength={2000} required placeholder="How can our team help?"/></label>
    <label aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">Leave this field empty<input tabIndex={-1} autoComplete="off" name="website"/></label>
    <button className="button-primary w-full disabled:cursor-not-allowed disabled:opacity-60" disabled={status==="loading"}>{status==="loading"?<>Sending <LoaderCircle size={15} className="animate-spin"/></>:<>Submit enquiry <ArrowRight size={15}/></>}</button>
    {message && <p role="status" className={`flex items-center gap-2 text-xs ${status==="success"?"text-emerald-700":"text-rose-600"}`}>{status==="success"&&<CheckCircle2 size={15}/>}{message}</p>}
    <p className="text-[10px] leading-5 text-slate-400">By submitting, you agree that ProStockFund may contact you about this enquiry. Do not include passwords, account credentials or sensitive financial information.</p>
  </form>;
}
