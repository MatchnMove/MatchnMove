/* eslint-disable @next/next/no-img-element */
"use client";

import { ChangeEvent, useState, useTransition } from "react";
import { LoaderCircle, UploadCloud } from "lucide-react";
import { Notice, Panel } from "@/components/partner-dashboard/kit";

type MoverLogoUploadProps = {
  initialLogoUrl: string | null;
  onSaved?: (payload: { logoUrl: string; readiness?: unknown }) => void;
};

const MAX_FILE_SIZE = 256 * 1024;

export function MoverLogoUpload({ initialLogoUrl, onSaved }: MoverLogoUploadProps) {
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Lets the same file be chosen again after an error.
    event.target.value = "";
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Please choose a PNG, JPG, or WEBP image.");
      setMessage(null);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Please keep the logo under 256KB.");
      setMessage(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      if (!result) {
        setError("We couldn't read that file. Please try another image.");
        setMessage(null);
        return;
      }

      setError(null);
      setMessage(null);

      startTransition(async () => {
        const response = await fetch("/api/mover/profile/logo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ logoUrl: result })
        }).catch(() => null);
        if (!response) {
          setError("We couldn't reach the server. Check your connection and try again.");
          return;
        }

        const payload = (await response.json().catch(() => null)) as { logoUrl?: string; error?: string; readiness?: unknown } | null;

        if (!response.ok) {
          setError(payload?.error ?? "Logo upload failed. Please try again.");
          return;
        }

        setLogoUrl(payload?.logoUrl ?? result);
        setMessage("Your logo is saved.");
        if (payload?.logoUrl) {
          onSaved?.({ logoUrl: payload.logoUrl, readiness: payload.readiness });
        }
      });
    };

    reader.readAsDataURL(file);
  };

  return (
    <Panel title="Company logo" copy="Shown on your public profile. PNG, JPG or WEBP, up to 256KB.">
      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="grid h-28 w-full shrink-0 place-items-center rounded-2xl border border-dashed border-[#c9d4e2] bg-brand-mist px-4 sm:w-52">
          {logoUrl ? (
            <img src={logoUrl} alt="Your company logo" className="max-h-20 w-auto max-w-full object-contain" />
          ) : <p className="text-[0.95rem] font-semibold text-slate-500">No logo yet</p>}
        </div>
        <label className={`dash-btn dash-btn-dark cursor-pointer focus-within:ring-4 focus-within:ring-sky-200 ${isPending ? "opacity-60" : ""}`}>
          {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
          {isPending ? "Saving" : logoUrl ? "Change logo" : "Add a logo"}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={handleFileChange} disabled={isPending} />
        </label>
      </div>
      {message ? <Notice tone="success" className="mt-4">{message}</Notice> : null}
      {error ? <Notice tone="error" className="mt-4">{error}</Notice> : null}
    </Panel>
  );
}
