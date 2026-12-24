"use client";

import { Suspense, useEffect, useState } from "react";
import {
  PartnerAuthHeading,
  PartnerAuthShell,
  PartnerNotice,
  partnerButtonClass,
} from "@/components/partner-auth-shell";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">(token ? "loading" : "error");
  const [message, setMessage] = useState(token ? "Verifying your email..." : "This verification link is missing a token.");

  useEffect(() => {
    if (!token) return;

    let active = true;
    async function verify() {
      const res = await fetch("/api/mover/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      if (!active) return;

      if (!res.ok) {
        setStatus("error");
        setMessage(payload.error || "This verification link is invalid or has expired.");
        return;
      }

      setStatus("success");
      setMessage("Your email is verified. Open your mover dashboard to complete any remaining profile and document checks before your profile goes live.");
    }

    void verify();
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <>
      <PartnerAuthHeading title="Confirm your mover account" />
      <PartnerNotice kind={status === "success" ? "success" : status === "error" ? "error" : "info"}>
        {message}
      </PartnerNotice>

      <div className="mt-6 grid gap-3">
        <Link href="/mover/app" className={partnerButtonClass}>
          Go to mover login
        </Link>
        <Link href="/mover/dashboard" className="btn-ghost w-full">
          Open dashboard
        </Link>
      </div>
    </>
  );
}

export default function VerifyEmailPage() {
  return (
    <PartnerAuthShell appMode>
      <Suspense fallback={<p className="text-slate-600">Loading verification...</p>}>
        <VerifyEmailContent />
      </Suspense>
    </PartnerAuthShell>
  );
}
