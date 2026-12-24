"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Mail, Menu, UserRound, X } from "lucide-react";
import {
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { LanguageSelector } from "@/components/language-selector";
import { useLanguage } from "@/components/language-provider";
import { SITE_EMAILS, toMailto } from "@/lib/site-emails";
import logo from "@/public/logo.webp";
import logoMark from "@/public/logo-mark.png";

type MoverSessionState = {
  authenticated: boolean;
  accountName?: string;
  accountType?: "admin" | "mover" | "cleaner";
};

const navGroups = [
  {
    label: "Find movers",
    links: [
      { href: "/moving-companies/auckland", label: "Auckland movers", copy: "Apartments, villas and family homes." },
      { href: "/moving-companies/wellington", label: "Wellington movers", copy: "Hillside access, steps and tight streets." },
      { href: "/moving-companies/christchurch", label: "Christchurch movers", copy: "Townhouses, the Port Hills and Selwyn." },
      { href: "/moving-companies/hamilton", label: "Hamilton movers", copy: "Waikato moves and the Auckland run." },
      { href: "/moving-companies/tauranga", label: "Tauranga movers", copy: "The Mount, Pāpāmoa and the Bay." },
      { href: "/moving-companies", label: "All cities & routes", copy: "Every city guide and popular route." },
      { href: "/movers", label: "Movers directory", copy: "Browse public mover profiles and reviews." },
    ],
  },
  {
    label: "Services",
    links: [
      { href: "/moving-services/house-movers", label: "House moves", copy: "Family homes, local or nationwide." },
      { href: "/moving-services/apartment-movers", label: "Apartment & flat moves", copy: "Lifts, stairs and building rules." },
      { href: "/moving-services/long-distance-movers", label: "Long-distance moves", copy: "Dedicated trucks and shared loads." },
      { href: "/moving-services/inter-island-movers", label: "Inter-island moves", copy: "North to South Island and back." },
      { href: "/moving-services/storage-moves", label: "Moves into storage", copy: "Between home and a storage unit." },
      { href: "/cleaning-quotes", label: "Moving & cleaning quotes", copy: "Add an end-of-tenancy clean." },
    ],
  },
  {
    label: "Costs & guides",
    links: [
      { href: "/resources/moving-cost-calculator", label: "Moving cost calculator", copy: "Build a rough budget in a minute." },
      { href: "/resources/nz-moving-costs-2026", label: "NZ moving costs 2026", copy: "Typical prices and what changes them." },
      { href: "/moving-inventory", label: "Moving inventory builder", copy: "List your items room by room." },
      { href: "/resources/moving-house-checklist", label: "Moving-house checklist", copy: "Stay organised before moving day." },
      { href: "/resources", label: "All guides", copy: "Moving and cleaning guides in one place." },
    ],
  },
  {
    label: "About",
    links: [
      { href: "/#how-it-works", label: "How it works", copy: "One request, quotes come to you." },
      { href: "/trust", label: "Trust & provider checks", copy: "What we check, and what we don't." },
      { href: "/faq", label: "Moving FAQs", copy: "Quick answers before you begin." },
      { href: "/about", label: "About Match 'n Move", copy: "Why we built a simpler way to move." },
      { href: "/contact", label: "Contact us", copy: "Talk with the Match 'n Move team." },
      { href: "/mover/pricing", label: "For moving companies", copy: "Pricing and how leads work." },
      { href: "/login", label: "Partner login", copy: "Mover and cleaner dashboards." },
    ],
  },
] as const;

const footerGroups = [
  {
    title: "Customers",
    links: [
      { href: "/quote", label: "Get Free Moving Quotes" },
      { href: "/#how-it-works", label: "How It Works" },
      { href: "/movers", label: "Movers Directory" },
      { href: "/cleaning-quotes", label: "Moving & Cleaning Quotes" },
      { href: "/faq", label: "FAQ" },
      { href: "/trust", label: "Trust & Provider Checks" },
    ],
  },
  {
    title: "Movers by city",
    links: [
      { href: "/moving-companies/auckland", label: "Auckland" },
      { href: "/moving-companies/wellington", label: "Wellington" },
      { href: "/moving-companies/christchurch", label: "Christchurch" },
      { href: "/moving-companies/hamilton", label: "Hamilton" },
      { href: "/moving-companies/tauranga", label: "Tauranga" },
      { href: "/moving-companies/dunedin", label: "Dunedin" },
      { href: "/moving-companies", label: "All cities" },
    ],
  },
  {
    title: "Popular routes",
    links: [
      { href: "/moving-routes/auckland-to-wellington", label: "Auckland to Wellington" },
      { href: "/moving-routes/auckland-to-christchurch", label: "Auckland to Christchurch" },
      { href: "/moving-routes/wellington-to-christchurch", label: "Wellington to Christchurch" },
      { href: "/moving-routes/auckland-to-tauranga", label: "Auckland to Tauranga" },
      { href: "/moving-routes/auckland-to-hamilton", label: "Auckland to Hamilton" },
      { href: "/moving-routes/christchurch-to-dunedin", label: "Christchurch to Dunedin" },
    ],
  },
  {
    title: "Guides & Tools",
    links: [
      { href: "/resources/moving-cost-calculator", label: "Cost Calculator" },
      { href: "/resources/nz-moving-costs-2026", label: "NZ Moving Costs 2026" },
      { href: "/moving-inventory", label: "Moving Inventory Builder" },
      { href: "/resources/moving-house-checklist", label: "Moving Checklist" },
      { href: "/resources/inter-island-moving-guide", label: "Inter-Island Guide" },
      { href: "/resources", label: "All Guides" },
    ],
  },
  {
    title: "For Companies",
    links: [
      { href: "/mover/pricing", label: "Mover Pricing" },
      { href: "/signup", label: "Join as a Mover" },
      { href: "/cleaner/partner", label: "For Cleaners" },
      { href: "/cleaner/register", label: "Join as a Cleaner" },
      { href: "/login", label: "Partner Login" },
    ],
  },
] as const;

const contactLinks = [
  { href: toMailto(SITE_EMAILS.support), label: SITE_EMAILS.support },
  { href: toMailto(SITE_EMAILS.partners), label: SITE_EMAILS.partners },
] as const;

const publicShellLabelKeys: Record<string, string> = {
  "Get moving": "publicShell.getMoving",
  "Find movers": "publicShell.findMovers",
  Resources: "publicShell.resources",
  About: "publicShell.about",
  "Movers directory": "publicShell.moversDirectory",
  "Movers Directory": "publicShell.moversDirectory",
  "Get Free Moving Quotes": "nav.getQuotes",
  "Move-out Cleaning Quotes": "nav.cleaningQuotes",
  "Cleaning Guides": "nav.cleaningGuides",
  "Cleaner Login": "nav.cleanerLogin",
  "Moving FAQs": "publicShell.movingFaqs",
  "All moving resources": "publicShell.allResources",
  "Moving Resources": "publicShell.allResources",
  "How it works": "publicShell.howItWorks",
  "How It Works": "publicShell.howItWorks",
  "Mover reviews": "publicShell.moverReviews",
  "About Match 'n Move": "publicShell.aboutUs",
  "Contact us": "publicShell.contactUs",
  "Mover pricing": "publicShell.moverPricing",
  "Mover Pricing": "publicShell.moverPricing",
  Customers: "publicShell.customers",
  "Guides & Tools": "publicShell.guidesTools",
  "Moving Companies": "publicShell.movingCompanies",
  "Cleaning Companies": "publicShell.cleaningCompanies",
  "Legal & Compliance": "publicShell.legal",
  Contact: "publicShell.contact",
  Terms: "publicShell.terms",
  "Terms & Conditions": "publicShell.terms",
  Privacy: "publicShell.privacy",
  "Data Consent & Privacy": "publicShell.privacy",
};

function translatePublicShellLabel(t: (key: string) => string, label: string) {
  const key = publicShellLabelKeys[label];
  return key ? t(key) : label;
}

export function Nav() {
  const pathname = usePathname();
  const logoFilterId = useId();
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moverSession, setMoverSession] = useState<MoverSessionState | null>(
    null,
  );
  const sessionRequestRef = useRef(0);

  const moverAccountHref = moverSession?.authenticated
    ? moverSession.accountType === "admin"
      ? "/admin/verification"
      : moverSession.accountType === "cleaner"
        ? "/cleaner/dashboard"
        : "/mover/dashboard"
    : "/login";
  const moverAccountLabel =
    moverSession?.authenticated && moverSession.accountName
      ? moverSession.accountType === "admin"
        ? `Admin: ${moverSession.accountName}`
        : moverSession.accountName
      : "Partner login";
  const getNavLinkLabel = (href: string, fallback: string) => {
    if (href === "/quote") return t("nav.getQuotes");
    if (href === "/cleaning-quotes") return t("nav.cleaningQuotes");
    if (href === "/resources#cleaning-guides") return t("nav.cleaningGuides");
    if (href === "/cleaner/login") return t("nav.cleanerLogin");
    return translatePublicShellLabel(t, fallback);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const loadMoverSession = useCallback(async () => {
    const requestId = ++sessionRequestRef.current;

    try {
      const response = await fetch("/api/mover/session", {
        cache: "no-store",
        credentials: "same-origin",
      });
      const data = (await response
        .json()
        .catch(() => null)) as MoverSessionState | null;

      if (requestId === sessionRequestRef.current) {
        setMoverSession(data?.authenticated ? data : { authenticated: false });
      }
    } catch {
      if (requestId === sessionRequestRef.current) {
        setMoverSession({ authenticated: false });
      }
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadMoverSession();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadMoverSession, pathname]);

  useEffect(() => {
    const refreshRestoredSession = () => {
      void loadMoverSession();
    };
    const refreshVisibleSession = () => {
      if (document.visibilityState === "visible") {
        void loadMoverSession();
      }
    };

    window.addEventListener("pageshow", refreshRestoredSession);
    window.addEventListener("focus", refreshRestoredSession);
    document.addEventListener("visibilitychange", refreshVisibleSession);

    return () => {
      window.removeEventListener("pageshow", refreshRestoredSession);
      window.removeEventListener("focus", refreshRestoredSession);
      document.removeEventListener("visibilitychange", refreshVisibleSession);
    };
  }, [loadMoverSession]);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-[0_10px_30px_-28px_rgba(15,23,42,0.5)] backdrop-blur-xl">
      <svg
        aria-hidden="true"
        focusable="false"
        className="pointer-events-none absolute h-0 w-0"
      >
        <defs>
          <filter id={logoFilterId} colorInterpolationFilters="sRGB">
            {/* Remove the white image background while retaining the saturated brand colours. */}
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -1 -1 -1 0 3"
              result="withoutWhite"
            />
            <feComposite in="withoutWhite" in2="SourceGraphic" operator="in" />
          </filter>
        </defs>
      </svg>
      <div className="marketing-shell flex items-center justify-between gap-3 py-2.5 sm:gap-4">
        <Link
          href="/"
          className="relative flex h-9 w-[150px] shrink-0 items-center sm:h-11 sm:w-[190px] xl:h-12 xl:w-[210px]"
          aria-label={t("publicShell.home")}
        >
          <Image
            src={logo}
            alt="Match 'n Move"
            priority
            fill
            sizes="(min-width: 1280px) 210px, (min-width: 640px) 190px, 150px"
            className="object-contain object-left"
            style={{ filter: `url(#${logoFilterId})` }}
          />
        </Link>
        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label={t("publicShell.mainNavigation")}
        >
          {navGroups.map((group) => (
            <div key={group.label} className="group relative">
              <button
                type="button"
                className="inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-xl px-3 py-2 text-[0.95rem] font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-ink focus-visible:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal/40 xl:px-3.5"
              >
                {translatePublicShellLabel(t, group.label)}
                <ChevronDown className="h-4 w-4 text-slate-400 transition duration-200 group-hover:rotate-180 group-focus-within:rotate-180" />
              </button>
              <div className="pointer-events-none invisible absolute left-1/2 top-full z-50 w-[21rem] -translate-x-1/2 translate-y-2 rounded-[22px] border border-slate-200 bg-white p-2 opacity-0 shadow-[0_24px_70px_-30px_rgba(15,23,42,0.35)] transition duration-200 group-hover:pointer-events-auto group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <div className="p-2">
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-brand-tealDeep">
                    {translatePublicShellLabel(t, group.label)}
                  </p>
                </div>
                {group.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block rounded-2xl px-4 py-3 transition hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                  >
                    <span className="block text-sm font-bold text-ink">
                      {getNavLinkLabel(link.href, link.label)}
                    </span>
                    <span className="mt-1 block text-xs font-normal leading-5 text-slate-500">
                      {link.copy}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSelector compact className="hidden lg:inline-flex" />
          <Link
            href="/quote"
            className="hidden min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand-orange px-4 py-2.5 text-[0.95rem] font-extrabold leading-none text-ink shadow-[0_12px_24px_-16px_rgba(217,127,0,0.9)] transition hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-200 sm:inline-flex"
          >
            {t("nav.getQuotes")}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={moverAccountHref}
            title={moverAccountLabel}
            className="hidden min-h-[44px] max-w-[12rem] items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-[0.9rem] font-semibold leading-none text-slate-600 transition hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal/40 md:inline-flex lg:hidden xl:inline-flex"
          >
            <UserRound className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{moverAccountLabel}</span>
          </Link>
          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={
              mobileMenuOpen
                ? t("publicShell.closeMenu")
                : t("publicShell.openMenu")
            }
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-white transition hover:bg-ink-700 lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen ? (
          <>
            <motion.button
              type="button"
              aria-label={t("publicShell.closeOverlay")}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/30 backdrop-blur-[2px] lg:hidden"
            />
            <motion.div
              id="mobile-nav"
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 28 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-4 top-[calc(100%+0.75rem)] z-50 max-h-[calc(100svh-6rem)] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto rounded-[28px] border border-slate-200 bg-white p-3 shadow-[0_24px_70px_-32px_rgba(15,23,42,0.35)] lg:hidden"
            >
              <nav className="flex flex-col">
                <LanguageSelector className="mb-3 w-full" />
                <Link
                  href="/quote"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mb-2 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-brand-orange px-4 py-3 text-base font-extrabold text-ink shadow-sm transition hover:brightness-105"
                >
                  {t("nav.getQuotes")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/movers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mb-3 rounded-[22px] border border-slate-200 bg-brand-sky/50 p-4"
                >
                  <span className="flex items-center justify-between gap-3 text-base font-black text-slate-950">
                    {t("publicShell.moversDirectory")}
                    <ArrowRight className="h-4 w-4 text-brand-tealDeep" />
                  </span>
                  <span className="mt-1.5 block text-sm leading-6 text-slate-600">
                    Browse mover profiles, service areas, and public reviews.
                  </span>
                </Link>
                {navGroups.map((group) => (
                  <div
                    key={group.label}
                    className="border-t border-slate-200 px-1 py-3 first:border-t-0"
                  >
                    <p className="px-3 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-slate-400">
                      {translatePublicShellLabel(t, group.label)}
                    </p>
                    <div className="mt-1.5 grid gap-0.5">
                      {group.links
                        .filter((link) => link.href !== "/movers" && link.href !== "/login")
                        .map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
                          >
                            {getNavLinkLabel(link.href, link.label)}
                          </Link>
                        ))}
                    </div>
                  </div>
                ))}
                <Link
                  href={moverAccountHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-2 inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-slate-300 px-4 py-3 text-base font-semibold text-ink transition hover:bg-slate-50"
                >
                  <span className="truncate">{moverAccountLabel}</span>
                </Link>
              </nav>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-ink text-slate-300">
      <div className="marketing-shell py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_3fr] lg:gap-14">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-3" aria-label={t("publicShell.home")}>
              <Image src={logoMark} alt="" width={44} height={44} className="h-11 w-11 rounded-xl bg-white p-1" />
              <span className="text-xl font-extrabold tracking-tight text-white">
                Match <span className="text-brand-orange">&apos;n</span> Move
              </span>
            </Link>
            <p className="mt-4 leading-7 text-slate-400">
              Compare free quotes from New Zealand moving companies with one request. Add an end-of-tenancy
              clean if you need one. No obligation.
            </p>
            <Link href="/quote" className="btn-primary mt-6">
              {t("publicShell.getQuotesNow")}
              <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </Link>
            <div className="mt-6 flex flex-col gap-2 text-sm">
              {contactLinks.map((link) => (
                <a key={link.label} href={link.href} className="inline-flex w-fit items-center gap-2 transition hover:text-white">
                  <Mail aria-hidden="true" className="h-4 w-4 text-slate-500" />
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 xl:grid-cols-5">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-white">
                  {translatePublicShellLabel(t, group.title)}
                </h2>
                <ul className="mt-4 space-y-2.5 text-[0.95rem]">
                  {group.links.map((link) => (
                    <li key={`${group.title}-${link.label}`}>
                      <Link href={link.href} className="inline-block py-0.5 transition hover:text-white">
                        {translatePublicShellLabel(t, link.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>{t("publicShell.copyright")}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/terms" className="transition hover:text-white">
              {t("publicShell.terms")}
            </Link>
            <Link href="/privacy" className="transition hover:text-white">
              {t("publicShell.privacy")}
            </Link>
            <Link href="/contact" className="transition hover:text-white">
              {t("publicShell.contact")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-ink focus:shadow-lift"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main-content" className="bg-white">{children}</main>
      <Footer />
    </>
  );
}
