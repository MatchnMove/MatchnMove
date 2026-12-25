"use client";

import { FormEvent, useState, type ReactNode } from "react";
import { Check, Inbox, MailCheck, RefreshCw, type LucideIcon } from "lucide-react";
import { Notice, Pill, Spinner } from "@/components/partner-dashboard/kit";
import { RegionPicker } from "@/components/partner-dashboard/region-picker";
import type { PartnerSetup, SetupStep, SetupStepId } from "@/lib/partner-setup";
import { cx } from "@/lib/utils";

/**
 * The road: one stop for each step, with the partner's own vehicle parked at the
 * step they are up to. It moves along as steps are finished.
 */
export function Road({ steps, vehicle: Vehicle }: { steps: SetupStep[]; vehicle: LucideIcon }) {
  const count = steps.length;
  const centre = (index: number) => ((index + 0.5) / count) * 100;
  const position = Math.max(0, steps.findIndex((step) => step.state === "current" || step.state === "waiting"));
  const parkedAt = steps.every((step) => step.state === "done") ? count - 1 : position;

  return (
    <div aria-hidden="true">
      <div className="relative h-14">
        <div className="absolute inset-x-0 top-1/2 h-9 -translate-y-1/2 rounded-full bg-[#1d3a6e]" />
        <div className="dash-road-line-x absolute top-1/2 h-[3px] -translate-y-1/2" style={{ left: `${centre(0)}%`, right: `${100 - centre(count - 1)}%` }} />
        <div className="absolute top-1/2 h-[5px] -translate-y-1/2 rounded-full bg-brand-orange transition-[width] duration-700 motion-reduce:transition-none" style={{ left: `${centre(0)}%`, width: `${centre(parkedAt) - centre(0)}%` }} />
        {steps.map((step, index) => (
          <span
            key={step.id}
            className={cx(
              "absolute top-1/2 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] text-sm font-extrabold",
              step.state === "done" ? "border-white bg-brand-teal text-white" : "border-white/70 bg-ink text-white",
            )}
            style={{ left: `${centre(index)}%` }}
          >
            {step.state === "done" ? <Check className="h-4 w-4" strokeWidth={3} /> : step.id === "leads" ? <Inbox className="h-4 w-4" /> : index + 1}
          </span>
        ))}
        <span
          className="absolute top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border-[3px] border-white bg-brand-orange text-ink transition-[left] duration-700 motion-reduce:transition-none"
          style={{ left: `${centre(parkedAt)}%` }}
        >
          <Vehicle className="h-7 w-7" />
        </span>
      </div>
      <div className="mt-2 grid text-center text-sm font-bold" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
        {steps.map((step) => (
          <span key={step.id} className={cx("px-1 leading-5", step.state === "upcoming" ? "text-sky-100/75" : "text-white")}>{step.short}</span>
        ))}
      </div>
    </div>
  );
}

export type SetupStepContent = {
  /** What is on file once the step is finished. */
  done: ReactNode;
  /** What to do now. */
  body: ReactNode;
  /** One line shown before the step is reached. */
  upcoming: string;
};

export function SetupGuide({ setup, vehicle, content, footer }: {
  setup: PartnerSetup;
  vehicle: LucideIcon;
  content: Record<SetupStepId, SetupStepContent>;
  footer?: ReactNode;
}) {
  // Cleaners also wait for our approval, so finishing their steps isn't the last thing.
  const ending = setup.steps.some((step) => step.id === "approval") ? "left for you to do" : "left before you get leads";
  const heading = setup.remaining === 0
    ? "You've done your part"
    : `${setup.remaining === 1 ? "One step" : `${setup.remaining} steps`} ${ending}`;

  return (
    <section aria-labelledby="setup-guide-heading" className="overflow-hidden rounded-[20px] border border-[#dfe6ef] bg-white">
      <div className="bg-ink px-4 pb-6 pt-5 text-white sm:px-7 sm:pb-7 sm:pt-6">
        <h2 id="setup-guide-heading" className="text-[1.35rem] font-extrabold leading-tight tracking-[-0.02em] sm:text-2xl">{heading}</h2>
        <div className="mt-5">
          <Road steps={setup.steps} vehicle={vehicle} />
        </div>
      </div>
      <ol className="divide-y divide-[#e6ecf3]">
        {setup.steps.map((step, index) => {
          const { state } = step;
          const open = state === "current" || state === "waiting";
          return (
            <li key={step.id} aria-current={open ? "step" : undefined} className={cx("flex gap-3.5 px-4 py-5 sm:gap-5 sm:px-7", open && "bg-brand-cream/60 sm:py-7")}>
              <span
                aria-hidden="true"
                className={cx(
                  "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-extrabold",
                  state === "done" ? "bg-brand-teal text-white" : open ? "bg-brand-orange text-ink" : "bg-slate-100 text-slate-500",
                )}
              >
                {state === "done" ? <Check className="h-4 w-4" strokeWidth={3} /> : index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <h3 className={cx("text-lg font-extrabold leading-7 tracking-[-0.01em]", state === "upcoming" ? "text-slate-500" : "text-ink")}>{step.title}</h3>
                  {state === "current" ? <Pill tone="warn">Do this now</Pill> : null}
                  {state === "waiting" ? <Pill tone="new">With our team</Pill> : null}
                  {state === "done" ? <Pill tone="good">Done</Pill> : null}
                </div>
                <div className={cx("dash-copy", open ? "-ml-[46px] mt-3 sm:ml-0 sm:mt-1" : "mt-1")}>
                  {state === "done" ? content[step.id].done : open ? content[step.id].body : content[step.id].upcoming}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      {footer ? <div className="border-t border-[#e6ecf3] px-4 py-4 sm:px-7">{footer}</div> : null}
    </section>
  );
}

/** Step one for both kinds of partner. */
export function ConfirmEmailStep({ email, resendUrl, onCheckAgain, checking }: {
  email: string;
  resendUrl: string;
  onCheckAgain: () => void;
  checking: boolean;
}) {
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  async function resend() {
    setSending(true);
    setResult(null);
    try {
      const response = await fetch(resendUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      setResult(response.ok
        ? { tone: "success", text: `We've sent a new link to ${email}. It can take a minute to arrive.` }
        : { tone: "error", text: data?.error ?? "The email could not be sent. Try again in a minute." });
    } catch {
      setResult({ tone: "error", text: "The email could not be sent. Check your connection and try again." });
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <p>
        We sent a link to <strong className="[overflow-wrap:anywhere] font-bold text-ink">{email}</strong>. Open that email and tap the link. If you can&apos;t see it, look in your spam folder.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={onCheckAgain} disabled={checking} className="dash-btn dash-btn-primary">
          {checking ? <Spinner /> : <RefreshCw aria-hidden="true" className="h-4 w-4" />}
          I&apos;ve confirmed it
        </button>
        <button type="button" onClick={() => void resend()} disabled={sending} className="dash-btn dash-btn-quiet">
          {sending ? <Spinner /> : <MailCheck aria-hidden="true" className="h-4 w-4" />}
          Send the email again
        </button>
      </div>
      {result ? <Notice tone={result.tone} className="mt-4">{result.text}</Notice> : null}
    </>
  );
}

export type SetupDetails = { contactPerson: string; phone: string; serviceAreas: string[] };
const phonePattern = /^[+\d][\d\s()-]{6,24}$/;

/** Step two: only the details needed to match and ring this partner. */
export function DetailsStep({ initial, copy, regionLegend, regionHint, onSave }: {
  initial: SetupDetails;
  copy: string;
  regionLegend: string;
  regionHint: string;
  /** Resolves to an error message, or null once saved. */
  onSave: (details: SetupDetails) => Promise<string | null>;
}) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.contactPerson.trim().length < 2) return setError("Enter the name of the person we should contact.");
    if (!phonePattern.test(form.phone.trim())) return setError("Enter a phone number, for example 021 234 5678.");
    if (!form.serviceAreas.length) return setError("Choose at least one region.");
    setSaving(true);
    setError(null);
    try {
      setError(await onSave({ ...form, contactPerson: form.contactPerson.trim(), phone: form.phone.trim() }));
    } catch {
      setError("Your details could not be saved. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} noValidate>
      <p>{copy}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block text-[0.95rem] font-bold text-ink">
          Contact name
          <input className="dash-input mt-2 font-normal" autoComplete="name" value={form.contactPerson} onChange={(event) => setForm((current) => ({ ...current, contactPerson: event.target.value }))} />
        </label>
        <label className="block text-[0.95rem] font-bold text-ink">
          Phone number
          <input className="dash-input mt-2 font-normal" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} />
        </label>
      </div>
      <div className="mt-6">
        <RegionPicker value={form.serviceAreas} onChange={(serviceAreas) => setForm((current) => ({ ...current, serviceAreas }))} legend={regionLegend} hint={regionHint} />
      </div>
      {error ? <Notice tone="error" className="mt-5">{error}</Notice> : null}
      <button type="submit" disabled={saving} className="dash-btn dash-btn-primary mt-6 w-full sm:w-auto">
        {saving ? <Spinner /> : <Check aria-hidden="true" className="h-4 w-4" />}
        {saving ? "Saving" : "Save and continue"}
      </button>
    </form>
  );
}
