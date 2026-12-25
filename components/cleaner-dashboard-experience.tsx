"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState, useTransition, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CircleUserRound,
  Home,
  Inbox,
  LifeBuoy,
  LockKeyhole,
  Mail,
  Phone,
  ReceiptText,
  RefreshCw,
  SprayCan,
} from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { CleanerGuide } from "@/components/partner-dashboard/how-it-works";
import {
  ConfirmDialog,
  EmptyState,
  Facts,
  FilterTabs,
  LoadingPanel,
  Notice,
  PageHeader,
  Panel,
  Pill,
  Spinner,
  StatStrip,
  type Tone,
} from "@/components/partner-dashboard/kit";
import { LeadTrends } from "@/components/partner-dashboard/lead-trends";
import { RegionPicker } from "@/components/partner-dashboard/region-picker";
import { ConfirmEmailStep, DetailsStep, SetupGuide } from "@/components/partner-dashboard/setup-guide";
import { PartnerShell, type ShellNavItem } from "@/components/partner-dashboard/shell";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { CLEANING_LEAD_PRICING } from "@/lib/cleaner-lead-pricing";
import { canCleanerAccessLeads, hasCleanerServiceRegions } from "@/lib/cleaner-readiness";
import { CLEANING_SERVICES, formatCleaningChoice } from "@/lib/cleaning-request";
import { formatRegionList, getCleanerSetup } from "@/lib/partner-setup";
import { SITE_EMAILS } from "@/lib/site-emails";
import { cx, joinAddress } from "@/lib/utils";

const sectionIds = ["overview", "leads", "guide", "billing", "account"] as const;
type DashboardSection = (typeof sectionIds)[number];

type CleanerProfile = {
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  emailVerified: boolean;
  nzbn: string;
  yearsOperating: number | null;
  serviceAreas: string[];
  businessDescription: string;
  status: string;
};

type CleaningLead = {
  id: string;
  status: string;
  unlocked: boolean;
  customerAccessSuspended: boolean;
  price: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
  viewedAt: string | null;
  purchasedAt: string | null;
  cleaning: {
    location: string;
    services: string[];
    preferredDate: string | null;
    timeWindow: string;
    propertyEmpty: string;
    moverTiming: string;
    carpetRooms: number | null;
    accessNotes: string | null;
    notes: string | null;
    propertyType: string;
    bedrooms: string;
    generalLocation: string;
    moveDate: string | null;
    dateFlexible: boolean;
  };
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    region: string;
    postcode: string;
  } | null;
};

type InvoiceSummary = {
  id: string;
  periodKey?: string;
  periodStart?: string;
  periodEnd?: string;
  status: string;
  leadCount: number;
  subtotal: number;
  gstAmount: number | null;
  total: number;
  currency?: string;
  invoiceNumber?: string | null;
  hostedInvoiceUrl?: string | null;
  invoicePdfUrl?: string | null;
  documentAvailable?: boolean;
  documentUrl?: string | null;
  issuedAt?: string | null;
  sentAt?: string | null;
  dueAt?: string | null;
  paidAt?: string | null;
  purchases?: Array<{
    id: string;
    cleaningLeadId: string;
    amount: number;
    currency: string;
    status: string;
    purchasedAt: string;
    generalLocation: string;
  }>;
};

type BillingSummary = {
  currentPeriod?: {
    key: string;
    start: string;
    end: string;
    nextPeriodStart: string;
  };
  nextInvoiceAt?: string;
  pricePerLead?: number;
  currency?: string;
  currentInvoice: InvoiceSummary | null;
  invoiceHistory: InvoiceSummary[];
};

type DashboardNotice = { type: "success" | "error"; message: string } | null;

type CleanerProfileForm = {
  companyName: string;
  contactPerson: string;
  phone: string;
  nzbn: string;
  yearsOperating: string;
  serviceAreas: string[];
  businessDescription: string;
};

type LeadGroup = "waiting" | "opened" | "won" | "closed";
type LeadFilter = LeadGroup | "all";
type FormatDate = (value: string | Date, options?: Intl.DateTimeFormatOptions) => string;

function toProfileForm(profile: CleanerProfile): CleanerProfileForm {
  return {
    companyName: profile.companyName,
    contactPerson: profile.contactPerson,
    phone: profile.phone,
    nzbn: profile.nzbn,
    yearsOperating: profile.yearsOperating?.toString() ?? "",
    serviceAreas: profile.serviceAreas,
    businessDescription: profile.businessDescription,
  };
}

function getLeadGroup(lead: CleaningLead): LeadGroup {
  if (lead.status === "WON") return "won";
  if (lead.status === "LOST" || lead.status === "ARCHIVED") return "closed";
  return lead.unlocked ? "opened" : "waiting";
}

function getLeadPill(lead: CleaningLead): { label: string; tone: Tone } {
  if (lead.status === "WON") return { label: "Won", tone: "good" };
  if (lead.status === "LOST") return { label: "Lost", tone: "neutral" };
  if (lead.status === "ARCHIVED") return { label: "Archived", tone: "neutral" };
  if (lead.status === "CONTACTED") return { label: "Contacted", tone: "new" };
  if (lead.unlocked) return { label: "Opened, call now", tone: "warn" };
  return lead.viewedAt ? { label: "Not opened yet", tone: "neutral" } : { label: "New", tone: "new" };
}

const getLeadTitle = (lead: CleaningLead) => lead.cleaning.generalLocation || "Local cleaning job";
const getCleanType = (lead: CleaningLead) => (lead.cleaning.location === "MOVE_IN" ? "Move-in clean, new home" : "Move-out clean, old home");
const getBedrooms = (value: string) => (/^\d+\+?$/.test(value) ? `${value} bedroom${value === "1" ? "" : "s"}` : "");

function getCleanDate(lead: CleaningLead, formatDate: FormatDate) {
  const { preferredDate, moveDate, dateFlexible } = lead.cleaning;
  if (preferredDate) return formatDate(preferredDate, { dateStyle: "medium" });
  if (moveDate) return `Around ${formatDate(moveDate, { dateStyle: "medium" })}${dateFlexible ? ", flexible" : ""}`;
  return "Flexible";
}

function getLeadFacts(lead: CleaningLead, formatDate: FormatDate) {
  return [
    lead.cleaning.location === "MOVE_IN" ? "Move-in clean" : "Move-out clean",
    getBedrooms(lead.cleaning.bedrooms),
    getCleanDate(lead, formatDate),
  ].filter(Boolean);
}

export function CleanerDashboardExperience({
  initialProfile,
  initialSection,
  initialLeadId,
}: {
  initialProfile: CleanerProfile;
  initialSection?: string;
  initialLeadId?: string;
}) {
  const { t, formatCurrency } = useLanguage();
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [profile, setProfile] = useState(initialProfile);
  const [syncedProfile, setSyncedProfile] = useState(initialProfile);
  const [section, setSection] = useState<DashboardSection>(
    sectionIds.includes(initialSection as DashboardSection) ? (initialSection as DashboardSection) : "overview",
  );
  const [leads, setLeads] = useState<CleaningLead[]>([]);
  const [billing, setBilling] = useState<BillingSummary>({ currentInvoice: null, invoiceHistory: [] });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [unlockLead, setUnlockLead] = useState<CleaningLead | null>(null);
  const [busyLeadId, setBusyLeadId] = useState("");
  const [notice, setNotice] = useState<DashboardNotice>(null);
  const [chosenFilter, setLeadFilter] = useState<LeadFilter | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  // A refresh brings new server data in as a new prop. Take it on as it arrives.
  if (initialProfile !== syncedProfile) {
    setSyncedProfile(initialProfile);
    setProfile(initialProfile);
  }

  const canAccessLeads = canCleanerAccessLeads(profile);
  const setup = getCleanerSetup(profile);
  const price = formatCurrency(billing.pricePerLead ?? CLEANING_LEAD_PRICING.fixedPrice);
  const waitingLeads = leads.filter((lead) => getLeadGroup(lead) === "waiting");
  const leadFilter = chosenFilter ?? (waitingLeads.length ? "waiting" : "all");
  const filteredLeads = leadFilter === "all" ? leads : leads.filter((lead) => getLeadGroup(lead) === leadFilter);
  const selectedLead = leads.find((lead) => lead.id === selectedLeadId) ?? filteredLeads[0] ?? null;

  const loadBilling = useCallback(async () => {
    const response = await fetch("/api/cleaner/billing", { cache: "no-store" });
    if (response.status === 401) {
      window.location.replace("/cleaner/login?next=%2Fcleaner%2Fdashboard");
      return null;
    }
    if (!response.ok) return null;
    return (await response.json()) as BillingSummary;
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [leadResponse, billingData] = await Promise.all([
        fetch("/api/cleaner/leads", { cache: "no-store" }),
        loadBilling(),
      ]);
      if (leadResponse.status === 401) {
        window.location.replace("/cleaner/login?next=%2Fcleaner%2Fdashboard");
        return;
      }
      const leadData = (await leadResponse.json().catch(() => null)) as
        | CleaningLead[]
        | { leads?: CleaningLead[]; error?: string }
        | null;
      if (!leadResponse.ok) {
        setLoadError(
          !Array.isArray(leadData) && leadData?.error
            ? leadData.error
            : t("cleanerDashboard.loadError"),
        );
        return;
      }
      setLeads(Array.isArray(leadData) ? leadData : (leadData?.leads ?? []));
      if (billingData) setBilling(billingData);
    } catch {
      setLoadError(t("cleanerAuth.common.serverError"));
    } finally {
      setLoading(false);
    }
  }, [loadBilling, t]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!initialLeadId || !leads.length) return;
    const lead = leads.find((item) => item.id === initialLeadId);
    if (lead) void openLeadDetails(lead);
    // Only consume the deep link once, after the list first arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLeadId, leads.length > 0]);

  function writeUrl(nextSection: DashboardSection, leadId?: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("section", nextSection);
    if (leadId) url.searchParams.set("lead", leadId);
    else url.searchParams.delete("lead");
    window.history.replaceState(window.history.state, "", url);
  }

  function changeSection(nextSection: DashboardSection) {
    setSection(nextSection);
    setDetailOpen(false);
    setNotice(null);
    writeUrl(nextSection);
  }

  function goToTop(nextSection: DashboardSection) {
    changeSection(nextSection);
    window.scrollTo({ top: 0 });
  }

  function replaceLead(nextLead: CleaningLead) {
    setLeads((current) =>
      current.map((lead) => (lead.id === nextLead.id ? nextLead : lead)),
    );
  }

  async function openLeadDetails(lead: CleaningLead) {
    setSelectedLeadId(lead.id);
    const inCurrentList = section === "leads" && filteredLeads.some((item) => item.id === lead.id);
    setLeadFilter(inCurrentList ? leadFilter : getLeadGroup(lead));
    setDetailOpen(true);
    setNotice(null);
    setSection("leads");
    writeUrl("leads", lead.id);
    if (section !== "leads" || window.innerWidth < 1024) window.scrollTo({ top: 0 });
    if (lead.viewedAt || lead.unlocked || !canAccessLeads) return;
    setBusyLeadId(lead.id);
    try {
      const response = await fetch(
        `/api/cleaner/leads/${encodeURIComponent(lead.id)}/view`,
        { method: "POST" },
      );
      const data = (await response.json().catch(() => ({}))) as {
        lead?: CleaningLead;
        newlyViewed?: boolean;
        error?: string;
      };
      if (response.ok && data.lead) {
        replaceLead(data.lead);
        if (data.newlyViewed) {
          trackAnalyticsEvent("cleaner_lead_viewed", {
            dashboard_type: "cleaner",
          });
        }
      }
    } catch {
      // The preview already contains every field safe to show, so a failed view receipt is non-blocking.
    } finally {
      setBusyLeadId("");
    }
  }

  async function confirmUnlock() {
    if (!unlockLead) return;
    const leadId = unlockLead.id;
    setBusyLeadId(leadId);
    try {
      const response = await fetch(
        `/api/cleaner/leads/${encodeURIComponent(leadId)}/unlock`,
        { method: "POST" },
      );
      const data = (await response.json().catch(() => ({}))) as {
        lead?: CleaningLead;
        error?: string;
        message?: string;
        alreadyPurchased?: boolean;
        invoice?: InvoiceSummary;
      };
      if (!response.ok || !data.lead) {
        setNotice({
          type: "error",
          message: data.error || t("cleanerDashboard.openError"),
        });
        setUnlockLead(null);
        return;
      }
      replaceLead(data.lead);
      setSelectedLeadId(data.lead.id);
      setLeadFilter(getLeadGroup(data.lead));
      setUnlockLead(null);
      trackAnalyticsEvent("cleaner_lead_unlocked", {
        dashboard_type: "cleaner",
        amount: data.lead.price,
        currency: data.lead.currency,
      });
      setNotice({
        type: "success",
        message: data.alreadyPurchased
          ? t("cleanerDashboard.alreadyOpenedNotice")
          : t("cleanerDashboard.openedNotice", {
              price: formatCurrency(data.lead.price),
            }),
      });
      const updatedBilling = await loadBilling();
      if (updatedBilling) setBilling(updatedBilling);
    } catch {
      setNotice({
        type: "error",
        message: t("cleanerDashboard.openConnectionError"),
      });
      setUnlockLead(null);
    } finally {
      setBusyLeadId("");
    }
  }

  async function updateLeadStatus(lead: CleaningLead, status: string) {
    setBusyLeadId(lead.id);
    try {
      const response = await fetch(
        `/api/cleaner/leads/${encodeURIComponent(lead.id)}/status`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );
      const data = (await response.json().catch(() => ({}))) as {
        lead?: CleaningLead;
        error?: string;
      };
      if (!response.ok || !data.lead) {
        setNotice({
          type: "error",
          message: data.error || t("cleanerDashboard.statusError"),
        });
        return;
      }
      replaceLead(data.lead);
      setSelectedLeadId(data.lead.id);
      setLeadFilter(getLeadGroup(data.lead));
      trackAnalyticsEvent("cleaner_lead_status_changed", {
        dashboard_type: "cleaner",
        from_status: lead.status,
        to_status: status,
      });
      setNotice({
        type: "success",
        message: t("cleanerDashboard.statusUpdated", {
          status: t(`status.${status}`).toLowerCase(),
        }),
      });
    } catch {
      setNotice({
        type: "error",
        message: t("cleanerDashboard.statusTryAgain"),
      });
    } finally {
      setBusyLeadId("");
    }
  }

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    await fetch("/api/cleaner/logout", { method: "POST" }).catch(() => undefined);
    window.location.replace("/app");
  }

  /** Picks up a confirmed email, a new approval and any new leads. */
  function refresh() {
    startRefresh(() => router.refresh());
    void loadDashboard();
  }

  async function saveProfile(form: CleanerProfileForm) {
    const response = await fetch("/api/cleaner/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string; profile?: Partial<CleanerProfile> };
    if (!response.ok || !data.profile) return data.error || "Your details could not be saved. Try again.";
    setProfile({
      ...profile,
      ...data.profile,
      yearsOperating: data.profile.yearsOperating ?? null,
      nzbn: data.profile.nzbn ?? "",
      businessDescription: data.profile.businessDescription ?? "",
    });
    return null;
  }

  const paused = profile.status === "SUSPENDED" || profile.status === "INACTIVE";
  const checking = refreshing || loading;
  const refreshButton = (
    <button type="button" onClick={refresh} disabled={checking} className="dash-btn dash-btn-quiet">
      {checking ? <Spinner /> : <RefreshCw aria-hidden="true" className="h-4 w-4" />}
      {checking ? "Checking" : "Check for new leads"}
    </button>
  );
  const nav: Array<ShellNavItem<DashboardSection>> = [
    { id: "overview", label: t("dashboard.overview"), icon: Home, primary: true },
    { id: "leads", label: t("dashboard.leads"), icon: Inbox, badge: canAccessLeads ? waitingLeads.length : 0, primary: true },
    { id: "guide", label: "How it works", shortLabel: "Guide", icon: LifeBuoy, primary: true },
    { id: "billing", label: t("dashboard.billing"), icon: ReceiptText, primary: true },
    { id: "account", label: t("dashboard.account"), icon: CircleUserRound },
  ];

  return (
    <PartnerShell
      kind="Cleaners"
      companyName={profile.companyName}
      email={profile.email}
      ready={canAccessLeads}
      nav={nav}
      active={section}
      onNavigate={changeSection}
      onLogout={() => void logout()}
      loggingOut={loggingOut}
    >
      {paused ? (
        <Notice tone="error" title="Your account is paused" className="mb-6">
          You can still see your details and invoices, but you can&apos;t get or open leads. <a className="dash-link" href={`mailto:${SITE_EMAILS.support}`}>Email our team</a> to sort it out.
        </Notice>
      ) : null}
      {loadError ? (
        <Notice tone="error" className="mb-6" action={<button type="button" onClick={() => void loadDashboard()} className="dash-btn dash-btn-quiet">{t("cleanerDashboard.tryAgain")}</button>}>{loadError}</Notice>
      ) : null}

      {section === "overview" ? (
        <OverviewSection
          profile={profile}
          ready={canAccessLeads}
          paused={paused}
          leads={leads}
          waitingLeads={waitingLeads}
          billing={billing}
          loading={loading}
          refreshButton={refreshButton}
          onOpenLead={(lead) => void openLeadDetails(lead)}
          onShowLeads={() => changeSection("leads")}
          onOpenAccount={() => changeSection("account")}
          setupGuide={!canAccessLeads && !paused ? (
            <SetupGuide
              setup={setup}
              vehicle={SprayCan}
              content={{
                email: {
                  done: <>We&apos;ll send lead alerts to <span className="[overflow-wrap:anywhere] font-semibold text-ink">{profile.email}</span>.</>,
                  body: <ConfirmEmailStep email={profile.email} resendUrl="/api/cleaner/resend-verification" onCheckAgain={refresh} checking={checking} />,
                  upcoming: "Confirm the email address we should send leads to.",
                },
                details: {
                  done: `You cover ${formatRegionList(profile.serviceAreas)}.`,
                  body: (
                    <DetailsStep
                      initial={{ contactPerson: profile.contactPerson, phone: profile.phone, serviceAreas: profile.serviceAreas }}
                      copy="Check your contact details, then choose your regions. You can change them any time."
                      regionLegend="Where do you clean?"
                      regionHint="Choose every region your team can work in. We match you by the home being cleaned."
                      onSave={(details) => saveProfile({ ...toProfileForm(profile), ...details })}
                    />
                  ),
                  upcoming: "Check your contact details and choose your regions.",
                },
                approval: {
                  done: "Your account is approved.",
                  body: (
                    <>
                      <p>There is nothing you need to do. Someone on our team looks over every new cleaning company. Once you&apos;re approved, this step gets a tick and leads can start coming in.</p>
                      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                        <button type="button" onClick={refresh} disabled={checking} className="dash-btn dash-btn-quiet">
                          {checking ? <Spinner /> : <RefreshCw aria-hidden="true" className="h-4 w-4" />}
                          Check if I&apos;m approved
                        </button>
                        <a href={`mailto:${SITE_EMAILS.support}`} className="dash-btn dash-btn-quiet"><Mail aria-hidden="true" className="h-4 w-4" />Email our team</a>
                      </div>
                    </>
                  ),
                  upcoming: "Our team looks over your account. You don't need to do anything for this one.",
                },
                leads: { done: "You're ready.", body: "You're almost there.", upcoming: "We'll email you as soon as a customer needs a cleaner in one of your regions." },
              }}
              footer={<button type="button" onClick={() => changeSection("guide")} className="dash-link min-h-[40px] text-[0.95rem]">See how leads work, step by step</button>}
            />
          ) : null}
        />
      ) : null}

      {section === "leads" ? (
        <LeadsSection
          leads={filteredLeads}
          allLeads={leads}
          filter={leadFilter}
          onFilterChange={(filter) => {
            setLeadFilter(filter);
            setSelectedLeadId(null);
            setNotice(null);
          }}
          loading={loading}
          ready={canAccessLeads}
          paused={paused}
          busyLeadId={busyLeadId}
          selectedLead={selectedLead}
          detailOpen={detailOpen}
          notice={notice}
          refreshButton={refreshButton}
          onSelectLead={(lead) => void openLeadDetails(lead)}
          onCloseDetail={() => {
            setDetailOpen(false);
            writeUrl("leads");
          }}
          onUnlock={(lead) => setUnlockLead(lead)}
          onStatus={(lead, status) => void updateLeadStatus(lead, status)}
          onFinishSetup={() => changeSection("overview")}
        />
      ) : null}

      {section === "guide" ? (
        <CleanerGuide
          email={profile.email}
          setupDone={setup.remaining === 0}
          approved={profile.status === "ACTIVE"}
          serviceAreas={profile.serviceAreas}
          price={price}
          onFinishSetup={() => goToTop("overview")}
          onOpenLeads={() => goToTop("leads")}
          onOpenBilling={() => goToTop("billing")}
          onOpenAccount={() => goToTop("account")}
        />
      ) : null}
      {section === "billing" ? <BillingSection billing={billing} loading={loading} /> : null}
      {section === "account" ? <AccountSection profile={profile} onSave={saveProfile} /> : null}

      <ConfirmDialog
        open={Boolean(unlockLead)}
        busy={Boolean(unlockLead && busyLeadId === unlockLead.id)}
        title={`Open this lead for ${formatCurrency(unlockLead?.price ?? CLEANING_LEAD_PRICING.fixedPrice)}?`}
        confirmLabel={`Open for ${formatCurrency(unlockLead?.price ?? CLEANING_LEAD_PRICING.fixedPrice)}`}
        cancelLabel="Not now"
        onCancel={() => setUnlockLead(null)}
        onConfirm={() => void confirmUnlock()}
      >
        You&apos;ll see the customer&apos;s name, phone, email and the address to clean straight away. The price goes on this month&apos;s invoice, and you won&apos;t be charged again for the same lead.
      </ConfirmDialog>
    </PartnerShell>
  );
}

function OverviewSection({ profile, ready, paused, leads, waitingLeads, billing, loading, refreshButton, setupGuide, onOpenLead, onShowLeads, onOpenAccount }: {
  profile: CleanerProfile;
  ready: boolean;
  paused: boolean;
  leads: CleaningLead[];
  waitingLeads: CleaningLead[];
  billing: BillingSummary;
  loading: boolean;
  refreshButton: ReactNode;
  setupGuide: ReactNode;
  onOpenLead: (lead: CleaningLead) => void;
  onShowLeads: () => void;
  onOpenAccount: () => void;
}) {
  const { formatCurrency, formatDate } = useLanguage();
  const firstName = profile.contactPerson.trim().split(" ")[0] || profile.companyName;
  const opened = leads.filter((lead) => lead.unlocked);
  const inProgress = opened.filter((lead) => ["PURCHASED", "CONTACTED"].includes(lead.status)).length;
  const won = leads.filter((lead) => lead.status === "WON").length;
  const copy = setupGuide
    ? profile.emailVerified && hasCleanerServiceRegions(profile.serviceAreas)
      ? "Your account is with our team. You'll start getting leads once it's approved."
      : "Follow the steps below to start getting leads."
    : paused
      ? "Lead access is off for this account."
      : loading
        ? "Checking for new leads."
        : waitingLeads.length
          ? `${waitingLeads.length === 1 ? "1 lead is" : `${waitingLeads.length} leads are`} waiting for you.`
          : "You're all caught up. New leads will show here.";

  return (
    <div className="space-y-6">
      <PageHeader title={`Kia ora, ${firstName}`} copy={copy} action={ready ? refreshButton : undefined} />
      {setupGuide}
      {ready ? (
        <>
          <Panel
            title="Leads waiting for you"
            copy={waitingLeads.length ? "Looking is free. Open a lead to see the customer's name, phone number and address." : undefined}
            action={waitingLeads.length > 3 ? <button type="button" onClick={onShowLeads} className="dash-link min-h-[40px] text-[0.95rem]">See all {waitingLeads.length}</button> : undefined}
          >
            {loading && !leads.length ? (
              <p role="status" className="dash-copy mt-4 flex items-center gap-2"><Spinner />Loading your leads</p>
            ) : waitingLeads.length ? (
              <ul className="mt-4 divide-y divide-[#e6ecf3] border-t border-[#e6ecf3]">
                {waitingLeads.slice(0, 3).map((lead) => (
                  <li key={lead.id} className="flex flex-col gap-3 py-4 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-lg font-extrabold leading-6 tracking-[-0.01em] text-ink">{getLeadTitle(lead)}</p>
                      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[0.95rem] text-slate-600">
                        {getLeadFacts(lead, formatDate).map((fact) => <span key={fact}>{fact}</span>)}
                      </p>
                    </div>
                    <button type="button" onClick={() => onOpenLead(lead)} className="dash-btn dash-btn-primary w-full sm:w-auto">View lead</button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4">
                <EmptyState
                  icon={Inbox}
                  title="No leads waiting right now"
                  copy={<>We&apos;ll email <span className="[overflow-wrap:anywhere]">{profile.email}</span> when a customer needs cleaning in {formatRegionList(profile.serviceAreas)}. Covering more regions brings in more leads.</>}
                  action={<button type="button" onClick={onOpenAccount} className="dash-btn dash-btn-quiet">Change regions</button>}
                />
              </div>
            )}
          </Panel>
          <StatStrip
            label="Your leads at a glance"
            items={[
              { label: "Waiting for you", value: String(waitingLeads.length) },
              { label: "In progress", value: String(inProgress), note: "Opened, not finished" },
              { label: "Jobs won", value: String(won) },
              { label: "This month's invoice", value: formatCurrency(billing.currentInvoice?.total ?? 0), note: `${formatCurrency(billing.pricePerLead ?? CLEANING_LEAD_PRICING.fixedPrice)} for each lead opened` },
            ]}
          />
        </>
      ) : null}
      {ready && leads.length ? <LeadTrends leads={leads} /> : null}
    </div>
  );
}

function LeadsSection({ leads, allLeads, filter, onFilterChange, loading, ready, paused, busyLeadId, selectedLead, detailOpen, notice, refreshButton, onSelectLead, onCloseDetail, onUnlock, onStatus, onFinishSetup }: {
  leads: CleaningLead[];
  allLeads: CleaningLead[];
  filter: LeadFilter;
  onFilterChange: (filter: LeadFilter) => void;
  loading: boolean;
  ready: boolean;
  paused: boolean;
  busyLeadId: string;
  selectedLead: CleaningLead | null;
  detailOpen: boolean;
  notice: DashboardNotice;
  refreshButton: ReactNode;
  onSelectLead: (lead: CleaningLead) => void;
  onCloseDetail: () => void;
  onUnlock: (lead: CleaningLead) => void;
  onStatus: (lead: CleaningLead, status: string) => void;
  onFinishSetup: () => void;
}) {
  const { formatDate } = useLanguage();
  const countOf = (group: LeadGroup) => allLeads.filter((lead) => getLeadGroup(lead) === group).length;
  const emptyCopy: Record<LeadFilter, { title: string; copy: string }> = {
    waiting: { title: "No leads waiting right now", copy: "We'll email you when a new one matches your regions." },
    opened: { title: "No opened leads", copy: "Leads you open stay here until you win or close them." },
    won: { title: "No jobs won yet", copy: "Mark an opened lead as won and it will move here." },
    closed: { title: "Nothing closed", copy: "Leads you mark as lost or archived end up here." },
    all: { title: "No leads yet", copy: "We'll email you when a customer needs a cleaner in one of your regions." },
  };

  return (
    <div>
      <div className={cx(detailOpen && "hidden lg:block")}>
        <PageHeader title="Leads" copy="Looking is free. Open a lead when you want to call the customer." action={ready ? refreshButton : undefined} />
        {!ready && !paused ? (
          <Notice tone="warn" title="You're not getting leads yet" className="mt-6" action={<button type="button" onClick={onFinishSetup} className="dash-btn dash-btn-primary">See what&apos;s left</button>}>
            Your account needs a confirmed email, at least one region and our team&apos;s approval first.
          </Notice>
        ) : null}
        <div className="mt-6">
          <FilterTabs
            label="Show leads"
            value={filter}
            onChange={onFilterChange}
            options={[
              { id: "waiting", label: "Waiting", count: countOf("waiting") },
              { id: "opened", label: "Opened", count: countOf("opened") },
              { id: "won", label: "Won", count: countOf("won") },
              { id: "closed", label: "Closed", count: countOf("closed") },
              { id: "all", label: "All", count: allLeads.length },
            ]}
          />
        </div>
      </div>

      {loading && !allLeads.length ? (
        <div className="mt-4"><LoadingPanel label="Loading your leads" /></div>
      ) : !leads.length && !selectedLead ? (
        <div className="mt-4"><EmptyState icon={Inbox} {...emptyCopy[filter]} /></div>
      ) : (
        <div className={cx("grid items-start gap-5 lg:mt-4 lg:grid-cols-[340px_minmax(0,1fr)]", !detailOpen && "mt-4")}>
          <div className={cx(detailOpen && "hidden lg:block")}>
            {leads.length ? (
              <ul className="dash-panel divide-y divide-[#e6ecf3] overflow-hidden">
                {leads.map((lead) => {
                  const pill = getLeadPill(lead);
                  const selected = selectedLead?.id === lead.id;
                  return (
                    <li key={lead.id}>
                      <button
                        type="button"
                        onClick={() => onSelectLead(lead)}
                        aria-current={selected ? "true" : undefined}
                        className={cx("flex w-full items-center gap-3 px-4 py-4 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky-200", selected ? "lg:bg-[#f1f5fa] lg:shadow-[inset_4px_0_0_#0b2556]" : "hover:bg-brand-mist")}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-extrabold leading-6 text-ink">{getLeadTitle(lead)}</span>
                          <span className="mt-0.5 flex flex-wrap gap-x-3 text-[0.9rem] text-slate-600">
                            {getLeadFacts(lead, formatDate).map((fact) => <span key={fact}>{fact}</span>)}
                          </span>
                          <span className="mt-2 flex"><Pill tone={pill.tone}>{pill.label}</Pill></span>
                        </span>
                        <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-slate-400" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : <EmptyState icon={Inbox} {...emptyCopy[filter]} />}
          </div>
          <div className={cx(!detailOpen && "hidden lg:block")}>
            <button type="button" onClick={onCloseDetail} className="-mt-2 mb-2 inline-flex min-h-[44px] items-center gap-2 text-[0.95rem] font-bold text-brand-blue lg:hidden">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Back to leads
            </button>
            {selectedLead ? (
              <LeadDetail lead={selectedLead} ready={ready} busy={busyLeadId === selectedLead.id} notice={notice} onUnlock={() => onUnlock(selectedLead)} onStatus={(status) => onStatus(selectedLead, status)} />
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

function LeadDetail({ lead, ready, busy, notice, onUnlock, onStatus }: {
  lead: CleaningLead;
  ready: boolean;
  busy: boolean;
  notice: DashboardNotice;
  onUnlock: () => void;
  onStatus: (status: string) => void;
}) {
  const { formatCurrency, formatDate } = useLanguage();
  const { cleaning, customer } = lead;
  const pill = getLeadPill(lead);
  const services = cleaning.services.map((service) => CLEANING_SERVICES[service as keyof typeof CLEANING_SERVICES] ?? service);
  const price = formatCurrency(lead.price);
  const moverTiming: Record<string, string> = { BEFORE: "Before the movers come", AFTER: "After the movers leave" };
  const statusButton = (status: string, label: string, doneLabel: string) => (
    <button type="button" disabled={busy || lead.status === status} onClick={() => onStatus(status)} className={cx("dash-btn", lead.status === status ? "border border-brand-teal bg-[#e2f4f1] text-[#0f5f55] disabled:opacity-100" : "dash-btn-quiet")}>
      {lead.status === status ? <Check aria-hidden="true" className="h-4 w-4" strokeWidth={3} /> : null}
      {lead.status === status ? doneLabel : label}
    </button>
  );

  return (
    <article className="dash-panel overflow-hidden" aria-labelledby="lead-title">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 id="lead-title" className="text-2xl font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-[1.75rem]">{getLeadTitle(lead)}</h2>
          <Pill tone={pill.tone}>{pill.label}</Pill>
        </div>
        <p className="dash-copy mt-1.5">Arrived {formatDate(lead.createdAt, { dateStyle: "medium" })}</p>

        {notice ? <Notice tone={notice.type} className="mt-5">{notice.message}</Notice> : null}

        {customer ? (
          <section aria-label="Customer" className="mt-6 rounded-2xl bg-[#eef9f7] p-4 sm:p-5">
            <p className="dash-label">Customer</p>
            <p className="mt-0.5 text-xl font-extrabold text-ink">{customer.name}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <a href={`tel:${customer.phone.replace(/[^+\d]/g, "")}`} className="dash-btn dash-btn-dark"><Phone aria-hidden="true" className="h-4 w-4" />Call {customer.phone}</a>
              <a href={`mailto:${customer.email}`} className="dash-btn dash-btn-quiet min-w-0"><Mail aria-hidden="true" className="h-4 w-4 shrink-0" /><span className="truncate">{customer.email}</span></a>
            </div>
            <p className="dash-label mt-4">Address to clean</p>
            <p className="mt-0.5 text-base font-semibold leading-6 text-ink">{joinAddress(customer.address, customer.city, customer.region, customer.postcode)}</p>
          </section>
        ) : null}
        {lead.customerAccessSuspended ? (
          <Notice tone="warn" title="Customer details are hidden for now" className="mt-6">You opened this lead before, but the details stay hidden while your account isn&apos;t active. Contact support if you need help.</Notice>
        ) : null}

        <Facts
          className="mt-6"
          items={[
            { label: "Type of clean", value: getCleanType(lead) },
            { label: "Home", value: [getBedrooms(cleaning.bedrooms), cleaning.propertyType === "Not supplied" ? "" : cleaning.propertyType].filter(Boolean).join(", ") || "Not given" },
            { label: "Preferred date", value: getCleanDate(lead, formatDate) },
            { label: "Time of day", value: formatCleaningChoice(cleaning.timeWindow) },
            { label: "Compared with the movers", value: moverTiming[cleaning.moverTiming] ?? "Not sure yet" },
            { label: "Will the home be empty?", value: cleaning.propertyEmpty === "YES" ? "Yes" : cleaning.propertyEmpty === "NO" ? "No" : "Not sure yet" },
            { label: "What they need", value: services.join(", ") || "General cleaning", wide: true },
            ...(cleaning.carpetRooms ? [{ label: "Rooms with carpet", value: String(cleaning.carpetRooms) }] : []),
            ...(cleaning.accessNotes ? [{ label: "Getting in", value: cleaning.accessNotes, wide: true }] : []),
            ...(lead.unlocked ? [{ label: "Notes from the customer", value: cleaning.notes || "None", wide: true }] : []),
            { label: "Lead price", value: lead.unlocked ? `${price}, on your monthly invoice` : price },
          ]}
        />
      </div>

      {!lead.unlocked ? (
        <div className="border-t border-[#e6ecf3] bg-brand-cream/60 p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <LockKeyhole aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#8a4f00]" />
            <p className="dash-copy">
              <strong className="font-bold text-ink">Open this lead to see the customer&apos;s name, phone, email, the address and any notes.</strong>{" "}
              {price} goes on this month&apos;s invoice, once.
            </p>
          </div>
          <button type="button" disabled={busy || !ready} onClick={onUnlock} className="dash-btn dash-btn-primary mt-5 min-h-[52px] w-full text-base">
            {busy ? <Spinner /> : null}
            {ready ? `Open lead for ${price}` : "You can open leads once your account is ready"}
          </button>
        </div>
      ) : customer ? (
        <div className="border-t border-[#e6ecf3] p-5 sm:p-7">
          <h3 className="text-lg font-extrabold text-ink">How did it go?</h3>
          <p className="dash-copy mt-1">Update this after you talk to {customer.name}. You can change it later.</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {statusButton("CONTACTED", "Contacted", "Contacted")}
            {statusButton("WON", "Won the job", "Job won")}
            {statusButton("LOST", "Lost the job", "Lost")}
            {statusButton("ARCHIVED", "Archive", "Archived")}
          </div>
        </div>
      ) : null}
    </article>
  );
}

const invoiceStatus: Record<string, { label: string; tone: Tone }> = {
  UPCOMING: { label: "Coming up", tone: "new" },
  OPEN: { label: "To pay", tone: "warn" },
  SENT: { label: "Sent to you", tone: "warn" },
  PAID: { label: "Paid", tone: "good" },
  OVERDUE: { label: "Overdue", tone: "bad" },
  VOID: { label: "Cancelled", tone: "neutral" },
};

function BillingSection({ billing, loading }: { billing: BillingSummary; loading: boolean }) {
  const { formatCurrency, formatDate } = useLanguage();
  const invoice = billing.currentInvoice;
  const price = formatCurrency(billing.pricePerLead ?? CLEANING_LEAD_PRICING.fixedPrice);
  const header = <PageHeader title="Billing" copy={`You pay ${price} for each lead you open. We add them up and send one invoice after the month ends.`} />;
  if (loading && !billing.currentPeriod) return <div className="space-y-6">{header}<LoadingPanel label="Loading your billing" /></div>;

  return (
    <div className="space-y-6">
      {header}
      <StatStrip
        label="This month"
        items={[
          { label: "This month so far", value: formatCurrency(invoice?.total ?? 0) },
          { label: "Leads opened", value: String(invoice?.leadCount ?? 0), note: `${price} each` },
          { label: "Month ends", value: billing.currentPeriod ? formatDate(billing.currentPeriod.end, { day: "numeric", month: "short", timeZone: "Pacific/Auckland" }) : "–", note: "Then we send the invoice" },
        ]}
      />
      <Panel title="Leads opened this month">
        {invoice?.purchases?.length ? (
          <ul className="mt-4 divide-y divide-[#e6ecf3] border-t border-[#e6ecf3]">
            {invoice.purchases.map((purchase) => (
              <li key={purchase.id} className="flex items-start justify-between gap-4 py-4 last:pb-0">
                <div className="min-w-0">
                  <p className="text-base font-bold leading-6 text-ink">{purchase.generalLocation || "Cleaning lead"}</p>
                  <p className="mt-0.5 text-[0.95rem] text-slate-600">Opened {formatDate(purchase.purchasedAt, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</p>
                </div>
                <p className="shrink-0 text-base font-extrabold tabular-nums text-ink">{formatCurrency(purchase.amount)}</p>
              </li>
            ))}
          </ul>
        ) : <div className="mt-4"><EmptyState icon={ReceiptText} title="Nothing to pay yet" copy="Leads you open this month will be listed here." /></div>}
      </Panel>
      <Panel title="Past invoices">
        {billing.invoiceHistory.length ? (
          <ul className="mt-4 divide-y divide-[#e6ecf3] border-t border-[#e6ecf3]">
            {billing.invoiceHistory.map((item) => {
              const url = item.documentUrl || item.hostedInvoiceUrl || item.invoicePdfUrl;
              const status = invoiceStatus[item.status] ?? { label: item.status, tone: "neutral" as Tone };
              return (
                <li key={item.id} className="flex flex-col gap-3 py-4 last:pb-0 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold leading-6 text-ink">{item.periodStart ? formatDate(item.periodStart, { month: "long", year: "numeric", timeZone: "Pacific/Auckland" }) : item.periodKey}</p>
                    <p className="mt-0.5 text-[0.95rem] text-slate-600">
                      {item.leadCount} lead{item.leadCount === 1 ? "" : "s"}{item.invoiceNumber ? `, invoice ${item.invoiceNumber}` : ""}{item.gstAmount ? `, includes ${formatCurrency(item.gstAmount)} GST` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <Pill tone={status.tone}>{status.label}</Pill>
                    <p className="text-base font-extrabold tabular-nums text-ink">{formatCurrency(item.total)}</p>
                    {url ? <a href={url} target="_blank" rel="noreferrer" className="dash-btn dash-btn-quiet">View</a> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <p className="dash-copy mt-3">Your invoices will be listed here after each month ends.</p>}
      </Panel>
      <p className="dash-copy">Prices are in New Zealand dollars. Questions about a bill? Email <a className="dash-link" href={`mailto:${SITE_EMAILS.support}`}>{SITE_EMAILS.support}</a>.</p>
    </div>
  );
}

function AccountSection({ profile, onSave }: { profile: CleanerProfile; onSave: (form: CleanerProfileForm) => Promise<string | null> }) {
  const [form, setForm] = useState<CleanerProfileForm>(() => toProfileForm(profile));
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState<DashboardNotice>(null);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", password: "", confirmPassword: "" });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordResult, setPasswordResult] = useState<DashboardNotice>(null);
  const live = profile.status === "ACTIVE";
  const set = (changes: Partial<CleanerProfileForm>) => {
    setForm((current) => ({ ...current, ...changes }));
    setSaveResult(null);
  };

  async function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (live && !hasCleanerServiceRegions(form.serviceAreas)) {
      setSaveResult({ type: "error", message: "Keep at least one region chosen so we can send you leads." });
      return;
    }
    setSaving(true);
    try {
      const error = await onSave(form);
      setSaveResult(error ? { type: "error", message: error } : { type: "success", message: "Your details are saved." });
    } catch {
      setSaveResult({ type: "error", message: "Your details could not be saved. Check your connection and try again." });
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChangingPassword(true);
    setPasswordResult(null);
    try {
      const response = await fetch("/api/cleaner/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(passwordForm),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setPasswordResult({ type: "error", message: data.error || "Your password could not be changed." });
        return;
      }
      setPasswordForm({ currentPassword: "", password: "", confirmPassword: "" });
      setPasswordResult({ type: "success", message: "Your password is changed." });
    } catch {
      setPasswordResult({ type: "error", message: "Your password could not be changed. Check your connection and try again." });
    } finally {
      setChangingPassword(false);
    }
  }

  const optional = <span className="font-normal text-slate-500"> (optional)</span>;

  return (
    <div className="space-y-6">
      <PageHeader title="Account" copy="We use your contact details and regions to send you the right leads." />
      <form onSubmit={(event) => void submitProfile(event)} className="space-y-6">
        <Panel title="Where you clean">
          <div className="mt-4">
            <RegionPicker value={form.serviceAreas} onChange={(serviceAreas) => set({ serviceAreas })} legend="Your regions" hint="Choose every region your team can work in. We match you by the home being cleaned." />
          </div>
        </Panel>
        <Panel title="Your company">
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <label className="block text-[0.95rem] font-bold text-ink">Company name<input required className="dash-input mt-2 font-normal" value={form.companyName} onChange={(event) => set({ companyName: event.target.value })} /></label>
            <label className="block text-[0.95rem] font-bold text-ink">Contact name<input required autoComplete="name" className="dash-input mt-2 font-normal" value={form.contactPerson} onChange={(event) => set({ contactPerson: event.target.value })} /></label>
            <label className="block text-[0.95rem] font-bold text-ink">Phone number<input required type="tel" autoComplete="tel" className="dash-input mt-2 font-normal" value={form.phone} onChange={(event) => set({ phone: event.target.value })} /></label>
            <label className="block text-[0.95rem] font-bold text-ink">
              Email for leads and login
              <input disabled className="dash-input mt-2 font-normal" value={profile.email} />
              <span className="mt-1.5 block text-sm font-normal text-slate-500">{profile.emailVerified ? "Confirmed." : "Not confirmed yet."} Contact us if you need to change it.</span>
            </label>
            <label className="block text-[0.95rem] font-bold text-ink">NZBN{optional}<input inputMode="numeric" placeholder="13 digits" className="dash-input mt-2 font-normal" value={form.nzbn} onChange={(event) => set({ nzbn: event.target.value.replace(/\D/g, "").slice(0, 13) })} /></label>
            <label className="block text-[0.95rem] font-bold text-ink">Years in business{optional}<input type="number" min="0" max="200" className="dash-input mt-2 font-normal" value={form.yearsOperating} onChange={(event) => set({ yearsOperating: event.target.value })} /></label>
          </div>
          <label className="mt-5 block text-[0.95rem] font-bold text-ink">
            About your business{optional}
            <textarea rows={4} maxLength={1000} className="dash-input mt-2 resize-y font-normal leading-7" placeholder="Your team, your services and what customers can expect." value={form.businessDescription} onChange={(event) => set({ businessDescription: event.target.value })} />
            <span className="mt-1.5 block text-sm font-normal text-slate-500">{form.businessDescription.length} of 1000 used</span>
          </label>
        </Panel>
        <div>
          {saveResult ? <Notice tone={saveResult.type} className="mb-4">{saveResult.message}</Notice> : null}
          <button type="submit" disabled={saving} className="dash-btn dash-btn-primary w-full sm:w-auto">{saving ? <Spinner /> : null}{saving ? "Saving" : "Save changes"}</button>
        </div>
      </form>

      <Panel title="Change your password" copy="Use at least 8 characters, with a capital letter, a small letter and a number.">
        <form onSubmit={(event) => void changePassword(event)} className="mt-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block text-[0.95rem] font-bold text-ink">Current password<input required type="password" autoComplete="current-password" className="dash-input mt-2 font-normal" value={passwordForm.currentPassword} onChange={(event) => setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))} /></label>
            <label className="block text-[0.95rem] font-bold text-ink">New password<input required type="password" autoComplete="new-password" className="dash-input mt-2 font-normal" value={passwordForm.password} onChange={(event) => setPasswordForm((current) => ({ ...current, password: event.target.value }))} /></label>
            <label className="block text-[0.95rem] font-bold text-ink">New password again<input required type="password" autoComplete="new-password" className="dash-input mt-2 font-normal" value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm((current) => ({ ...current, confirmPassword: event.target.value }))} /></label>
          </div>
          {passwordResult ? <Notice tone={passwordResult.type} className="mt-4">{passwordResult.message}</Notice> : null}
          <button type="submit" disabled={changingPassword} className="dash-btn dash-btn-dark mt-5">{changingPassword ? <Spinner /> : null}{changingPassword ? "Saving" : "Change password"}</button>
        </form>
      </Panel>

      <Panel title="Need a hand?" copy={<>Questions about your account, a bill or getting approved? Email <a className="dash-link" href={`mailto:${SITE_EMAILS.support}`}>{SITE_EMAILS.support}</a> or use our <Link href="/contact" className="dash-link">contact page</Link>.</>} />
    </div>
  );
}
