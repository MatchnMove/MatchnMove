"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, useTransition, type ReactNode } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  BellRing,
  BriefcaseBusiness,
  ChevronRight,
  Clock3,
  Home,
  Inbox,
  LifeBuoy,
  LockKeyhole,
  Mail,
  Phone,
  ReceiptText,
  RefreshCw,
  Star,
  Truck,
} from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { MoverAppInstallCard } from "@/components/mover-app-install-card";
import { MoverBillingPanel } from "@/components/mover-billing-panel";
import { MoverProfileSettings, type MoverProfileState, type ProfileFocusSection } from "@/components/mover-profile-settings";
import { MoverRatingsPanel } from "@/components/mover-ratings-panel";
import { MoverSecurityPanel } from "@/components/mover-security-panel";
import { MoverGuide } from "@/components/partner-dashboard/how-it-works";
import {
  ConfirmDialog,
  EmptyState,
  Facts,
  FilterTabs,
  Notice,
  PageHeader,
  Panel,
  Pill,
  Spinner,
  StatStrip,
  type Tone,
} from "@/components/partner-dashboard/kit";
import { LeadTrends } from "@/components/partner-dashboard/lead-trends";
import { ConfirmEmailStep, DetailsStep, SetupGuide, type SetupDetails } from "@/components/partner-dashboard/setup-guide";
import { PartnerShell, type ShellNavItem } from "@/components/partner-dashboard/shell";
import { disconnectMoverPushDevice } from "@/lib/mover-app-client";
import { formatRegionList, getMoverSetup } from "@/lib/partner-setup";
import { cx, joinAddress } from "@/lib/utils";

type DashboardMover = {
  accountId: string;
  companyName: string;
  businessDescription: string;
  operatingRegion?: string;
  movingServices?: string[];
  status: string;
  email: string;
  emailVerified: boolean;
  canAccessLeads: boolean;
  contactPerson: string;
  phone: string;
  phoneVerifiedAt?: string | null;
  phoneVerificationRequired: boolean;
  authorizedRepresentativeName: string;
  authorizedRepresentativeRole: string;
  authorityDeclaredAt?: string | null;
  nzbn: string;
  nzbnVerificationStatus?: string | null;
  nzbnRegisteredName?: string | null;
  nzbnEntityStatus?: string | null;
  nzbnVerifiedAt?: string | null;
  nzbnVerificationError?: string | null;
  yearsOperating: number | null;
  serviceAreas: string[];
  documentsCount: number;
  documents: MoverProfileState["documents"];
  logoUrl: string | null;
  baseLeadPrice: number;
  launchTrial: {
    enabled: boolean;
  };
  profileCompletion: number;
  readiness: MoverProfileState["readiness"];
  stats: {
    activeLeads: number;
    purchasedLeads: number;
    wonLeads: number;
    totalLeadValue: number;
    unlockedValue: number;
    averageLeadPrice: number;
  };
  ratings: {
    summary: {
      averageRating: number;
      totalReviewCount: number;
      fiveStarCount: number;
      fourStarCount: number;
      threeStarCount: number;
      twoStarCount: number;
      oneStarCount: number;
      communicationAverage: number;
      punctualityAverage: number;
      careOfBelongingsAverage: number;
      professionalismAverage: number;
      valueForMoneyAverage: number;
      recommendationRate: number;
      leaderboardEligible: boolean;
    } | null;
    pendingCount: number;
    recentReviews: Array<{
      id: string;
      overallRating: number;
      writtenReview: string | null;
      recommendMover: boolean | null;
      communicationRating: number | null;
      punctualityRating: number | null;
      careOfBelongingsRating: number | null;
      professionalismRating: number | null;
      valueForMoneyRating: number | null;
      moderationStatus: "PENDING" | "APPROVED" | "REJECTED";
      isPublic: boolean;
      submittedAt: string;
      customerName: string;
      routeLabel: string;
    }>;
    competition: {
      isRanked: boolean;
      rank: number | null;
      rankedMoverCount: number;
      reviewsNeededToRank: number;
      value: string;
      detail: string;
    };
    leaderboard: Array<{
      id: string;
      companyName: string;
      averageRating: number;
      totalReviewCount: number;
      leaderboardEligible: boolean;
      rank: number | null;
      isCurrentMover: boolean;
    }>;
  };
  leads: Array<{
    id: string;
    status: string;
    price: number;
    createdAt: string;
    purchasedAt: string | null;
    expiresAt: string | null;
    reminderSentAt: string | null;
    expiredAt: string | null;
    redistributedAt: string | null;
    redistributionRound: number;
    paymentStatus: string;
    paymentReference: string | null;
    lastAction: string | null;
    routeMatch: boolean;
    quoteRequest: {
      id: string;
      name: string | null;
      email: string | null;
      phone: string | null;
      movingWhat: string | null;
      bedrooms: string;
      fromAddress: string | null;
      fromCity: string;
      fromRegion: string;
      fromPostcode: string | null;
      toAddress: string | null;
      toCity: string;
      toRegion: string;
      toPostcode: string | null;
      fromPropertyType: string;
      toPropertyType: string;
      moveDateLabel: string;
      dateFlexible: boolean;
    };
  }>;
};

type MoverLead = DashboardMover["leads"][number];

const tabIds = ["overview", "leads", "guide", "profile", "ratings", "payments", "security"] as const;
type DashboardTab = (typeof tabIds)[number];
type DashboardDestination = ProfileFocusSection | "payments" | "security";

const money = new Intl.NumberFormat("en-NZ", { style: "currency", currency: "NZD", maximumFractionDigits: 0 });
const formatPrice = (cents: number) => money.format(cents / 100);

const waitingStatuses = ["NEW", "NOTIFIED", "VIEWED"];
const unlockedStatuses = ["PURCHASED", "CONTACTED", "WON"];
const isUnlockedStatus = (status: string) => unlockedStatuses.includes(status);

type LeadGroup = "waiting" | "opened" | "won" | "closed";
type LaneFilter = LeadGroup | "all";

function isPastExpiry(lead: MoverLead, nowMs: number) {
  return lead.status === "EXPIRED" || Boolean(lead.expiredAt) || Boolean(lead.expiresAt && new Date(lead.expiresAt).getTime() <= nowMs);
}

function getLeadGroup(lead: MoverLead, nowMs: number): LeadGroup {
  if (lead.status === "WON") return "won";
  if (isUnlockedStatus(lead.status)) return "opened";
  if (waitingStatuses.includes(lead.status) && !isPastExpiry(lead, nowMs)) return "waiting";
  return "closed";
}

function getLeadPill(lead: MoverLead, nowMs: number): { label: string; tone: Tone } {
  if (lead.status === "WON") return { label: "Won", tone: "good" };
  if (lead.status === "CONTACTED") return { label: "Contacted", tone: "new" };
  if (lead.status === "PURCHASED") return { label: "Opened, call now", tone: "warn" };
  if (lead.status === "LOST") return { label: "Lost", tone: "neutral" };
  if (lead.status === "ARCHIVED") return { label: "Archived", tone: "neutral" };
  if (isPastExpiry(lead, nowMs)) return { label: "Expired", tone: "neutral" };
  return { label: "Waiting for you", tone: "new" };
}

function getTimeLeft(lead: MoverLead, nowMs: number) {
  if (getLeadGroup(lead, nowMs) !== "waiting" || !lead.expiresAt) return null;
  const hours = (new Date(lead.expiresAt).getTime() - nowMs) / 3_600_000;
  if (hours < 1) return { label: "Less than 1 hour left", urgent: true };
  const rounded = Math.floor(hours);
  return { label: `${rounded} hour${rounded === 1 ? "" : "s"} left`, urgent: rounded <= 24 };
}

function getHomeSize(bedrooms: string) {
  return /^\d+\+?$/.test(bedrooms) ? `${bedrooms} bedroom${bedrooms === "1" ? "" : "s"}` : bedrooms;
}

function getRoute(lead: MoverLead) {
  return `${lead.quoteRequest.fromCity} to ${lead.quoteRequest.toCity}`;
}

function getLeadStats(profile: DashboardMover) {
  const unlocked = profile.leads.filter((lead) => isUnlockedStatus(lead.status));
  const totalLeadValue = profile.leads.reduce((sum, lead) => sum + lead.price, 0);
  return {
    activeLeads: profile.leads.filter((lead) => waitingStatuses.includes(lead.status)).length,
    purchasedLeads: unlocked.length,
    wonLeads: profile.leads.filter((lead) => lead.status === "WON").length,
    totalLeadValue,
    unlockedValue: unlocked.reduce((sum, lead) => sum + lead.price, 0),
    averageLeadPrice: profile.leads.length ? Math.round(totalLeadValue / profile.leads.length) : profile.baseLeadPrice,
  };
}

const wideQuery = "(min-width: 1024px)";
function subscribeToWidth(onChange: () => void) {
  const media = window.matchMedia(wideQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function MoverDashboardExperience({
  mover,
  initialTab,
  initialLeadId,
  billingState,
}: {
  mover: DashboardMover;
  initialTab?: string;
  initialLeadId?: string;
  billingState?: string;
}) {
  const { t } = useLanguage();
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [profile, setProfile] = useState(mover);
  const [syncedMover, setSyncedMover] = useState(mover);
  const [activeTab, setActiveTab] = useState<DashboardTab>(
    tabIds.includes(initialTab as DashboardTab) ? (initialTab as DashboardTab) : "overview",
  );
  const [profileFocusSection, setProfileFocusSection] = useState<ProfileFocusSection | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const linkedLead = mover.leads.find((lead) => lead.id === initialLeadId);
  const [laneFilter, setLaneFilter] = useState<LaneFilter>(() =>
    linkedLead ? getLeadGroup(linkedLead, nowMs) : mover.leads.some((lead) => getLeadGroup(lead, nowMs) === "waiting") ? "waiting" : "all",
  );
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(linkedLead?.id ?? null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(Boolean(linkedLead));
  const [leadActionMessage, setLeadActionMessage] = useState<string | null>(null);
  const [leadActionError, setLeadActionError] = useState<string | null>(null);
  const [busyLeadId, setBusyLeadId] = useState<string | null>(null);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const attemptedLeadViews = useRef(new Set<string>());
  const isWide = useSyncExternalStore(subscribeToWidth, () => window.matchMedia(wideQuery).matches, () => false);

  // A refresh brings new server data in as a new prop. Take it on as it arrives.
  if (mover !== syncedMover) {
    setSyncedMover(mover);
    setProfile(mover);
  }

  const visibleLeads = profile.status === "ACTIVE" ? profile.leads : [];
  const waitingLeads = visibleLeads
    .filter((lead) => getLeadGroup(lead, nowMs) === "waiting")
    .sort((left, right) => new Date(left.expiresAt ?? "2999-01-01").getTime() - new Date(right.expiresAt ?? "2999-01-01").getTime());
  const filteredLeads = laneFilter === "all"
    ? visibleLeads
    : laneFilter === "waiting"
      ? waitingLeads
      : visibleLeads.filter((lead) => getLeadGroup(lead, nowMs) === laneFilter);
  const selectedLead = visibleLeads.find((lead) => lead.id === selectedLeadId) ?? filteredLeads[0] ?? null;
  const selectedLeadIdForView = selectedLead?.id ?? null;
  const selectedLeadStatusForView = selectedLead?.status ?? null;
  const detailVisible = isWide || mobileDetailOpen;
  const setup = getMoverSetup(profile);

  useEffect(() => {
    let cancelled = false;
    let checking = false;

    async function verifyCurrentAccount() {
      if (checking) return;
      checking = true;

      try {
        const response = await fetch("/api/mover/session", {
          cache: "no-store",
          credentials: "same-origin",
        });
        const session = (await response.json().catch(() => null)) as {
          authenticated?: boolean;
          accountId?: string;
        } | null;

        if (cancelled) return;

        if (!session?.authenticated) {
          const next = encodeURIComponent(
            window.location.pathname + window.location.search,
          );
          window.location.replace(`/app?next=${next}`);
          return;
        }

        if (session.accountId !== mover.accountId) {
          window.location.reload();
        }
      } catch {
        // Protected API requests still validate the session during a temporary network failure.
      } finally {
        checking = false;
      }
    }

    const verifyVisibleAccount = () => {
      if (document.visibilityState === "visible") {
        void verifyCurrentAccount();
      }
    };

    void verifyCurrentAccount();
    window.addEventListener("pageshow", verifyCurrentAccount);
    window.addEventListener("focus", verifyCurrentAccount);
    document.addEventListener("visibilitychange", verifyVisibleAccount);

    return () => {
      cancelled = true;
      window.removeEventListener("pageshow", verifyCurrentAccount);
      window.removeEventListener("focus", verifyCurrentAccount);
      document.removeEventListener("visibilitychange", verifyVisibleAccount);
    };
  }, [mover.accountId]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const attemptedViews = attemptedLeadViews.current;
    if (
      activeTab !== "leads" ||
      !detailVisible ||
      !selectedLeadIdForView ||
      !["NEW", "NOTIFIED"].includes(selectedLeadStatusForView ?? "") ||
      attemptedViews.has(selectedLeadIdForView)
    ) {
      return;
    }

    const leadId = selectedLeadIdForView;
    let cancelled = false;
    attemptedViews.add(leadId);

    async function recordLeadView() {
      try {
        const response = await fetch(`/api/mover/leads/${leadId}/view`, {
          method: "POST",
          credentials: "same-origin",
        });
        const data = (await response.json().catch(() => null)) as {
          status?: string;
        } | null;
        if (!response.ok || cancelled) {
          if (!cancelled) attemptedViews.delete(leadId);
          return;
        }

        if (data?.status === "VIEWED") {
          setProfile((current) => ({
            ...current,
            leads: current.leads.map((lead) =>
              lead.id === leadId
                ? {
                    ...lead,
                    status: "VIEWED",
                    lastAction: "lead_viewed_in_dashboard",
                  }
                : lead,
            ),
          }));
        }
      } catch {
        if (!cancelled) attemptedViews.delete(leadId);
      }
    }

    void recordLeadView();
    return () => {
      cancelled = true;
      attemptedViews.delete(leadId);
    };
  }, [activeTab, detailVisible, selectedLeadIdForView, selectedLeadStatusForView]);

  function writeUrl(tab: DashboardTab, leadId?: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    url.searchParams.delete("billing");
    if (leadId) url.searchParams.set("lead", leadId);
    else url.searchParams.delete("lead");
    url.hash = "";
    window.history.replaceState(window.history.state, "", url);
  }

  function openTab(tab: DashboardTab) {
    setActiveTab(tab);
    setMobileDetailOpen(false);
    setLeadActionError(null);
    setLeadActionMessage(null);
    if (tab !== "profile") setProfileFocusSection(null);
    writeUrl(tab);
  }

  function openDashboardDestination(destination: DashboardDestination) {
    if (destination === "payments" || destination === "security") {
      openTab(destination);
      window.scrollTo({ top: 0 });
      return;
    }
    openTab("profile");
    setProfileFocusSection(destination);
  }

  function selectLead(leadId: string) {
    const lead = visibleLeads.find((item) => item.id === leadId);
    setSelectedLeadId(leadId);
    setMobileDetailOpen(true);
    setLeadActionError(null);
    setLeadActionMessage(null);
    if (activeTab !== "leads") {
      setActiveTab("leads");
      if (lead) setLaneFilter(getLeadGroup(lead, nowMs));
    }
    writeUrl("leads", leadId);
    if (!isWide || activeTab !== "leads") window.scrollTo({ top: 0 });
  }

  function changeFilter(filter: LaneFilter) {
    setLaneFilter(filter);
    setSelectedLeadId(null);
    setLeadActionError(null);
    setLeadActionMessage(null);
    writeUrl("leads");
  }

  function refresh() {
    startRefresh(() => router.refresh());
  }

  async function logout() {
    if (logoutLoading) return;
    setLogoutLoading(true);
    try {
      await disconnectMoverPushDevice().catch(() => undefined);
      await fetch("/api/mover/logout", { method: "POST" });
      window.location.replace("/app");
    } catch {
      setLogoutLoading(false);
    }
  }

  function applyProfile(nextProfile: Partial<MoverProfileState>) {
    setProfile((current) => {
      const merged = { ...current, ...nextProfile };
      return { ...merged, documentsCount: merged.documents.length, profileCompletion: merged.readiness.completion };
    });
  }

  async function saveSetupDetails(details: SetupDetails) {
    // The profile API replaces every field, so send back what is already saved.
    const response = await fetch("/api/mover/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessDescription: profile.businessDescription,
        operatingRegion: profile.operatingRegion ?? "",
        movingServices: profile.movingServices ?? [],
        nzbn: profile.nzbn,
        authorizedRepresentativeName: profile.authorizedRepresentativeName,
        authorizedRepresentativeRole: profile.authorizedRepresentativeRole,
        authorityConfirmed: Boolean(profile.authorityDeclaredAt),
        yearsOperating: profile.yearsOperating === null ? "" : String(profile.yearsOperating),
        ...details,
      }),
    });
    const data = (await response.json().catch(() => null)) as (Partial<MoverProfileState> & { error?: string }) | null;
    if (!response.ok || !data) return data?.error ?? "Your details could not be saved. Try again.";
    applyProfile(data);
    return null;
  }

  async function unlockLead(leadId: string) {
    setBusyLeadId(leadId);
    setLeadActionError(null);
    setLeadActionMessage(null);

    try {
      const response = await fetch(`/api/mover/leads/${leadId}/unlock`, {
        method: "POST",
      });

      const data = (await response.json().catch(() => null)) as {
        error?: string;
        unlockedAt?: string;
        paymentStatus?: string;
        launchTrial?: DashboardMover["launchTrial"];
        quoteRequest?: DashboardMover["leads"][number]["quoteRequest"];
      } | null;

      if (!response.ok) {
        setLeadActionError(data?.error ?? t("moverDashboard.couldNotOpen"));
        router.refresh();
        return false;
      }

      setLaneFilter("opened");
      setProfile((current) => {
        const nextProfile = {
          ...current,
          launchTrial: data?.launchTrial ?? current.launchTrial,
          leads: current.leads.map((lead) =>
            lead.id === leadId
              ? {
                  ...lead,
                  status: "PURCHASED",
                  purchasedAt: data?.unlockedAt ?? new Date().toISOString(),
                  paymentStatus: data?.paymentStatus ?? "PENDING",
                  lastAction:
                    data?.paymentStatus === "WAIVED"
                      ? "lead_unlocked_launch_trial"
                      : "lead_unlocked_for_invoice",
                  quoteRequest: data?.quoteRequest ?? lead.quoteRequest,
                }
              : lead,
          ),
        };

        return {
          ...nextProfile,
          stats: getLeadStats(nextProfile),
        };
      });

      setLeadActionMessage(
        data?.paymentStatus === "WAIVED"
          ? t("moverDashboard.launchTrialOpened")
          : t("moverDashboard.invoiceQueued"),
      );
      return true;
    } catch {
      setLeadActionError(t("moverDashboard.couldNotOpen"));
      return false;
    } finally {
      setBusyLeadId(null);
    }
  }

  async function updateLeadStatus(
    leadId: string,
    status: "CONTACTED" | "WON" | "LOST" | "ARCHIVED",
  ) {
    setBusyLeadId(leadId);
    setLeadActionError(null);
    setLeadActionMessage(null);

    try {
      const response = await fetch(`/api/mover/leads/${leadId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = (await response.json().catch(() => null)) as {
        error?: string;
        reviewInviteSent?: boolean;
        reviewInviteSkippedReason?: string | null;
      } | null;

      if (!response.ok) {
        setLeadActionError(typeof data?.error === "string" ? data.error : t("moverDashboard.couldNotUpdate"));
        return;
      }

      // Stay on this lead in the group it has just moved to.
      setLaneFilter(status === "WON" ? "won" : status === "CONTACTED" ? "opened" : "closed");

      setProfile((current) => {
        const nextProfile = {
          ...current,
          leads: current.leads.map((lead) =>
            lead.id === leadId
              ? {
                  ...lead,
                  status,
                  lastAction: "lead_status_updated",
                }
              : lead,
          ),
        };

        return {
          ...nextProfile,
          stats: getLeadStats(nextProfile),
        };
      });

      if (status === "WON") {
        setLeadActionMessage(
          data?.reviewInviteSent
            ? t("moverDashboard.jobWonReviewSent")
            : (data?.reviewInviteSkippedReason ?? t("moverDashboard.jobWon")),
        );
      } else {
        setLeadActionMessage(
          t("moverDashboard.leadUpdated", { status: t(`status.${status}`) }),
        );
      }
    } catch {
      setLeadActionError(t("moverDashboard.couldNotUpdate"));
    } finally {
      setBusyLeadId(null);
    }
  }


  const nav: Array<ShellNavItem<DashboardTab>> = [
    { id: "overview", label: t("dashboard.overview"), icon: Home, primary: true },
    { id: "leads", label: t("dashboard.leads"), icon: Inbox, badge: waitingLeads.length, primary: true },
    { id: "guide", label: "How it works", shortLabel: "Guide", icon: LifeBuoy, primary: true },
    { id: "profile", label: t("dashboard.profile"), shortLabel: t("moverDashboard.profile"), icon: BriefcaseBusiness, primary: true },
    { id: "ratings", label: t("dashboard.ratings"), icon: Star },
    { id: "payments", label: t("dashboard.billing"), icon: ReceiptText },
    { id: "security", label: t("dashboard.security"), icon: BellRing },
  ];

  const refreshButton = (
    <button type="button" onClick={refresh} disabled={refreshing} className="dash-btn dash-btn-quiet">
      {refreshing ? <Spinner /> : <RefreshCw aria-hidden="true" className="h-4 w-4" />}
      {refreshing ? "Checking" : "Check for new leads"}
    </button>
  );

  return (
    <PartnerShell
      kind="Movers"
      companyName={profile.companyName}
      email={profile.email}
      ready={profile.canAccessLeads}
      nav={nav}
      active={activeTab}
      onNavigate={openTab}
      onLogout={() => void logout()}
      loggingOut={logoutLoading}
    >
      {profile.status === "TEST" ? (
        <Notice tone="info" title={t("moverDashboard.testAccountTitle")} className="mb-6">{t("moverDashboard.testAccountCopy")}</Notice>
      ) : profile.status !== "ACTIVE" ? (
        <Notice tone="error" title={t("moverDashboard.accountSuspendedTitle")} className="mb-6">{t("moverDashboard.accountSuspendedCopy")}</Notice>
      ) : null}

      {activeTab === "overview" ? (
        <HomePanel
          mover={profile}
          waitingLeads={waitingLeads}
          nowMs={nowMs}
          refreshButton={refreshButton}
          onOpenLead={selectLead}
          onOpenTab={openTab}
          onOpenDestination={openDashboardDestination}
          setupGuide={
            profile.status === "ACTIVE" && !setup.ready ? (
              <SetupGuide
                setup={setup}
                vehicle={Truck}
                content={{
                  email: {
                    done: <>We&apos;ll send lead alerts to <span className="[overflow-wrap:anywhere] font-semibold text-ink">{profile.email}</span>.</>,
                    body: <ConfirmEmailStep email={profile.email} resendUrl="/api/mover/resend-verification" onCheckAgain={refresh} checking={refreshing} />,
                    upcoming: "Confirm the email address we should send leads to.",
                  },
                  details: {
                    done: `You cover ${formatRegionList(profile.serviceAreas)}.`,
                    body: (
                      <DetailsStep
                        initial={{ contactPerson: profile.contactPerson, phone: profile.phone, serviceAreas: profile.serviceAreas }}
                        copy="We use this to match you with customers. You can change it any time."
                        regionLegend="Where do you work?"
                        regionHint="Choose every region you pick up from or deliver to."
                        onSave={saveSetupDetails}
                      />
                    ),
                    upcoming: "Add a contact name, phone number and the regions you cover.",
                  },
                  approval: { done: null, body: null, upcoming: "" },
                  leads: {
                    done: "You're ready.",
                    body: <>Everything is filled in, but this account can&apos;t receive leads yet. <a className="dash-link" href="mailto:support@matchnmove.co.nz">Email our team</a> and we&apos;ll sort it out.</>,
                    upcoming: "We'll email you as soon as a customer needs a mover in one of your regions.",
                  },
                }}
                footer={
                  <button type="button" onClick={() => openTab("guide")} className="dash-link min-h-[40px] text-[0.95rem]">See how leads work, step by step</button>
                }
              />
            ) : null
          }
        />
      ) : null}

      {activeTab === "leads" ? (
        <LeadsPanel
          leads={filteredLeads}
          allLeads={visibleLeads}
          filter={laneFilter}
          onFilterChange={changeFilter}
          selectedLead={selectedLead}
          onSelectLead={selectLead}
          detailOpen={mobileDetailOpen}
          onCloseDetail={() => {
            setMobileDetailOpen(false);
            writeUrl("leads");
          }}
          onUnlockLead={unlockLead}
          onUpdateLeadStatus={updateLeadStatus}
          busyLeadId={busyLeadId}
          actionMessage={leadActionMessage}
          actionError={leadActionError}
          nowMs={nowMs}
          mover={profile}
          refreshButton={refreshButton}
          onFinishSetup={() => openTab("overview")}
        />
      ) : null}

      {activeTab === "guide" ? (
        <MoverGuide
          email={profile.email}
          setupDone={setup.remaining === 0}
          serviceAreas={profile.serviceAreas}
          isFree={profile.launchTrial.enabled}
          basePrice={formatPrice(profile.baseLeadPrice)}
          onFinishSetup={() => { openTab("overview"); window.scrollTo({ top: 0 }); }}
          onOpenAlerts={() => openDashboardDestination("security")}
          onOpenLeads={() => { openTab("leads"); window.scrollTo({ top: 0 }); }}
          onOpenBilling={() => openDashboardDestination("payments")}
          onOpenProfile={() => openDashboardDestination("regions")}
        />
      ) : null}

      {activeTab === "profile" ? (
        <MoverProfileSettings
          profile={profile}
          focusSection={profileFocusSection}
          onFocusHandled={() => setProfileFocusSection(null)}
          onOpenSecurity={() => openDashboardDestination("security")}
          onProfileChange={applyProfile}
        />
      ) : null}
      {activeTab === "ratings" ? <MoverRatingsPanel ratings={profile.ratings} /> : null}
      {activeTab === "payments" ? <MoverBillingPanel billingState={billingState} /> : null}
      {activeTab === "security" ? (
        <MoverSecurityPanel
          mover={profile}
          alerts={<MoverAppInstallCard accountId={profile.accountId} isTestAccount={profile.status === "TEST"} />}
        />
      ) : null}
    </PartnerShell>
  );
}

function HomePanel({ mover, waitingLeads, nowMs, refreshButton, setupGuide, onOpenLead, onOpenTab, onOpenDestination }: {
  mover: DashboardMover;
  waitingLeads: MoverLead[];
  nowMs: number;
  refreshButton: ReactNode;
  setupGuide: ReactNode;
  onOpenLead: (leadId: string) => void;
  onOpenTab: (tab: DashboardTab) => void;
  onOpenDestination: (destination: DashboardDestination) => void;
}) {
  const firstName = mover.contactPerson.trim().split(" ")[0] || mover.companyName;
  const nextUp = waitingLeads[0];
  const nextTime = nextUp ? getTimeLeft(nextUp, nowMs) : null;
  const inProgress = mover.leads.filter((lead) => ["PURCHASED", "CONTACTED"].includes(lead.status)).length;
  const checksDone = mover.readiness.checks.filter((check) => check.complete).length;
  const regions = formatRegionList(mover.serviceAreas);

  const copy = setupGuide
    ? "Finish the steps below and we'll start sending you leads."
    : mover.status !== "ACTIVE"
      ? "Lead access is off for this account."
      : waitingLeads.length
        ? `${waitingLeads.length === 1 ? "1 lead is" : `${waitingLeads.length} leads are`} waiting for you.${nextTime ? ` The first one has ${nextTime.label.toLowerCase().replace(" left", "")} left.` : ""}`
        : "You're all caught up. New leads will show here.";

  return (
    <div className="space-y-6">
      <PageHeader title={`Kia ora, ${firstName}`} copy={copy} action={setupGuide || mover.status !== "ACTIVE" ? undefined : refreshButton} />

      {setupGuide}

      {!setupGuide && mover.canAccessLeads ? (
        <>
          <Panel
            title="Leads waiting for you"
            copy={waitingLeads.length ? "Open a lead to see the customer's name, phone number and addresses." : undefined}
            action={waitingLeads.length > 3 ? <button type="button" onClick={() => onOpenTab("leads")} className="dash-link min-h-[40px] text-[0.95rem]">See all {waitingLeads.length}</button> : undefined}
          >
            {waitingLeads.length ? (
              <ul className="mt-4 divide-y divide-[#e6ecf3] border-t border-[#e6ecf3]">
                {waitingLeads.slice(0, 3).map((lead) => {
                  const time = getTimeLeft(lead, nowMs);
                  return (
                    <li key={lead.id} className="flex flex-col gap-3 py-4 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-lg font-extrabold leading-6 tracking-[-0.01em] text-ink">{getRoute(lead)}</p>
                        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[0.95rem] text-slate-600">
                          <span>{getHomeSize(lead.quoteRequest.bedrooms)}</span>
                          <span>{lead.quoteRequest.moveDateLabel}</span>
                          {time ? <span className={cx("font-bold", time.urgent ? "text-[#8a4f00]" : "text-slate-600")}>{time.label}</span> : null}
                        </p>
                      </div>
                      <button type="button" onClick={() => onOpenLead(lead.id)} className="dash-btn dash-btn-primary w-full sm:w-auto">View lead</button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-4">
                <EmptyState
                  icon={Inbox}
                  title="No leads waiting right now"
                  copy={<>We&apos;ll email <span className="[overflow-wrap:anywhere]">{mover.email}</span> when a customer needs a mover in {regions}. Covering more regions brings in more leads.</>}
                  action={<button type="button" onClick={() => onOpenDestination("regions")} className="dash-btn dash-btn-quiet">Change regions</button>}
                />
              </div>
            )}
          </Panel>

          <StatStrip
            label="Your leads at a glance"
            items={[
              { label: "Waiting for you", value: String(waitingLeads.length) },
              { label: "In progress", value: String(inProgress), note: "Opened, not finished" },
              { label: "Jobs won", value: String(mover.stats.wonLeads) },
              { label: "Price to open a lead", value: mover.launchTrial.enabled ? "Free" : `From ${formatPrice(mover.baseLeadPrice)}`, note: mover.launchTrial.enabled ? "Launch offer" : "Billed at month end" },
            ]}
          />
        </>
      ) : null}

      {mover.canAccessLeads && !mover.readiness.isLive ? (
        <Panel
          title="Earn your verified badge"
          copy="This is optional and does not affect the leads you get. The badge shows customers that we have checked your business."
          action={<button type="button" onClick={() => onOpenDestination("profile")} className="dash-btn dash-btn-quiet">Finish your profile</button>}
        >
          <div className="mt-4 flex items-center gap-4">
            <progress className="mm-progress h-2.5 flex-1" max={mover.readiness.checks.length} value={checksDone} aria-label="Verified badge progress" />
            <p className="shrink-0 text-[0.95rem] font-bold text-ink">{checksDone} of {mover.readiness.checks.length} done</p>
          </div>
        </Panel>
      ) : mover.canAccessLeads ? (
        <p className="flex items-center gap-2 text-[0.95rem] font-bold text-brand-tealDeep"><BadgeCheck aria-hidden="true" className="h-5 w-5" />Your business is verified. Customers see the badge on your profile.</p>
      ) : null}

      {/* While setup is unfinished the steps above are the only thing to do here. */}
      {!setupGuide ? <MoverAppInstallCard accountId={mover.accountId} isTestAccount={mover.status === "TEST"} /> : null}

      {mover.canAccessLeads && mover.leads.length ? <LeadTrends leads={mover.leads} /> : null}
    </div>
  );
}

function LeadsPanel({ leads, allLeads, filter, onFilterChange, selectedLead, onSelectLead, detailOpen, onCloseDetail, onUnlockLead, onUpdateLeadStatus, busyLeadId, actionMessage, actionError, nowMs, mover, refreshButton, onFinishSetup }: {
  leads: MoverLead[];
  allLeads: MoverLead[];
  filter: LaneFilter;
  onFilterChange: (filter: LaneFilter) => void;
  selectedLead: MoverLead | null;
  onSelectLead: (leadId: string) => void;
  detailOpen: boolean;
  onCloseDetail: () => void;
  onUnlockLead: (leadId: string) => Promise<boolean>;
  onUpdateLeadStatus: (leadId: string, status: "CONTACTED" | "WON" | "LOST" | "ARCHIVED") => Promise<void>;
  busyLeadId: string | null;
  actionMessage: string | null;
  actionError: string | null;
  nowMs: number;
  mover: DashboardMover;
  refreshButton: ReactNode;
  onFinishSetup: () => void;
}) {
  const countOf = (group: LeadGroup) => allLeads.filter((lead) => getLeadGroup(lead, nowMs) === group).length;
  const emptyCopy: Record<LaneFilter, { title: string; copy: string }> = {
    waiting: { title: "No leads waiting right now", copy: "We'll email you when a new one matches your regions." },
    opened: { title: "No opened leads", copy: "Leads you open stay here until you win or close them." },
    won: { title: "No jobs won yet", copy: "Mark an opened lead as won and it will move here." },
    closed: { title: "Nothing closed", copy: "Lost, archived and expired leads end up here." },
    all: { title: "No leads yet", copy: "We'll email you when a customer needs a mover in one of your regions." },
  };

  return (
    <div>
      <div className={cx(detailOpen && "hidden lg:block")}>
        <PageHeader
          title="Leads"
          copy="Choose a lead to see the details. Open it when you want to call the customer."
          action={mover.canAccessLeads ? refreshButton : undefined}
        />
        {!mover.canAccessLeads && mover.status === "ACTIVE" ? (
          <Notice tone="warn" title="Finish setting up to get leads" className="mt-6" action={<button type="button" onClick={onFinishSetup} className="dash-btn dash-btn-primary">Finish setting up</button>}>
            We can&apos;t send you leads until your email is confirmed and your regions are chosen.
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

      {!leads.length && !selectedLead ? (
        <div className="mt-4"><EmptyState icon={Inbox} {...emptyCopy[filter]} /></div>
      ) : (
        <div className={cx("grid items-start gap-5 lg:mt-4 lg:grid-cols-[340px_minmax(0,1fr)]", !detailOpen && "mt-4")}>
          <div className={cx(detailOpen && "hidden lg:block")}>
            {leads.length ? (
              <ul className="dash-panel divide-y divide-[#e6ecf3] overflow-hidden">
                {leads.map((lead) => {
                  const pill = getLeadPill(lead, nowMs);
                  const time = getTimeLeft(lead, nowMs);
                  const selected = selectedLead?.id === lead.id;
                  return (
                    <li key={lead.id}>
                      <button
                        type="button"
                        onClick={() => onSelectLead(lead.id)}
                        aria-current={selected ? "true" : undefined}
                        className={cx("relative flex w-full items-center gap-3 px-4 py-4 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky-200", selected ? "lg:bg-[#f1f5fa] lg:shadow-[inset_4px_0_0_#0b2556]" : "hover:bg-brand-mist")}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-extrabold leading-6 text-ink">{getRoute(lead)}</span>
                          <span className="mt-0.5 flex flex-wrap gap-x-3 text-[0.9rem] text-slate-600">
                            <span>{getHomeSize(lead.quoteRequest.bedrooms)}</span>
                            <span>{lead.quoteRequest.moveDateLabel}</span>
                          </span>
                          <span className="mt-2 flex flex-wrap items-center gap-2">
                            {time ? <Pill tone={time.urgent ? "warn" : "new"}><Clock3 aria-hidden="true" className="h-3.5 w-3.5" />{time.label}</Pill> : <Pill tone={pill.tone}>{pill.label}</Pill>}
                          </span>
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
              <LeadDetail
                key={selectedLead.id}
                lead={selectedLead}
                mover={mover}
                nowMs={nowMs}
                busy={busyLeadId === selectedLead.id}
                actionMessage={actionMessage}
                actionError={actionError}
                onUnlock={() => onUnlockLead(selectedLead.id)}
                onStatus={(status) => onUpdateLeadStatus(selectedLead.id, status)}
                onFinishSetup={onFinishSetup}
              />
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

type LeadConfirm = "open" | "won" | "lost" | "archive" | null;

function LeadDetail({ lead, mover, nowMs, busy, actionMessage, actionError, onUnlock, onStatus, onFinishSetup }: {
  lead: MoverLead;
  mover: DashboardMover;
  nowMs: number;
  busy: boolean;
  actionMessage: string | null;
  actionError: string | null;
  onUnlock: () => Promise<boolean>;
  onStatus: (status: "CONTACTED" | "WON" | "LOST" | "ARCHIVED") => Promise<void>;
  onFinishSetup: () => void;
}) {
  const [confirm, setConfirm] = useState<LeadConfirm>(null);
  const quote = lead.quoteRequest;
  const group = getLeadGroup(lead, nowMs);
  const pill = getLeadPill(lead, nowMs);
  const time = getTimeLeft(lead, nowMs);
  const price = formatPrice(lead.price);
  const isFree = mover.launchTrial.enabled;
  const showCustomer = isUnlockedStatus(lead.status) && mover.canAccessLeads;
  const customerName = quote.name ?? "the customer";
  const paid = lead.paymentStatus === "WAIVED"
    ? "Free, launch offer"
    : lead.paymentStatus === "SUCCEEDED"
      ? `${price}, paid`
      : isUnlockedStatus(lead.status)
        ? `${price}, on your month-end invoice`
        : group === "waiting" && isFree
          ? `Free (normally ${price})`
          : price;

  async function run(action: () => Promise<unknown>) {
    await action();
    setConfirm(null);
  }

  return (
    <article className="dash-panel overflow-hidden" aria-labelledby="lead-title">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 id="lead-title" className="text-2xl font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-[1.75rem]">{getRoute(lead)}</h2>
          <Pill tone={pill.tone}>{pill.label}</Pill>
        </div>
        {time ? (
          <p className={cx("mt-2 flex items-center gap-2 text-[0.95rem] font-bold", time.urgent ? "text-[#8a4f00]" : "text-slate-600")}>
            <Clock3 aria-hidden="true" className="h-4 w-4" />
            {time.label} to open this lead
          </p>
        ) : null}

        {actionError ? <Notice tone="error" className="mt-5">{actionError}</Notice> : null}
        {actionMessage ? <Notice tone="success" className="mt-5">{actionMessage}</Notice> : null}

        {showCustomer ? (
          <section aria-label="Customer" className="mt-6 rounded-2xl bg-[#eef9f7] p-4 sm:p-5">
            <p className="dash-label">Customer</p>
            <p className="mt-0.5 text-xl font-extrabold text-ink">{quote.name ?? "Name not available"}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {quote.phone ? (
                <a href={`tel:${quote.phone.replace(/[^+\d]/g, "")}`} className="dash-btn dash-btn-dark">
                  <Phone aria-hidden="true" className="h-4 w-4" />
                  Call {quote.phone}
                </a>
              ) : null}
              {quote.email ? (
                <a href={`mailto:${quote.email}`} className="dash-btn dash-btn-quiet min-w-0">
                  <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span className="truncate">{quote.email}</span>
                </a>
              ) : null}
            </div>
          </section>
        ) : null}

        <Facts
          className="mt-6"
          items={[
            { label: "Moving date", value: `${quote.moveDateLabel}${quote.dateFlexible && !/flexible/i.test(quote.moveDateLabel) ? ", flexible" : ""}` },
            { label: "Home size", value: getHomeSize(quote.bedrooms) },
            { label: "Moving from", value: showCustomer ? joinAddress(quote.fromAddress, quote.fromCity, quote.fromRegion, quote.fromPostcode) : `${quote.fromPropertyType} in ${quote.fromCity}` },
            { label: "Moving to", value: showCustomer ? joinAddress(quote.toAddress, quote.toCity, quote.toRegion, quote.toPostcode) : `${quote.toPropertyType} in ${quote.toCity}` },
            ...(showCustomer ? [
              { label: "Property types", value: `${quote.fromPropertyType} to ${quote.toPropertyType}` },
              { label: "Opened", value: lead.purchasedAt ? new Intl.DateTimeFormat("en-NZ", { dateStyle: "medium", timeZone: "Pacific/Auckland" }).format(new Date(lead.purchasedAt)) : "Today" },
              { label: "What they're moving", value: quote.movingWhat ?? "Not given. Ask when you call.", wide: true },
            ] : [
              { label: "Your regions", value: lead.routeMatch ? "Inside your regions" : "Outside your regions, check the route" },
            ]),
            { label: "Lead price", value: paid },
          ]}
        />
      </div>

      {group === "waiting" ? (
        <div className="border-t border-[#e6ecf3] bg-brand-cream/60 p-5 sm:p-7">
          {mover.canAccessLeads ? (
            <>
              <div className="flex items-start gap-3">
                <LockKeyhole aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#8a4f00]" />
                <p className="dash-copy">
                  <strong className="font-bold text-ink">Open this lead to see the customer&apos;s name, phone, email, both addresses and what they&apos;re moving.</strong>{" "}
                  {isFree ? "It's free during our launch offer." : `${price} goes on your month-end invoice.`}
                </p>
              </div>
              <button type="button" disabled={busy} onClick={() => (isFree ? void onUnlock() : setConfirm("open"))} className="dash-btn dash-btn-primary mt-5 min-h-[52px] w-full text-base">
                {busy ? <Spinner /> : null}
                {busy ? "Opening" : isFree ? "Open lead for free" : `Open lead for ${price}`}
              </button>
              {!isFree ? <p className="mt-3 text-center text-sm"><Link href="/mover/pricing" className="dash-link">How lead prices work</Link></p> : null}
            </>
          ) : (
            <>
              <p className="dash-copy"><strong className="font-bold text-ink">Finish setting up your account to open this lead.</strong> Confirm your email and choose your regions, then come back.</p>
              <button type="button" onClick={onFinishSetup} className="dash-btn dash-btn-primary mt-4">Finish setting up</button>
            </>
          )}
        </div>
      ) : null}

      {showCustomer ? (
        <div className="border-t border-[#e6ecf3] p-5 sm:p-7">
          <h3 className="text-lg font-extrabold text-ink">How did it go?</h3>
          <p className="dash-copy mt-1">Update this after you talk to {customerName}.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button type="button" disabled={busy || lead.status !== "PURCHASED"} onClick={() => void onStatus("CONTACTED")} className="dash-btn dash-btn-quiet">
              {lead.status === "PURCHASED" ? "I've contacted them" : "Contacted"}
            </button>
            <button type="button" disabled={busy || lead.status === "WON"} onClick={() => setConfirm("won")} className="dash-btn dash-btn-primary">
              {lead.status === "WON" ? "Job won" : "I won the job"}
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
            <button type="button" disabled={busy} onClick={() => setConfirm("lost")} className="min-h-[44px] text-[0.95rem] font-bold text-slate-600 underline decoration-slate-300 underline-offset-4 hover:text-rose-700 disabled:opacity-60">I didn&apos;t get the job</button>
            <button type="button" disabled={busy} onClick={() => setConfirm("archive")} className="min-h-[44px] text-[0.95rem] font-bold text-slate-600 underline decoration-slate-300 underline-offset-4 hover:text-ink disabled:opacity-60">Archive</button>
          </div>
        </div>
      ) : null}

      {group === "closed" ? (
        <div className="border-t border-[#e6ecf3] p-5 sm:p-7">
          <Notice tone="info">
            {lead.status === "LOST" || lead.status === "ARCHIVED"
              ? "This lead is closed, so the customer's details are hidden."
              : "This lead wasn't opened in time, so it can't be opened now. You were not charged."}
          </Notice>
        </div>
      ) : null}

      <ConfirmDialog open={confirm === "open"} busy={busy} title={`Open this lead for ${price}?`} confirmLabel={`Open for ${price}`} cancelLabel="Not now" onCancel={() => setConfirm(null)} onConfirm={() => void run(onUnlock)}>
        You&apos;ll see the customer&apos;s details straight away. {price} goes on your invoice at the end of the month.
      </ConfirmDialog>
      <ConfirmDialog open={confirm === "won"} busy={busy} title="Mark this job as won?" confirmLabel="Yes, I won it" cancelLabel="Not yet" onCancel={() => setConfirm(null)} onConfirm={() => void run(() => onStatus("WON"))}>
        We&apos;ll email {customerName} and ask for a review of your company.
      </ConfirmDialog>
      <ConfirmDialog open={confirm === "lost" || confirm === "archive"} busy={busy} tone="danger" title={confirm === "archive" ? "Archive this lead?" : "Mark this lead as lost?"} confirmLabel={confirm === "archive" ? "Archive lead" : "Mark as lost"} cancelLabel="Keep it open" onCancel={() => setConfirm(null)} onConfirm={() => void run(() => onStatus(confirm === "archive" ? "ARCHIVED" : "LOST"))}>
        The lead moves to Closed and {customerName}&apos;s details are hidden. You can&apos;t undo this, so write down anything you still need.
      </ConfirmDialog>
    </article>
  );
}
