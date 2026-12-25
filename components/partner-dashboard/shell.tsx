"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, LogOut, MoreHorizontal, X, type LucideIcon } from "lucide-react";
import { LanguageSelector } from "@/components/language-selector";
import { Spinner } from "@/components/partner-dashboard/kit";
import { cx } from "@/lib/utils";

export type ShellNavItem<T extends string> = {
  id: T;
  label: string;
  /** Shorter wording for the phone bar, where five items share the width. */
  shortLabel?: string;
  icon: LucideIcon;
  badge?: number;
  /** Shown in the phone bar. The rest sit behind "More". */
  primary?: boolean;
};

export function PartnerShell<T extends string>({ kind, companyName, email, ready, nav, active, onNavigate, onLogout, loggingOut, children }: {
  kind: "Movers" | "Cleaners";
  companyName: string;
  email: string;
  ready: boolean;
  nav: Array<ShellNavItem<T>>;
  active: T;
  onNavigate: (id: T) => void;
  onLogout: () => void;
  loggingOut: boolean;
  children: ReactNode;
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const primary = nav.filter((item) => item.primary);
  const secondary = nav.filter((item) => !item.primary);
  const navLabel = `${kind} dashboard`;

  useEffect(() => {
    if (!moreOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [moreOpen]);

  function go(id: T) {
    setMoreOpen(false);
    onNavigate(id);
    window.scrollTo({ top: 0 });
  }

  const status = (
    <span className={cx("inline-flex items-center gap-1.5 text-sm font-bold", ready ? "text-brand-tealDeep" : "text-[#8a4f00]")}>
      <span aria-hidden="true" className={cx("h-2 w-2 rounded-full", ready ? "bg-brand-teal" : "bg-brand-orange")} />
      {ready ? "Receiving leads" : "Setup not finished"}
    </span>
  );

  return (
    <div className="min-h-screen bg-brand-mist text-ink lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="hidden border-r border-[#dfe6ef] bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto">
        <div className="px-6 pb-5 pt-6">
          <Brand kind={kind} />
        </div>
        <nav aria-label={navLabel} className="grid gap-1 px-3">
          {nav.map((item) => {
            const isActive = item.id === active;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => go(item.id)}
                className={cx(
                  "flex min-h-[46px] items-center gap-3 rounded-xl px-3 text-left text-[0.95rem] font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200",
                  isActive ? "bg-ink text-white" : "text-slate-600 hover:bg-brand-mist hover:text-ink",
                )}
              >
                <item.icon aria-hidden="true" className={cx("h-5 w-5", isActive ? "text-brand-orange" : "text-slate-400")} />
                {item.label}
                <NavBadge count={item.badge} />
              </button>
            );
          })}
        </nav>
        <div className="mt-auto border-t border-[#e6ecf3] px-6 py-5">
          <p className="truncate text-[0.95rem] font-bold text-ink">{companyName}</p>
          <p className="truncate text-sm text-slate-500">{email}</p>
          <div className="mt-2">{status}</div>
          <LanguageSelector className="mt-4 w-full" />
          <div className="mt-4 flex flex-col items-start gap-1">
            <Link href="/" className="inline-flex min-h-[40px] items-center gap-2 text-sm font-bold text-slate-600 hover:text-ink">
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
              Main website
            </Link>
            <button type="button" onClick={onLogout} disabled={loggingOut} className="inline-flex min-h-[40px] items-center gap-2 text-sm font-bold text-slate-600 hover:text-rose-700 disabled:opacity-60">
              {loggingOut ? <Spinner /> : <LogOut aria-hidden="true" className="h-4 w-4" />}
              {loggingOut ? "Logging out" : "Log out"}
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header
          className="flex items-center justify-between gap-3 border-b border-[#dfe6ef] bg-white px-4 py-3 lg:hidden"
          style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
        >
          <Brand kind={kind} />
          <div className="flex min-w-0 items-center gap-2">
            <LanguageSelector compact />
            {status}
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1120px] px-4 pb-32 pt-6 sm:px-6 sm:pt-8 lg:px-10 lg:pb-16 lg:pt-10">{children}</main>
      </div>

      {moreOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close menu" onClick={() => setMoreOpen(false)} className="absolute inset-0 bg-ink-900/50" />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="More"
            className="absolute inset-x-0 bottom-0 rounded-t-[24px] bg-white px-4 pt-5"
            style={{ paddingBottom: "calc(5.5rem + env(safe-area-inset-bottom))" }}
          >
            <div className="flex items-start justify-between gap-3 px-2">
              <div className="min-w-0">
                <p className="truncate text-lg font-extrabold text-ink">{companyName}</p>
                <p className="truncate text-sm text-slate-500">{email}</p>
              </div>
              <button type="button" autoFocus onClick={() => setMoreOpen(false)} aria-label="Close menu" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-mist text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 divide-y divide-[#e6ecf3]">
              {secondary.map((item) => (
                <button key={item.id} type="button" onClick={() => go(item.id)} aria-current={item.id === active ? "page" : undefined} className="flex min-h-[54px] w-full items-center gap-3 px-2 text-left text-base font-bold text-ink">
                  <item.icon aria-hidden="true" className="h-5 w-5 text-brand-blue" />
                  {item.label}
                  <NavBadge count={item.badge} />
                </button>
              ))}
              <Link href="/" className="flex min-h-[54px] items-center gap-3 px-2 text-base font-bold text-ink">
                <ExternalLink aria-hidden="true" className="h-5 w-5 text-brand-blue" />
                Main website
              </Link>
              <button type="button" onClick={onLogout} disabled={loggingOut} className="flex min-h-[54px] w-full items-center gap-3 px-2 text-left text-base font-bold text-rose-700 disabled:opacity-60">
                {loggingOut ? <Spinner className="h-5 w-5" /> : <LogOut aria-hidden="true" className="h-5 w-5" />}
                {loggingOut ? "Logging out" : "Log out"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <nav
        aria-label={`${navLabel} on phone`}
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#dfe6ef] bg-white lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mx-auto grid max-w-xl auto-cols-fr grid-flow-col px-1">
          {primary.map((item) => (
            <PhoneTab key={item.id} icon={item.icon} label={item.shortLabel ?? item.label} badge={item.badge} active={item.id === active && !moreOpen} onClick={() => go(item.id)} />
          ))}
          {secondary.length ? (
            <PhoneTab icon={MoreHorizontal} label="More" active={moreOpen || secondary.some((item) => item.id === active)} expanded={moreOpen} onClick={() => setMoreOpen((current) => !current)} />
          ) : null}
        </div>
      </nav>
    </div>
  );
}

function Brand({ kind }: { kind: string }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200">
      <Image src="/logo-mark.png" alt="" width={40} height={40} priority className="h-10 w-10 shrink-0 object-contain" />
      <span className="min-w-0 leading-tight">
        <span className="block whitespace-nowrap text-[1.05rem] font-extrabold tracking-[-0.02em] text-ink">
          Match <span className="text-brand-orangeDeep">&apos;n</span> Move
        </span>
        <span className="block text-sm font-semibold text-slate-500">{kind}</span>
      </span>
    </Link>
  );
}

function NavBadge({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-brand-orange px-1.5 text-xs font-extrabold text-ink">
      {count}
      <span className="sr-only"> waiting</span>
    </span>
  );
}

function PhoneTab({ icon: Icon, label, badge, active, expanded, onClick }: {
  icon: LucideIcon;
  label: string;
  badge?: number;
  active: boolean;
  expanded?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active && expanded === undefined ? "page" : undefined}
      aria-expanded={expanded}
      className={cx("relative flex min-h-[62px] flex-col items-center justify-center gap-1 text-xs font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky-200", active ? "text-ink" : "text-slate-500")}
    >
      <span aria-hidden="true" className={cx("absolute inset-x-4 top-0 h-[3px] rounded-b", active ? "bg-brand-orange" : "bg-transparent")} />
      <span className="relative">
        <Icon aria-hidden="true" className="h-[22px] w-[22px]" />
        {badge ? (
          <span className="absolute -right-3 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-orange px-1 text-[0.65rem] font-extrabold text-ink">
            {badge}
            <span className="sr-only"> waiting</span>
          </span>
        ) : null}
      </span>
      {label}
    </button>
  );
}
