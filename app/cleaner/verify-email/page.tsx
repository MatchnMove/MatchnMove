"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, LoaderCircle, TriangleAlert } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { CleanerAuthShell, cleanerPrimaryButtonClass } from "@/components/cleaner-auth-shell";
import { useLanguage } from "@/components/language-provider";

function VerifyEmail() {
  const { t } = useLanguage();
  const token = useSearchParams().get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">(token ? "loading" : "error");
  const [messageKey, setMessageKey] = useState(token ? "cleanerAuth.verify.verifying" : "cleanerAuth.verify.missingToken");
  const [serverMessage, setServerMessage] = useState("");

  useEffect(() => {
    if (!token) return;
    let active = true;
    async function verify() {
      try {
        const response = await fetch("/api/cleaner/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        if (!active) return;
        if (!response.ok) {
          setStatus("error");
          setServerMessage(data.error || "");
          setMessageKey("cleanerAuth.verify.invalid");
          return;
        }
        setStatus("success");
        setServerMessage("");
        setMessageKey("cleanerAuth.verify.success");
      } catch {
        if (!active) return;
        setStatus("error");
        setServerMessage("");
        setMessageKey("cleanerAuth.verify.retry");
      }
    }
    void verify();
    return () => { active = false; };
  }, [token]);

  const Icon = status === "success" ? CheckCircle2 : status === "error" ? TriangleAlert : LoaderCircle;
  const colour = status === "success" ? "notice-success" : status === "error" ? "notice-error" : "notice-info";

  return (
    <div className="mt-7">
      <div role="status" className={`notice flex gap-3 ${colour}`}>
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${status === "loading" ? "animate-spin" : ""}`} />
        <p>{serverMessage || t(messageKey)}</p>
      </div>
      <div className="mt-6 grid gap-3">
        <Link href="/cleaner/dashboard" className={cleanerPrimaryButtonClass}>{t("cleanerAuth.verify.dashboard")}</Link>
        <Link href="/cleaner/login" className="btn-ghost w-full">{t("cleanerAuth.verify.login")}</Link>
      </div>
    </div>
  );
}

export default function CleanerVerifyEmailPage() {
  const { t } = useLanguage();
  return (
    <CleanerAuthShell eyebrow={t("cleanerAuth.verify.eyebrow")} title={t("cleanerAuth.verify.title")} description={t("cleanerAuth.verify.description")}>
      <Suspense fallback={<p className="mt-7 text-sm text-slate-600">{t("cleanerAuth.verify.loading")}</p>}><VerifyEmail /></Suspense>
    </CleanerAuthShell>
  );
}
