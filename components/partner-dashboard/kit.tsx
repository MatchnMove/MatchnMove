"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, LoaderCircle, X, type LucideIcon } from "lucide-react";
import { cx } from "@/lib/utils";

export type Tone = "new" | "good" | "warn" | "bad" | "neutral";

const pillTone: Record<Tone, string> = {
  new: "bg-brand-sky text-brand-blue",
  good: "bg-[#e2f4f1] text-brand-tealDeep",
  warn: "bg-[#fff0d6] text-[#8a4f00]",
  bad: "bg-rose-50 text-rose-700",
  neutral: "bg-slate-100 text-slate-600",
};

export function Pill({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={cx("inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-[0.8rem] font-bold leading-5", pillTone[tone])}>
      {children}
    </span>
  );
}

export function PageHeader({ title, copy, action }: { title: string; copy?: ReactNode; action?: ReactNode }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 max-w-2xl">
        <h1 className="dash-h1">{title}</h1>
        {copy ? <p className="dash-copy mt-2 sm:text-base">{copy}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

export function Panel({ title, copy, action, children, className, id }: {
  title?: string;
  copy?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
  id?: string;
}) {
  const headingId = useId();
  return (
    <section id={id} aria-labelledby={title ? headingId : undefined} className={cx("dash-panel p-5 sm:p-6", className)}>
      {title ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 max-w-2xl">
            <h2 id={headingId} className="dash-h2">{title}</h2>
            {copy ? <p className="dash-copy mt-1.5">{copy}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

const noticeTone = {
  success: { box: "border-[#b8e0d9] bg-[#eef9f7] text-[#0f5f55]", icon: CheckCircle2 },
  error: { box: "border-rose-200 bg-rose-50 text-rose-800", icon: AlertTriangle },
  warn: { box: "border-[#f6d79a] bg-brand-cream text-[#7a4600]", icon: AlertTriangle },
  info: { box: "border-[#c9ddf4] bg-brand-sky text-ink", icon: Info },
} as const;

export function Notice({ tone = "info", title, children, action, onClose, className }: {
  tone?: keyof typeof noticeTone;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  onClose?: () => void;
  className?: string;
}) {
  const { box, icon: Icon } = noticeTone[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cx("flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-[0.95rem] leading-6", box, className)}>
      <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-bold">{title}</p> : null}
        {children ? <div className={title ? "mt-0.5" : "font-medium"}>{children}</div> : null}
        {action ? <div className="mt-3">{action}</div> : null}
      </div>
      {onClose ? (
        <button type="button" onClick={onClose} aria-label="Dismiss message" className="-mr-1 -mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg hover:bg-black/5">
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, copy, action }: { icon: LucideIcon; title: string; copy?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl bg-brand-mist p-5 sm:flex-row sm:items-center sm:p-6">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white text-brand-blue">
        <Icon aria-hidden="true" className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-base font-bold text-ink">{title}</p>
        {copy ? <p className="dash-copy mt-1">{copy}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/** Label and value pairs. A definition list keeps them readable to screen readers. */
export function Facts({ items, className }: { items: Array<{ label: string; value: ReactNode; wide?: boolean }>; className?: string }) {
  return (
    <dl className={cx("grid gap-x-6 gap-y-4 sm:grid-cols-2", className)}>
      {items.map((item) => (
        <div key={item.label} className={cx("min-w-0", item.wide && "sm:col-span-2")}>
          <dt className="dash-label">{item.label}</dt>
          <dd className="mt-0.5 whitespace-pre-line break-words text-base font-semibold leading-6 text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** One strip of numbers, divided by rules rather than chopped into cards. */
export function StatStrip({ items, label }: { items: Array<{ label: string; value: string; note?: string }>; label: string }) {
  return (
    <dl aria-label={label} className={cx("dash-panel grid grid-cols-2 overflow-hidden", items.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-4")}>
      {items.map((item, index) => (
        <div
          key={item.label}
          className={cx(
            "flex flex-col px-5 py-4 sm:px-6 sm:py-5",
            index % 2 === 1 && "border-l border-[#e6ecf3]",
            index >= 2 && "border-t border-[#e6ecf3] sm:border-t-0",
            index > 0 && "sm:border-l",
            items.length === 3 && index === 2 && "col-span-2 sm:col-span-1",
          )}
        >
          <dt className="dash-label">{item.label}</dt>
          <dd className="mt-1 text-[1.75rem] font-extrabold leading-9 tracking-[-0.03em] text-ink">{item.value}</dd>
          {item.note ? <dd className="mt-0.5 text-sm leading-5 text-slate-500">{item.note}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

export function FilterTabs<T extends string>({ value, onChange, options, label }: {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ id: T; label: string; count: number }>;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={cx(
              "inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-4 text-[0.95rem] font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200",
              active ? "border-ink bg-ink text-white" : "border-[#dfe6ef] bg-white text-ink hover:border-slate-400",
            )}
          >
            {option.label}
            <span className={cx("text-sm font-semibold", active ? "text-sky-100" : "text-slate-500")}>{option.count}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle aria-hidden="true" className={cx("h-4 w-4 animate-spin", className)} />;
}

export function LoadingPanel({ label }: { label: string }) {
  return (
    <div role="status" className="dash-panel flex min-h-[220px] items-center justify-center gap-3 p-6 text-[0.95rem] font-semibold text-slate-600">
      <Spinner className="h-5 w-5" />
      {label}
    </div>
  );
}

/** Uses the browser's modal dialog, which traps focus and closes on Escape. */
export function ConfirmDialog({ open, title, children, confirmLabel, cancelLabel, busy, tone = "primary", onConfirm, onCancel }: {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  tone?: "primary" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
      className="m-auto w-[calc(100%-32px)] max-w-md rounded-[20px] border-0 bg-white p-0 text-ink backdrop:bg-ink-900/60"
    >
      <div className="p-6">
        <h2 id={titleId} className="dash-h2 text-[1.4rem]">{title}</h2>
        <div className="dash-copy mt-3">{children}</div>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" disabled={busy} onClick={onCancel} className="dash-btn dash-btn-quiet">{cancelLabel}</button>
          <button type="button" disabled={busy} onClick={onConfirm} className={cx("dash-btn", tone === "danger" ? "dash-btn-danger" : "dash-btn-primary")}>
            {busy ? <Spinner /> : null}
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
