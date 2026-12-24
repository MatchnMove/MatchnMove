"use client";

import { Suspense, FormEvent, useState } from "react";
import {
  PartnerAuthHeading,
  PartnerAuthShell,
  PartnerNotice,
  partnerButtonClass,
  partnerInputClass,
  partnerLinkClass,
} from "@/components/partner-auth-shell";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/mover/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword })
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(payload.error || "Could not reset password.");
        return;
      }
      setMessage("Your password has been updated. You can log in with the new password now.");
      setPassword("");
      setConfirmPassword("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PartnerAuthHeading
        title="Choose a fresh password"
        description={
          <>
            Use a strong password for your Match &apos;n Move mover account. Reset links expire
            automatically for safety.
          </>
        }
      />

      {!token ? (
        <PartnerNotice kind="error">
          This reset link is missing a token. Request a new password reset email.
        </PartnerNotice>
      ) : (
        <form onSubmit={onSubmit} className="mt-7 space-y-5">
          <label className="field-label">
            New password
            <input
              required
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={partnerInputClass}
              placeholder="Create a strong password"
            />
          </label>

          <label className="field-label">
            Confirm password
            <input
              required
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className={partnerInputClass}
              placeholder="Confirm your new password"
            />
          </label>

          <button disabled={submitting} className={partnerButtonClass}>
            {submitting ? "Updating password..." : "Update password"}
          </button>
        </form>
      )}

      {message ? <PartnerNotice kind="success">{message}</PartnerNotice> : null}
      {error ? <PartnerNotice kind="error">{error}</PartnerNotice> : null}

      <p className="mt-6 text-sm text-slate-600">
        Need a new link?{" "}
        <Link href="/mover/forgot-password" className={partnerLinkClass}>
          Request another reset email
        </Link>
      </p>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <PartnerAuthShell appMode>
      <Suspense fallback={<p className="text-slate-600">Loading reset form...</p>}>
        <ResetPasswordContent />
      </Suspense>
    </PartnerAuthShell>
  );
}
