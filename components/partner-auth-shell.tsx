"use client";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LanguageSelector } from "@/components/language-selector";

export const partnerInputClass = "field mt-2 font-normal";
export const partnerButtonClass = "btn-dark w-full";
export const partnerLinkClass = "font-semibold text-brand-tealDeep underline-offset-4 hover:underline";

export function PartnerAuthShell({ children, appMode = false }: { children: ReactNode; appMode?: boolean }) {
  return <div className="relative isolate flex min-h-svh flex-col hero-wash overflow-x-clip text-ink">
    <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 pb-4 pt-7 sm:px-8 sm:pt-10" style={{ paddingTop: "max(1.75rem, env(safe-area-inset-top))" }}>
      <Link href={appMode ? "/app" : "/"} aria-label={appMode ? "Match 'n Move business app" : "Match 'n Move home"} className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-ink"><Image src="/logo-mark.png" alt="" width={40} height={40} priority className="h-10 w-10 object-contain" /><span>Match <span className="text-brand-orangeDeep">&apos;n</span> Move</span></Link>
      <LanguageSelector compact />
    </header>
    <main className="mx-auto flex w-full max-w-[460px] flex-1 flex-col px-4 pb-8 pt-6 sm:px-5 sm:pt-10">
      <section aria-label="Account access" className="rounded-3xl border border-slate-200/80 bg-white px-6 py-7 shadow-lift sm:px-9 sm:py-9">{children}</section>
      <footer className="flex flex-wrap justify-center gap-x-5 gap-y-3 px-2 pb-2 pt-7 text-sm text-slate-600" style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}>
        <Link href="/privacy" className="hover:text-ink hover:underline">Privacy</Link>
        <Link href="/terms" className="hover:text-ink hover:underline">Terms</Link>
        <Link href="/install" className="hover:text-ink hover:underline">Install & help</Link>
      </footer>
    </main>
  </div>;
}

export function PartnerAuthHeading({ title, description }: { title: ReactNode; description?: ReactNode }) {
  return <><h1 className="text-2xl font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-[1.75rem]">{title}</h1>{description ? <p className="mt-2 leading-7 text-slate-600">{description}</p> : null}</>;
}

export function PartnerNotice({ kind, children }: { kind: "error" | "success" | "info"; children: ReactNode }) {
  return <div role={kind === "error" ? "alert" : "status"} className={`notice mt-5 break-words ${kind === "error" ? "notice-error" : kind === "success" ? "notice-success" : "notice-info"}`}>{children}</div>;
}
