"use client";
import type { ReactNode } from "react";
import { PartnerAuthHeading, PartnerAuthShell, PartnerNotice, partnerButtonClass, partnerInputClass } from "@/components/partner-auth-shell";
import type { PartnerAccessMode } from "@/components/partner-account-switcher";

export function CleanerAuthShell({ title, description, children }: {
  eyebrow: string; title: string; description: string; accessMode?: PartnerAccessMode; children: ReactNode;
}) {
  return <PartnerAuthShell><PartnerAuthHeading title={title} description={description} />{children}</PartnerAuthShell>;
}
export const cleanerInputClass = partnerInputClass;
export const cleanerPrimaryButtonClass = partnerButtonClass;
export const CleanerFormNotice = PartnerNotice;
