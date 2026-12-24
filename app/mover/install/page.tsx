import type { Metadata } from "next";
import Link from "next/link";
import { MoverAppHeader } from "@/components/mover-app-header";
import { MoverInstallPanel } from "@/components/mover-install-panel";

export const metadata: Metadata = { title: "Install your business app | Match 'n Move", robots: { index: false, follow: false } };
export default function MoverInstallPage() {
  return <div className="hero-wash min-h-screen"><MoverAppHeader dedicated /><main className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
    <p className="eyebrow">For registered moving and cleaning companies</p>
    <h1 className="page-title mt-3 !text-[clamp(2rem,5vw,2.75rem)]">Install your business app</h1>
    <p className="mb-8 mt-4 leading-7 text-slate-600">Your leads, profile and notifications in a dedicated app window. Choose your phone below and follow the steps. You do not need a new account.</p>
    <MoverInstallPanel />
    <Link href="/app" className="btn-dark mt-6 w-full">Open company login</Link>
  </main></div>;
}
