"use client";

import {
  PartnerAuthHeading,
  PartnerAuthShell,
  PartnerNotice,
  partnerButtonClass,
  partnerInputClass,
  partnerLinkClass,
} from "@/components/partner-auth-shell";
import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/mover/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
      if (!res.ok) {
        setError(payload.error || "Could not start password reset.");
        return;
      }
      setMessage(payload.message || "If an account exists, a reset link has been sent.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PartnerAuthShell appMode>
      <PartnerAuthHeading
        title="Reset your mover password"
        description={
          <>
            Enter the email used for your Match &apos;n Move mover account and we&apos;ll send you a secure
            password reset link.
          </>
        }
      />
      <form onSubmit={onSubmit} className="mt-7 space-y-5">
        <label className="field-label">
          Email address
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={partnerInputClass}
            placeholder="ops@yourmovingcompany.co.nz"
          />
        </label>
        <button disabled={submitting} className={partnerButtonClass}>
          {submitting ? "Sending reset link..." : "Send reset link"}
        </button>
      </form>

      {message ? <PartnerNotice kind="success">{message}</PartnerNotice> : null}
      {error ? <PartnerNotice kind="error">{error}</PartnerNotice> : null}

      <p className="mt-6 text-sm text-slate-600">
        Remembered it?{" "}
        <Link href="/mover/app" className={partnerLinkClass}>
          Back to login
        </Link>
      </p>
    </PartnerAuthShell>
  );
}
