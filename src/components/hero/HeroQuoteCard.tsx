"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import {
  AddressAutocomplete,
  AddressSuggestion,
} from "@/components/address-autocomplete";
import { addressSuggestionToValue } from "@/lib/address-search";
import { trackAnalyticsEvent } from "@/lib/analytics";
import styles from "./HeroQuoteCard.module.css";

type AddressState = {
  address: string;
  city: string;
  region: string;
  postcode: string;
  country: string;
};

const emptyAddress: AddressState = {
  address: "",
  city: "",
  region: "",
  postcode: "",
  country: "New Zealand",
};

const buildAddressState = (suggestion: AddressSuggestion): AddressState => ({
  address: addressSuggestionToValue(suggestion),
  city: suggestion.city,
  region: suggestion.region,
  postcode: suggestion.postcode,
  country: suggestion.country || "New Zealand",
});

type HeroQuoteCardProps = {
  /** Analytics source, e.g. "homepage_hero" or "city_auckland". */
  source?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  /** Show the two address fields side by side on wider screens. */
  inline?: boolean;
  /** Use h2 for the card title unless the page needs a different level. */
  headingLevel?: "h2" | "h3";
  className?: string;
};

export function HeroQuoteCard({
  source = "homepage_hero",
  eyebrow = "Free quotes in minutes",
  title = "Where are you moving?",
  description = "Start with your route. You can add the details on the next step.",
  inline = false,
  headingLevel = "h2",
  className = "",
}: HeroQuoteCardProps = {}) {
  const Heading = headingLevel;
  const [from, setFrom] = useState<AddressState>(emptyAddress);
  const [to, setTo] = useState<AddressState>(emptyAddress);
  const [errors, setErrors] = useState<{ from?: string; to?: string }>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [started, setStarted] = useState(false);

  const trackStart = () => {
    if (started) {
      return;
    }

    setStarted(true);
    trackAnalyticsEvent("quote_start", {
      source,
    });
  };

  const updateFromAddress = (address: string) => {
    setFrom({ ...emptyAddress, address });
    setErrors((current) => ({ ...current, from: undefined }));
  };

  const updateToAddress = (address: string) => {
    setTo({ ...emptyAddress, address });
    setErrors((current) => ({ ...current, to: undefined }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    trackStart();

    const nextErrors = {
      from: from.address.trim()
        ? undefined
        : "Enter your pickup address to start.",
      to: to.address.trim()
        ? undefined
        : "Enter your drop-off address to continue.",
    };

    if (nextErrors.from || nextErrors.to) {
      setErrors(nextErrors);
      trackAnalyticsEvent("quote_route_validation_error", {
        source,
        missing_from: Boolean(nextErrors.from),
        missing_to: Boolean(nextErrors.to),
      });
      return;
    }

    setSaving(true);
    setSaveError("");
    try {
      const previous = await fetch("/api/quote-draft", { cache: "no-store" });
      if (!previous.ok) throw Error();
      const { draft } = await previous.json();
      const form = {
        ...draft?.form,
        fromAddress: from.address.trim(),
        fromCity: from.city,
        fromRegion: from.region,
        fromPostcode: from.postcode,
        fromCountry: from.country,
        toAddress: to.address.trim(),
        toCity: to.city,
        toRegion: to.region,
        toPostcode: to.postcode,
        toCountry: to.country,
      };
      const saved = await fetch("/api/quote-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, form, step: 1 }),
      });
      if (!saved.ok) throw Error();
      trackAnalyticsEvent("quote_route_complete", { source });
      window.location.href = "/quote";
    } catch {
      setSaveError(
        "We could not carry your addresses across. Please try again, or start from the quote page.",
      );
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className={`${styles.card} ${inline ? styles.inline : ""} ${className}`}
      aria-label="Start your free moving quote"
    >
      {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
      {title ? <Heading className={styles.title}>{title}</Heading> : null}
      {description ? <p className={styles.description}>{description}</p> : null}

      <div className={styles.addressFields}>
        <AddressAutocomplete
          label="Moving from"
          placeholder="Pickup address"
          value={from.address}
          onChange={(address) => {
            trackStart();
            updateFromAddress(address);
          }}
          onSelect={(suggestion) => {
            trackStart();
            trackAnalyticsEvent("quote_address_selected", {
              source,
              address_type: "from",
              region: suggestion.region || undefined,
            });
            setFrom(buildAddressState(suggestion));
            setErrors((current) => ({ ...current, from: undefined }));
          }}
          error={errors.from}
          labelClassName={styles.label}
          inputClassName={`${styles.input} ${errors.from ? styles.inputError : ""}`}
        />
        <AddressAutocomplete
          label="Moving to"
          placeholder="Drop-off address"
          value={to.address}
          onChange={(address) => {
            trackStart();
            updateToAddress(address);
          }}
          onSelect={(suggestion) => {
            trackStart();
            trackAnalyticsEvent("quote_address_selected", {
              source,
              address_type: "to",
              region: suggestion.region || undefined,
            });
            setTo(buildAddressState(suggestion));
            setErrors((current) => ({ ...current, to: undefined }));
          }}
          error={errors.to}
          labelClassName={styles.label}
          inputClassName={`${styles.input} ${errors.to ? styles.inputError : ""}`}
        />
      </div>

      {saveError && (
        <p role="alert" className={styles.alert}>
          {saveError}{" "}
          <a href="/quote" className="underline">
            Open quote form
          </a>
        </p>
      )}
      <button disabled={saving} type="submit" className={styles.submit}>
        {saving ? "Saving your route…" : "Compare free quotes"}
        <ArrowRight aria-hidden="true" size={18} strokeWidth={1.8} />
      </button>
      <ul className={styles.reassurance} aria-label="What to expect">
        <li>
          <Check aria-hidden="true" size={15} strokeWidth={2.6} /> Free
        </li>
        <li>
          <Check aria-hidden="true" size={15} strokeWidth={2.6} /> No obligation
        </li>
        <li>
          <Check aria-hidden="true" size={15} strokeWidth={2.6} /> NZ-wide
        </li>
      </ul>
    </form>
  );
}
