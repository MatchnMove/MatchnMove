"use client";

import { type ReactNode, useState } from "react";
import { BellRing, Check, LoaderCircle, LockKeyhole, MailCheck, Trash2, X } from "lucide-react";
import { Notice, PageHeader, Panel } from "@/components/partner-dashboard/kit";
import { cx } from "@/lib/utils";

type SecurityMover = {
  companyName: string;
  email: string;
  emailVerified: boolean;
};

type AsyncActionState = {
  status: "idle" | "loading" | "success" | "error";
  message: string;
};

type Props = {
  mover: SecurityMover;
  /** Phone alert controls, which the dashboard also shows on its home page. */
  alerts?: ReactNode;
};

function createAsyncState(): AsyncActionState {
  return { status: "idle", message: "" };
}

export function MoverSecurityPanel({ mover, alerts }: Props) {
  const [verifyState, setVerifyState] = useState<AsyncActionState>(createAsyncState);
  const [leadAlertTestState, setLeadAlertTestState] = useState<AsyncActionState>(createAsyncState);
  const [resetState, setResetState] = useState<AsyncActionState>(createAsyncState);
  const [deleteFormOpen, setDeleteFormOpen] = useState(false);
  const [deleteForm, setDeleteForm] = useState({
    currentPassword: "",
    confirmation: "",
    acknowledged: false,
  });
  const [deleteState, setDeleteState] = useState<{ loading: boolean; error: string }>({
    loading: false,
    error: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    password: "",
    confirmPassword: "",
  });
  const [passwordState, setPasswordState] = useState<{ loading: boolean; message: string; error: string }>({
    loading: false,
    message: "",
    error: "",
  });

  const deleteConfirmation = `DELETE ${mover.companyName}`;
  const canDelete =
    deleteForm.currentPassword.length > 0 &&
    deleteForm.confirmation === deleteConfirmation &&
    deleteForm.acknowledged &&
    !deleteState.loading;

  async function resendVerification() {
    setVerifyState({ status: "loading", message: "" });

    try {
      const response = await fetch("/api/mover/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: mover.email }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;

      if (!response.ok) {
        setVerifyState({ status: "error", message: data?.error ?? "Could not resend verification email." });
        return;
      }

      setVerifyState({
        status: "success",
        message: data?.message ?? "If your account still needs verification, a fresh email is on the way.",
      });
    } catch {
      setVerifyState({ status: "error", message: "Could not resend verification email." });
    }
  }

  async function sendResetLink() {
    setResetState({ status: "loading", message: "" });

    try {
      const response = await fetch("/api/mover/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: mover.email }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;

      if (!response.ok) {
        setResetState({ status: "error", message: data?.error ?? "Could not send a password reset email." });
        return;
      }

      setResetState({
        status: "success",
        message: data?.message ?? "If your account is eligible, a reset link has been sent to your email.",
      });
    } catch {
      setResetState({ status: "error", message: "Could not send a password reset email." });
    }
  }

  async function sendLeadAlertTest() {
    setLeadAlertTestState({ status: "loading", message: "" });

    try {
      const response = await fetch("/api/mover/notifications/test-email", {
        method: "POST",
      });
      const data = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;

      if (!response.ok) {
        setLeadAlertTestState({
          status: "error",
          message: data?.error ?? "Could not send the lead-alert test.",
        });
        return;
      }

      setLeadAlertTestState({
        status: "success",
        message: data?.message ?? "Test accepted for delivery. Check both Inbox and Spam.",
      });
    } catch {
      setLeadAlertTestState({ status: "error", message: "Could not send the lead-alert test." });
    }
  }

  async function changePassword() {
    setPasswordState({ loading: true, message: "", error: "" });

    try {
      const response = await fetch("/api/mover/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(passwordForm),
      });
      const data = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;

      if (!response.ok) {
        setPasswordState({ loading: false, message: "", error: data?.error ?? "Could not change your password." });
        return;
      }

      setPasswordForm({
        currentPassword: "",
        password: "",
        confirmPassword: "",
      });
      setPasswordState({
        loading: false,
        message: data?.message ?? "Password updated successfully.",
        error: "",
      });
    } catch {
      setPasswordState({ loading: false, message: "", error: "Could not change your password." });
    }
  }

  async function deleteAccount() {
    if (!canDelete) return;

    setDeleteState({ loading: true, error: "" });
    try {
      const response = await fetch("/api/mover/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deleteForm),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setDeleteState({
          loading: false,
          error: data?.error ?? "Could not delete your account.",
        });
        return;
      }

      window.location.replace("/mover/login?account=deleted");
    } catch {
      setDeleteState({
        loading: false,
        error: "Could not reach the server to delete your account.",
      });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Alerts and security" copy="Make sure new leads reach you, and keep your account safe." />

      {!mover.emailVerified ? (
        <Notice
          tone="warn"
          title="Confirm your email to get leads"
          action={
            <FeedbackButton
              kind="primary"
              state={verifyState.status}
              defaultLabel="Send the email again"
              loadingLabel="Sending"
              successLabel="Sent"
              onClick={resendVerification}
              iconIdle={<MailCheck className="h-4 w-4" />}
            />
          }
        >
          We sent a link to {mover.email}. Open it, then refresh this page.
        </Notice>
      ) : null}
      <StatusMessage state={verifyState} />

      <Panel title="Email alerts" copy={<>We email <strong className="[overflow-wrap:anywhere] font-bold text-ink">{mover.email}</strong> each time a new lead matches your regions. These alerts are always on.</>}>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <FeedbackButton
            kind="secondary"
            state={leadAlertTestState.status}
            defaultLabel="Send me a test alert"
            loadingLabel="Sending"
            successLabel="Test sent"
            onClick={sendLeadAlertTest}
            disabled={!mover.emailVerified}
            iconIdle={<BellRing className="h-4 w-4" />}
          />
          <p className="dash-copy">Can&apos;t find the test? Look in your spam folder and mark it as not spam.</p>
        </div>
        <StatusMessage state={leadAlertTestState} className="mt-4" />
      </Panel>

      {alerts}

      <Panel title="Change your password" copy="Use at least 8 characters, with a capital letter, a small letter and a number.">
        <form
          className="mt-5"
          onSubmit={(event) => {
            event.preventDefault();
            void changePassword();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <PasswordField label="Current password" autoComplete="current-password" value={passwordForm.currentPassword} onChange={(value) => setPasswordForm((current) => ({ ...current, currentPassword: value }))} />
            <PasswordField label="New password" autoComplete="new-password" value={passwordForm.password} onChange={(value) => setPasswordForm((current) => ({ ...current, password: value }))} />
            <PasswordField label="New password again" autoComplete="new-password" value={passwordForm.confirmPassword} onChange={(value) => setPasswordForm((current) => ({ ...current, confirmPassword: value }))} />
          </div>
          <button type="submit" disabled={passwordState.loading} className="dash-btn dash-btn-dark mt-5">
            {passwordState.loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />}
            {passwordState.loading ? "Saving" : "Change password"}
          </button>
        </form>
        {passwordState.message ? <Notice tone="success" className="mt-4">{passwordState.message}</Notice> : null}
        {passwordState.error ? <Notice tone="error" className="mt-4">{passwordState.error}</Notice> : null}
        <div className="mt-6 flex flex-col gap-3 border-t border-[#e6ecf3] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="dash-copy">Forgotten your password, or signed up with Google? We can email you a link to set a new one.</p>
          <FeedbackButton
            kind="secondary"
            state={resetState.status}
            defaultLabel="Email me a reset link"
            loadingLabel="Sending"
            successLabel="Link sent"
            onClick={sendResetLink}
            iconIdle={<MailCheck className="h-4 w-4" />}
          />
        </div>
        <StatusMessage state={resetState} className="mt-4" />
      </Panel>

      <Panel
        title="Delete your account"
        copy="This permanently removes your login, company profile, leads, reviews and documents. It can't be undone."
        action={
          <button
            type="button"
            onClick={() => {
              setDeleteFormOpen((current) => !current);
              setDeleteState({ loading: false, error: "" });
            }}
            aria-expanded={deleteFormOpen}
            className={cx("dash-btn", deleteFormOpen ? "dash-btn-quiet" : "dash-btn-danger")}
          >
            {deleteFormOpen ? <X className="h-4 w-4" /> : <Trash2 className="h-4 w-4" />}
            {deleteFormOpen ? "Keep my account" : "Delete account"}
          </button>
        }
      >
        {deleteFormOpen ? (
          <div className="mt-5 border-t border-[#e6ecf3] pt-5">
            <Notice tone="warn">
              If you still owe for leads, billing support has to settle that before the account can be deleted. Stripe may keep past payment records where the law requires it.
            </Notice>
            <div className="mt-5 grid gap-5 sm:max-w-lg">
              <PasswordField label="Current password" autoComplete="current-password" value={deleteForm.currentPassword} onChange={(value) => setDeleteForm((current) => ({ ...current, currentPassword: value }))} />
              <label className="block text-[0.95rem] font-bold text-ink">
                Type <span className="[overflow-wrap:anywhere] rounded bg-slate-100 px-1.5 py-0.5">{deleteConfirmation}</span> to confirm
                <input
                  type="text"
                  value={deleteForm.confirmation}
                  onChange={(event) => setDeleteForm((current) => ({ ...current, confirmation: event.target.value }))}
                  autoComplete="off"
                  spellCheck={false}
                  className="dash-input mt-2 font-normal"
                />
              </label>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={deleteForm.acknowledged}
                  onChange={(event) => setDeleteForm((current) => ({ ...current, acknowledged: event.target.checked }))}
                  className="mt-1 h-5 w-5 shrink-0 accent-rose-600"
                />
                <span className="dash-copy">I understand this permanently deletes my account and its Match &apos;n Move data, and can&apos;t be reversed.</span>
              </label>
            </div>
            <button type="button" onClick={deleteAccount} disabled={!canDelete} className="dash-btn mt-5 bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-200">
              {deleteState.loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              {deleteState.loading ? "Deleting" : "Permanently delete account"}
            </button>
            {deleteState.error ? <Notice tone="error" className="mt-4">{deleteState.error}</Notice> : null}
          </div>
        ) : null}
      </Panel>
    </div>
  );
}

function PasswordField({ label, value, autoComplete, onChange }: { label: string; value: string; autoComplete: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-[0.95rem] font-bold text-ink">
      {label}
      <input type="password" autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)} className="dash-input mt-2 font-normal" />
    </label>
  );
}

function FeedbackButton({
  kind,
  state,
  defaultLabel,
  loadingLabel,
  successLabel,
  onClick,
  disabled,
  fullWidth,
  iconIdle,
}: {
  kind: "primary" | "secondary";
  state: AsyncActionState["status"];
  defaultLabel: string;
  loadingLabel: string;
  successLabel: string;
  onClick: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  iconIdle: ReactNode;
}) {
  const isBusy = state === "loading";
  const isSuccess = state === "success";
  const buttonDisabled = disabled || isBusy || isSuccess;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={buttonDisabled}
      aria-disabled={buttonDisabled}
      className={cx("dash-btn", fullWidth && "w-full", isSuccess ? "border border-[#b8e0d9] bg-[#eef9f7] text-[#0f5f55] disabled:opacity-100" : kind === "primary" ? "dash-btn-primary" : "dash-btn-quiet")}
    >
      <span className="transition-transform duration-200">
        {isBusy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : isSuccess ? <Check className="h-4 w-4" /> : iconIdle}
      </span>
      <span aria-live="polite">{isBusy ? loadingLabel : isSuccess ? successLabel : defaultLabel}</span>
    </button>
  );
}

function StatusMessage({ state, className }: { state: AsyncActionState; className?: string }) {
  if (state.status === "idle" || state.status === "loading" || !state.message) return null;
  return <Notice tone={state.status === "error" ? "error" : "success"} className={className}>{state.message}</Notice>;
}
