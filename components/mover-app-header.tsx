"use client";
import Image from "next/image";
import Link from "next/link";
import { Nav } from "@/components/site-shell";
import { useMoverApp } from "@/components/mover-app-provider";

export function MoverAppHeader({ dedicated = false }: { dedicated?: boolean }) {
  const { installed } = useMoverApp();
  if (!dedicated && !installed) return <Nav />;
  return <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-8" style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}>
    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
      <Link href="/app" className="inline-flex items-center gap-2.5 text-lg font-extrabold leading-tight tracking-tight text-ink"><Image src="/logo-mark.png" alt="" width={40} height={40} className="h-10 w-10 object-contain" /><span>Match <span className="text-brand-orangeDeep">&apos;n</span> Move<span className="block text-xs font-semibold tracking-normal text-slate-500">Business app</span></span></Link>
      <Link href="/install" className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-brand-tealDeep hover:bg-brand-mist">Install &amp; help</Link>
    </div>
  </header>;
}
