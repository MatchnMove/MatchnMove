"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CreditCard, ReceiptText } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { EmptyState, LoadingPanel, Notice, PageHeader, Panel, Pill, Spinner, StatStrip, type Tone } from "@/components/partner-dashboard/kit";

type BillingResponse = {
  paymentMethod: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  } | null;
  paymentHealth:
    | "active"
    | "no_payment_method"
    | "payment_failed"
    | "action_required"
    | "billing_unavailable";
  transactions: Array<{
    id: string;
    date: string;
    amount: number;
    status: string;
    leadReference: string;
    description: string;
    receiptAvailable: boolean;
    receiptNumber: string | null;
    receiptUrl: string | null;
    gstAmount: number | null;
  }>;
  receipts: Array<{
    paymentId: string;
    number: string | null;
    date: string;
    totalAmount: number;
    gstAmount: number | null;
    status: string;
    downloadUrl: string | null;
  }>;
  pricingSummary: {
    baseLeadPrice: number;
    factors: string[];
    note: string;
  };
  howItWorks: string[];
  support: {
    email: string;
    billingFaqUrl: string;
    contactUrl: string;
  };
  stripeEnabled: boolean;
  launchTrial: {
    enabled: boolean;
  };
};

const money = new Intl.NumberFormat("en-NZ", { style: "currency", currency: "NZD", maximumFractionDigits: 0 });
const formatPrice = (cents: number) => money.format(cents / 100);
const formatDate = (value: string) => new Intl.DateTimeFormat("en-NZ", { dateStyle: "medium", timeZone: "Pacific/Auckland" }).format(new Date(value));

const chargeStatus: Record<string, { label: string; tone: Tone }> = {
  paid: { label: "Paid", tone: "good" },
  trial: { label: "Free", tone: "good" },
  queued: { label: "On next invoice", tone: "new" },
  issue: { label: "Payment problem", tone: "bad" },
  refunded: { label: "Refunded", tone: "neutral" },
};

export function MoverBillingPanel({ billingState }: { billingState?: string }) {
  const { t } = useLanguage();
  const [billing, setBilling] = useState<BillingResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [cardBusy, setCardBusy] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const response = await fetch("/api/mover/billing", { cache: "no-store" });
      const data = (await response.json().catch(() => null)) as (BillingResponse & { error?: string }) | null;
      if (!response.ok || !data) setError(data?.error ?? t("moverDashboard.billingLoadError"));
      else setBilling(data);
    } catch {
      setError(t("moverDashboard.billingLoadError"));
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  async function openCardSetup() {
    setCardBusy(true);
    setActionError(null);
    try {
      const response = await fetch("/api/mover/billing/payment-method-session", { method: "POST" });
      const data = (await response.json().catch(() => null)) as { error?: string; url?: string } | null;
      if (!response.ok || !data?.url) {
        setActionError(data?.error ?? t("moverDashboard.billingSetupError"));
        return;
      }
      window.location.href = data.url;
    } catch {
      setActionError(t("moverDashboard.billingSetupError"));
    } finally {
      setCardBusy(false);
    }
  }

  const owing = (billing?.transactions ?? []).filter((item) => item.status === "queued").reduce((sum, item) => sum + item.amount, 0);
  const header = (
    <PageHeader
      title="Billing"
      copy={billing?.launchTrial.enabled
        ? owing
          ? "Opening new leads is free during our launch offer. The leads you paid for before that are on your next invoice."
          : "Opening leads is free during our launch offer, so there is nothing to pay."
        : "You pay only for the leads you open. They go on one invoice at the end of the month."}
    />
  );

  if (error) {
    return (
      <div className="space-y-6">
        {header}
        <Notice tone="error" action={<button type="button" onClick={() => void load()} className="dash-btn dash-btn-quiet">Try again</button>}>{error}</Notice>
      </div>
    );
  }
  if (!billing) return <div className="space-y-6">{header}<LoadingPanel label={t("moverDashboard.loadingBilling")} /></div>;

  const free = billing.launchTrial.enabled;
  const cardButton = billing.stripeEnabled ? (
    <button type="button" onClick={() => void openCardSetup()} disabled={cardBusy} className="dash-btn dash-btn-quiet">
      {cardBusy ? <Spinner /> : <CreditCard aria-hidden="true" className="h-4 w-4" />}
      {billing.paymentMethod ? t("moverDashboard.updateCard") : t("moverDashboard.addCardArticle")}
    </button>
  ) : null;

  return (
    <div className="space-y-6">
      {header}
      {actionError ? <Notice tone="error">{actionError}</Notice> : null}
      {billingState === "updated" ? <Notice tone="success">{t("moverDashboard.paymentMethodUpdated")}</Notice> : null}
      {billing.paymentHealth === "payment_failed" ? <Notice tone="warn" title="A payment didn't go through">Update your card so your invoice can be paid.</Notice> : null}
      {billing.paymentHealth === "action_required" ? <Notice tone="warn" title="Your bank needs you to approve a payment">Update your card, or contact us if you need help.</Notice> : null}

      <StatStrip
        label="Billing summary"
        items={[
          { label: "Price to open a lead", value: free ? "Free" : `From ${formatPrice(billing.pricingSummary.baseLeadPrice)}`, note: free ? `Normally from ${formatPrice(billing.pricingSummary.baseLeadPrice)}` : "Shown before you open" },
          { label: "On your next invoice", value: formatPrice(owing) },
          { label: "Leads opened", value: String(billing.transactions.length) },
        ]}
      />

      <Panel title="Leads you've opened">
        {billing.transactions.length ? (
          <ul className="mt-4 divide-y divide-[#e6ecf3] border-t border-[#e6ecf3]">
            {billing.transactions.map((item) => {
              const status = chargeStatus[item.status] ?? { label: item.status, tone: "neutral" as Tone };
              return (
                <li key={item.id} className="flex items-start justify-between gap-4 py-4 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-base font-bold leading-6 text-ink">{item.leadReference}</p>
                    <p className="mt-0.5 text-[0.95rem] leading-6 text-slate-600">{formatDate(item.date)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row-reverse sm:items-center sm:gap-4">
                    <p className="text-base font-extrabold tabular-nums text-ink">{formatPrice(item.amount)}</p>
                    <Pill tone={status.tone}>{status.label}</Pill>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-4"><EmptyState icon={ReceiptText} title="You haven't opened any leads yet" copy="Each lead you open will be listed here with its price." /></div>
        )}
      </Panel>

      <Panel
        title="Payment card"
        copy={free ? "You don't need a card while leads are free." : "A card is optional. You can open leads without one and pay by invoice."}
        action={cardButton}
      >
        <p className="mt-4 text-base font-bold text-ink">
          {billing.paymentMethod
            ? `${billing.paymentMethod.brand.charAt(0).toUpperCase()}${billing.paymentMethod.brand.slice(1)} card ending in ${billing.paymentMethod.last4}, expires ${billing.paymentMethod.expMonth}/${billing.paymentMethod.expYear}`
            : t("moverDashboard.noCard")}
        </p>
        {!billing.stripeEnabled ? <p className="dash-copy mt-1">Adding a card isn&apos;t available right now.</p> : null}
      </Panel>

      <Panel title="Invoices and receipts">
        {billing.receipts.length ? (
          <ul className="mt-4 divide-y divide-[#e6ecf3] border-t border-[#e6ecf3]">
            {billing.receipts.map((receipt) => (
              <li key={receipt.paymentId} className="flex flex-wrap items-center justify-between gap-3 py-4 last:pb-0">
                <div>
                  <p className="font-bold text-ink">{receipt.number ?? "Receipt"}</p>
                  <p className="mt-0.5 text-[0.95rem] text-slate-600">
                    {formatDate(receipt.date)}, {formatPrice(receipt.totalAmount)}
                    {receipt.gstAmount === null ? "" : ` including ${formatPrice(receipt.gstAmount)} GST`}
                  </p>
                </div>
                {receipt.downloadUrl ? <a href={receipt.downloadUrl} target="_blank" rel="noreferrer" className="dash-btn dash-btn-quiet">{t("moverDashboard.viewReceipt")}</a> : null}
              </li>
            ))}
          </ul>
        ) : <p className="dash-copy mt-3">Nothing here yet. Invoices and receipts will show once you have something to pay.</p>}
      </Panel>

      <Panel title="How lead prices work" copy={`Leads start at ${formatPrice(billing.pricingSummary.baseLeadPrice)}. Some jobs cost more:`}>
        <ul className="mt-3 grid gap-x-8 gap-y-2 text-[0.95rem] font-semibold text-ink sm:grid-cols-2">
          {billing.pricingSummary.factors.map((factor) => <li key={factor} className="border-b border-[#eef2f7] pb-2">{factor}</li>)}
        </ul>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem]">
          <Link href="/mover/pricing" className="dash-link">See all prices</Link>
          <Link href={billing.support.billingFaqUrl} className="dash-link">{t("moverDashboard.billingFaq")}</Link>
          <a href={`mailto:${billing.support.email}`} className="dash-link">{t("moverDashboard.emailBillingSupport")}</a>
        </div>
      </Panel>
    </div>
  );
}
