"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Archive,
  Armchair,
  BedDouble,
  BedSingle,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Lamp,
  Package,
  Plus,
  Refrigerator,
  Sofa,
  Table2,
  Tv,
  UtensilsCrossed,
  WashingMachine,
} from "lucide-react";
import {
  AddressAutocomplete,
  AddressSuggestion,
} from "@/components/address-autocomplete";
import { useLanguage } from "@/components/language-provider";
import { addressSuggestionToValue } from "@/lib/address-search";
import {
  CleaningOptions,
  initialCleaning,
} from "@/components/cleaning-options";
import {
  cleaningDetailsSchema,
  type CleaningDetails,
} from "@/lib/cleaning-request";
import { InventoryEditor } from "@/components/inventory-editor";
import { inventorySchema, type InventoryItem } from "@/lib/inventory";
import { trackAnalyticsEvent } from "@/lib/analytics";

type Form = {
  name: string;
  email: string;
  phone: string;
  fromPropertyType: string;
  toPropertyType: string;
  bedrooms: string;
  fromAddress: string;
  fromCity: string;
  fromRegion: string;
  fromPostcode: string;
  fromCountry: string;
  toAddress: string;
  toCity: string;
  toRegion: string;
  toPostcode: string;
  toCountry: string;
  moveDate: string;
  dateFlexible: boolean;
  movingWhat: string;
};

type PropertyType = "Apartment" | "House" | "Storage";
type Step3PropertyKnowledge = "yes" | "no" | "";

type FieldKey =
  | keyof Form
  | "fromFloor"
  | "fromHasLift"
  | "fromStorageSize"
  | "toKnownPropertyType"
  | "toBedrooms"
  | "toFloor"
  | "toHasLift"
  | "toStorageSize";

type Errors = Partial<Record<FieldKey, string>>;

type ExtraDetails = {
  fromFloor: string;
  fromHasLift: "yes" | "no" | "";
  fromStorageSize: string;
  toKnownPropertyType: Step3PropertyKnowledge;
  toBedrooms: string;
  toFloor: string;
  toHasLift: "yes" | "no" | "";
  toStorageSize: string;
};

const init: Form = {
  name: "",
  email: "",
  phone: "",
  fromPropertyType: "House",
  toPropertyType: "House",
  bedrooms: "1",
  fromAddress: "",
  fromCity: "",
  fromRegion: "",
  fromPostcode: "",
  fromCountry: "New Zealand",
  toAddress: "",
  toCity: "",
  toRegion: "",
  toPostcode: "",
  toCountry: "New Zealand",
  moveDate: "",
  dateFlexible: false,
  movingWhat: "",
};

const initExtra: ExtraDetails = {
  fromFloor: "",
  fromHasLift: "",
  fromStorageSize: "",
  toKnownPropertyType: "",
  toBedrooms: "",
  toFloor: "",
  toHasLift: "",
  toStorageSize: "",
};

const bedroomOptions = ["1", "2", "3", "4", "5+"] as const;
const storageOptions = [
  "Small (4-9m2)",
  "Medium (10-15m2)",
  "Large (16-21m2)",
  "XL (22m2+)",
] as const;
const MAX_ITEM_QTY = 200;
const MAX_CLEANING_NOTES_LENGTH = 2000;
function createClientRequestId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `quote-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const commonItems = [
  { id: "double-bed", label: "Double Bed", room: "Bedroom", icon: BedDouble },
  { id: "king-bed", label: "King Bed", room: "Bedroom", icon: BedSingle },
  { id: "bedside-table", label: "Bedside Table", room: "Bedroom", icon: Lamp },
  { id: "dresser", label: "Dresser", room: "Bedroom", icon: Archive },
  { id: "sofa", label: "Sofa (3 Seater)", room: "Living Room", icon: Sofa },
  { id: "tv-unit", label: "TV Unit", room: "Living Room", icon: Tv },
  { id: "armchair", label: "Armchair", room: "Living Room", icon: Armchair },
  { id: "fridge", label: "Fridge", room: "Kitchen", icon: Refrigerator },
  { id: "dining-table", label: "Dining Table", room: "Kitchen", icon: Table2 },
  {
    id: "washing-machine",
    label: "Washing Machine",
    room: "Kitchen",
    icon: WashingMachine,
  },
  { id: "boxes", label: "Boxes", room: "Kitchen", icon: Package },
] as const;

const roomIcons = {
  Bedroom: BedDouble,
  "Living Room": Sofa,
  Kitchen: UtensilsCrossed,
} as const;
const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;
const dayLabels = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;

const fieldClass = "field";
const selectClass = "field";
const secondaryButtonClass = "btn-ghost w-full sm:w-auto";
const primaryButtonClass = "btn-primary w-full sm:w-auto";

const propertyOptions: Array<{ label: PropertyType; image: string }> = [
  { label: "Apartment", image: "/images/property/apartment.webp" },
  { label: "House", image: "/images/property/house.webp" },
  { label: "Storage", image: "/images/property/storage.webp" },
];

export function QuoteForm() {
  const { locale, t, formatNumber } = useLanguage();
  const steps = [
    {
      number: 1,
      label: t("quote.step.pickup"),
      summary: t("quote.step.pickupSummary"),
    },
    {
      number: 2,
      label: t("quote.step.destination"),
      summary: t("quote.step.destinationSummary"),
    },
    {
      number: 3,
      label: t("quote.step.contact"),
      summary: t("quote.step.contactSummary"),
    },
  ] as const;
  const fieldMeta: Record<
    keyof Form,
    { label: string; placeholder: string; required?: boolean; type?: string }
  > = {
    name: {
      label: t("quote.field.name"),
      placeholder: t("quote.placeholder.name"),
      required: true,
    },
    email: {
      label: t("quote.field.email"),
      placeholder: "you@example.com",
      required: true,
      type: "email",
    },
    phone: {
      label: t("quote.field.phone"),
      placeholder: t("quote.placeholder.phone"),
      required: true,
      type: "tel",
    },
    fromPropertyType: {
      label: t("quote.field.fromPropertyType"),
      placeholder: t("quote.property.apartment"),
      required: true,
    },
    toPropertyType: {
      label: t("quote.field.toPropertyType"),
      placeholder: t("quote.property.house"),
      required: true,
    },
    bedrooms: {
      label: t("quote.field.bedrooms"),
      placeholder: "1",
      required: true,
    },
    fromAddress: {
      label: t("quote.field.fromAddress"),
      placeholder: t("quote.placeholder.fromAddress"),
      required: true,
    },
    fromCity: {
      label: t("quote.field.fromCity"),
      placeholder: "Auckland",
      required: true,
    },
    fromRegion: {
      label: t("quote.field.fromRegion"),
      placeholder: t("quote.placeholder.fromRegion"),
      required: true,
    },
    fromPostcode: {
      label: t("quote.field.fromPostcode"),
      placeholder: "1010",
      required: true,
    },
    fromCountry: {
      label: t("quote.field.fromCountry"),
      placeholder: t("quote.placeholder.country"),
      required: true,
    },
    toAddress: {
      label: t("quote.field.toAddress"),
      placeholder: t("quote.placeholder.toAddress"),
      required: true,
    },
    toCity: {
      label: t("quote.field.toCity"),
      placeholder: "Wellington",
      required: true,
    },
    toRegion: {
      label: t("quote.field.toRegion"),
      placeholder: t("quote.placeholder.toRegion"),
      required: true,
    },
    toPostcode: {
      label: t("quote.field.toPostcode"),
      placeholder: "6011",
      required: true,
    },
    toCountry: {
      label: t("quote.field.toCountry"),
      placeholder: t("quote.placeholder.country"),
      required: true,
    },
    moveDate: {
      label: t("quote.field.moveDate"),
      placeholder: "YYYY-MM-DD",
      type: "date",
    },
    dateFlexible: { label: t("quote.field.dateFlexible"), placeholder: "" },
    movingWhat: {
      label: t("quote.field.items"),
      placeholder: t("quote.placeholder.items"),
    },
  };
  const [cleaning, setCleaning] = useState<CleaningDetails>(initialCleaning);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [itemNotes, setItemNotes] = useState<Record<string, string>>({});
  const [draftMessage, setDraftMessage] = useState("");
  const [draftReady, setDraftReady] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [cleaningIntent, setCleaningIntent] = useState(false);
  const submittingRef = useRef(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<Form>(init);
  const [extra, setExtra] = useState<ExtraDetails>(initExtra);
  const [errors, setErrors] = useState<Errors>({});
  const [sharingConsent, setSharingConsent] = useState(false);
  const [recruitmentSharingAllowed, setRecruitmentSharingAllowed] =
    useState(false);
  const [cleaningSelected, setCleaningSelected] = useState(false);
  const [cleaningNotesExpanded, setCleaningNotesExpanded] = useState(false);
  const [cleaningNotes, setCleaningNotes] = useState("");
  const [cleaningInfoPinned, setCleaningInfoPinned] = useState(false);
  const [cleaningInfoHovered, setCleaningInfoHovered] = useState(false);
  const [cleaningInfoFocused, setCleaningInfoFocused] = useState(false);
  const [cleaningInfoDismissed, setCleaningInfoDismissed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [locating, setLocating] = useState(false);
  const [showItemsPicker, setShowItemsPicker] = useState(false);
  const [itemQuantities, setItemQuantities] = useState<Record<string, number>>(
    {},
  );
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [draftItemQty, setDraftItemQty] = useState("");
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [draftMoveDate, setDraftMoveDate] = useState("");
  const now = new Date();
  const [calendarMonth, setCalendarMonth] = useState(now.getMonth());
  const [calendarYear, setCalendarYear] = useState(now.getFullYear());
  const datePickerRef = useRef<HTMLDivElement | null>(null);
  const cleaningInfoRef = useRef<HTMLDivElement | null>(null);
  const cleaningInfoWasOpenRef = useRef(false);
  const cleaningOptionViewedRef = useRef(false);
  const clientRequestIdRef = useRef<string | null>(null);
  const formCardRef = useRef<HTMLDivElement | null>(null);
  const prefillAppliedRef = useRef(false);
  const attributionRef = useRef<Record<string, string>>({});
  const router = useRouter();
  const cleaningInfoId = useId();
  const cleaningNotesId = useId();
  const cleaningInfoOpen =
    !cleaningInfoDismissed &&
    (cleaningInfoPinned || cleaningInfoHovered || cleaningInfoFocused);

  const trackQuoteFormEvent = (
    eventName: string,
    params: Record<string, string | number | boolean | undefined> = {},
  ) => {
    trackAnalyticsEvent(eventName, {
      source: "quote_form",
      step,
      language: locale,
      ...params,
    });
  };

  const update = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((prev) => ({ ...prev, [k]: undefined }));
  };

  const updateExtra = <K extends keyof ExtraDetails>(
    k: K,
    v: ExtraDetails[K],
  ) => {
    setExtra((prev) => ({ ...prev, [k]: v }));
    setErrors((prev) => ({ ...prev, [k]: undefined }));
  };

  useEffect(() => {
    if (prefillAppliedRef.current || typeof window === "undefined") return;
    prefillAppliedRef.current = true;

    const params = new URLSearchParams(window.location.search);
    setCleaningIntent(params.get("cleaning") === "1");
    trackAnalyticsEvent("quote_form_view", { source: "quote_form" });
    fetch("/api/quote-draft", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw Error();
        return res.json();
      })
      .then(({ draft }) => {
        setDraftReady(true);
        if (!draft) return;
        if (draft.form) setForm((current) => ({ ...current, ...draft.form }));
        if (draft.extra)
          setExtra((current) => ({ ...current, ...draft.extra }));
        if (draft.step) setStep(draft.step);
        if (draft.cleaning)
          setCleaning({
            ...initialCleaning,
            ...draft.cleaning,
            destinationConsent: false,
          });
        if (draft.cleaningSelected) setCleaningSelected(true);
        if (draft.cleaningNotes) setCleaningNotes(draft.cleaningNotes);
        const items = inventorySchema.safeParse(draft.inventory ?? []);
        if (items.success) {
          setItemNotes(
            Object.fromEntries(items.data.map((item) => [item.id, item.notes])),
          );
          setItemQuantities(
            Object.fromEntries(
              items.data
                .filter((item) => commonItems.some((i) => i.id === item.id))
                .map((i) => [i.id, i.quantity]),
            ),
          );
          setInventory(
            items.data.filter(
              (item) => !commonItems.some((i) => i.id === item.id),
            ),
          );
        }
        if (draft.calculator) {
          const c = draft.calculator;
          const bedrooms = (
            { small: "1", one: "1", two: "2", three: "3", four: "4" } as Record<
              string,
              string
            >
          )[c.homeSize];
          setForm((current) => ({
            ...current,
            bedrooms: bedrooms ?? current.bedrooms,
            movingWhat: [
              current.movingWhat,
              c.packing ? "Packing assistance requested" : "",
              c.difficultAccess ? "Difficult access: please discuss" : "",
              c.heavyItem ? "Heavy items: please discuss" : "",
              c.busyTiming
                ? "Busy timing selected in budget planning: please confirm availability"
                : "",
              "Budget planning route: " +
                (
                  {
                    local: "Local",
                    regional: "Regional",
                    "long-distance": "Long-distance, same island",
                    "inter-island": "Inter-island",
                  } as Record<string, string>
                )[c.routeType],
              c.city !== "other" ? "Budget planning city: " + c.city : "",
            ]
              .filter(Boolean)
              .join("\n"),
          }));
          trackAnalyticsEvent("calculator_to_quote", { source: "calculator" });
        }
        setDraftMessage(
          "Saved progress restored. Please check your details and confirm consent before submitting.",
        );
      })
      .catch(() =>
        setDraftMessage(
          "Saved progress could not be loaded. Reload before saving to preserve an earlier draft.",
        ),
      );
  }, []);

  const applyAddressSuggestion = (
    kind: "from" | "to",
    suggestion: AddressSuggestion,
  ) => {
    const address = addressSuggestionToValue(suggestion);
    trackQuoteFormEvent("quote_address_selected", {
      address_type: kind,
      region: suggestion.region || undefined,
    });
    setForm((prev) =>
      kind === "from"
        ? {
            ...prev,
            fromAddress: address,
            fromCity: suggestion.city,
            fromRegion: suggestion.region,
            fromPostcode: suggestion.postcode,
            fromCountry: suggestion.country,
          }
        : {
            ...prev,
            toAddress: address,
            toCity: suggestion.city,
            toRegion: suggestion.region,
            toPostcode: suggestion.postcode,
            toCountry: suggestion.country,
          },
    );
    setErrors((prev) =>
      kind === "from"
        ? {
            ...prev,
            fromAddress: undefined,
            fromCity: undefined,
            fromRegion: undefined,
            fromPostcode: undefined,
            fromCountry: undefined,
          }
        : {
            ...prev,
            toAddress: undefined,
            toCity: undefined,
            toRegion: undefined,
            toPostcode: undefined,
            toCountry: undefined,
          },
    );
  };

  const shareLocation = () => {
    trackQuoteFormEvent("quote_location_click");
    if (!navigator.geolocation) {
      setSubmitError(t("quote.error.locationUnsupported"));
      return;
    }
    setSubmitError("");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await fetch(
            `/api/address-search/reverse?lat=${encodeURIComponent(coords.latitude)}&lon=${encodeURIComponent(coords.longitude)}`,
          );
          const data: unknown = await res.json().catch(() => ({}));
          const suggestion =
            typeof data === "object" && data !== null && "suggestion" in data
              ? data.suggestion
              : null;

          if (!res.ok || !suggestion) {
            throw new Error("Location lookup failed.");
          }

          applyAddressSuggestion("from", suggestion as AddressSuggestion);
        } catch {
          setSubmitError(t("quote.error.locationLookup"));
        } finally {
          setLocating(false);
        }
      },
      () => {
        setSubmitError(t("quote.error.locationDenied"));
        setLocating(false);
      },
    );
  };

  const validateField = (k: FieldKey, value: string | boolean) => {
    const v = String(value ?? "").trim();
    if (k in fieldMeta && fieldMeta[k as keyof Form].required && !v)
      return t("quote.error.required", {
        field: fieldMeta[k as keyof Form].label,
      });
    if (k === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
      return t("quote.error.email");
    if (k === "phone" && v && v.replace(/[^\d]/g, "").length < 7)
      return t("quote.error.phone");
    if (k === "moveDate" && v) {
      const date = new Date(v);
      if (Number.isNaN(date.getTime())) return t("quote.error.moveDate");
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (date < today) return t("quote.error.moveDatePast");
    }
    if (k === "toKnownPropertyType" && !v) return t("quote.error.yesNo");
    if ((k === "fromFloor" || k === "toFloor") && !v)
      return t("quote.error.floor");
    if ((k === "fromHasLift" || k === "toHasLift") && !v)
      return t("quote.error.lift");
    if ((k === "fromStorageSize" || k === "toStorageSize") && !v)
      return t("quote.error.storageSize");
    if (k === "toBedrooms" && !v) return t("quote.error.bedrooms");
    return "";
  };

  // On long steps the first problem can sit above the visible part of the page.
  const showFirstError = () => {
    window.setTimeout(() => {
      const message = formCardRef.current?.querySelector<HTMLElement>(".text-red-600");
      if (!message) return;
      const { top, bottom } = message.getBoundingClientRect();
      if (top >= 88 && bottom <= window.innerHeight) return;
      window.scrollTo({ top: Math.max(0, top + window.scrollY - 220), behavior: "smooth" });
    }, 50);
  };

  const validateStep = (targetStep: number) => {
    const nextErrors: Errors = {};

    if (targetStep === 3) {
      const keys: Array<keyof Form> = ["name", "email", "phone"];
      for (const key of keys) {
        const err = validateField(key, form[key]);
        if (err) nextErrors[key] = err;
      }
    }

    if (targetStep === 1) {
      const keys: Array<keyof Form> = ["fromAddress"];
      for (const key of keys) {
        const err = validateField(key, form[key]);
        if (err) nextErrors[key] = err;
      }
      if (form.fromPropertyType === "Storage") {
        const err = validateField("fromStorageSize", extra.fromStorageSize);
        if (err) nextErrors.fromStorageSize = err;
      } else {
        if (!form.bedrooms) nextErrors.bedrooms = t("quote.error.bedrooms");
        if (form.fromPropertyType === "Apartment") {
          const floorErr = validateField("fromFloor", extra.fromFloor);
          if (floorErr) nextErrors.fromFloor = floorErr;
          const liftErr = validateField("fromHasLift", extra.fromHasLift);
          if (liftErr) nextErrors.fromHasLift = liftErr;
        }
      }
    }

    if (targetStep === 2) {
      const keys: Array<keyof Form> = ["toAddress", "moveDate"];
      for (const key of keys) {
        const err = validateField(key, form[key]);
        if (err) nextErrors[key] = err;
      }

      const knowErr = validateField(
        "toKnownPropertyType",
        extra.toKnownPropertyType,
      );
      if (knowErr) nextErrors.toKnownPropertyType = knowErr;

      if (extra.toKnownPropertyType === "yes") {
        if (!form.toPropertyType)
          nextErrors.toPropertyType = t("quote.error.toPropertyType");
        if (form.toPropertyType === "Storage") {
          const storageErr = validateField(
            "toStorageSize",
            extra.toStorageSize,
          );
          if (storageErr) nextErrors.toStorageSize = storageErr;
        } else if (form.toPropertyType === "Apartment") {
          const bErr = validateField("toBedrooms", extra.toBedrooms);
          if (bErr) nextErrors.toBedrooms = bErr;
          const floorErr = validateField("toFloor", extra.toFloor);
          if (floorErr) nextErrors.toFloor = floorErr;
          const liftErr = validateField("toHasLift", extra.toHasLift);
          if (liftErr) nextErrors.toHasLift = liftErr;
        } else if (form.toPropertyType === "House") {
          const bErr = validateField("toBedrooms", extra.toBedrooms);
          if (bErr) nextErrors.toBedrooms = bErr;
        }
      }
    }

    setErrors((prev) => ({ ...prev, ...nextErrors }));
    const valid = Object.keys(nextErrors).length === 0;
    if (!valid) showFirstError();
    return valid;
  };

  const goNext = () => {
    const currentStep = step;
    if (!validateStep(currentStep)) {
      trackQuoteFormEvent("quote_step_validation_error", {
        step_number: currentStep,
      });
      return;
    }

    trackQuoteFormEvent("quote_step_complete", {
      step_number: currentStep,
    });
    transitionToStep(Math.min(3, currentStep + 1));
  };

  useEffect(() => {
    if (step !== 3 || cleaningOptionViewedRef.current) return;
    cleaningOptionViewedRef.current = true;
    trackAnalyticsEvent("cleaning_quote_option_viewed", {
      source: "quote_form",
      step: 3,
      language: locale,
      region: form.fromRegion || undefined,
      property_type: form.fromPropertyType,
    });
  }, [form.fromPropertyType, form.fromRegion, locale, step]);

  useEffect(() => {
    if (cleaningInfoOpen && !cleaningInfoWasOpenRef.current) {
      trackAnalyticsEvent("cleaning_quote_info_opened", {
        source: "quote_form",
        step: 3,
        language: locale,
      });
    }

    cleaningInfoWasOpenRef.current = cleaningInfoOpen;
  }, [cleaningInfoOpen, locale]);

  useEffect(() => {
    if (!cleaningInfoOpen) return;

    const closeInfo = () => {
      setCleaningInfoPinned(false);
      setCleaningInfoHovered(false);
      setCleaningInfoDismissed(true);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (cleaningInfoRef.current?.contains(event.target as Node)) return;
      closeInfo();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeInfo();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [cleaningInfoOpen]);

  const fullInventory: InventoryItem[] = [
    ...commonItems
      .filter((item) => (itemQuantities[item.id] ?? 0) > 0)
      .map((item) => ({
        id: item.id,
        label: item.label,
        room: item.room,
        quantity: itemQuantities[item.id],
        notes: itemNotes[item.id] ?? "",
      })),
    ...inventory,
  ];
  const saveDraft = async (clear = false) => {
    setSavingDraft(true);
    try {
      const res = await fetch("/api/quote-draft", {
        method: clear ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        ...(!clear
          ? {
              body: JSON.stringify({
                form,
                extra,
                step,
                inventory: fullInventory,
                cleaningSelected,
                cleaningNotes,
                cleaning: { ...cleaning, destinationConsent: undefined },
              }),
            }
          : {}),
      });
      if (!res.ok) throw Error();
      setDraftMessage(
        clear
          ? "Saved copy cleared. Your current entries remain until you leave this page."
          : "Progress saved securely for 7 days on this browser.",
      );
    } catch {
      setDraftMessage("Your progress could not be saved. Please try again.");
    } finally {
      setSavingDraft(false);
    }
  };
  const submit = async () => {
    if (submittingRef.current) return;
    trackQuoteFormEvent("quote_submit_attempt", {
      selected_items_count: Object.values(itemQuantities).filter(
        (qty) => qty > 0,
      ).length,
      date_flexible: form.dateFlexible,
      cleaning_selected: cleaningSelected,
    });

    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      setSubmitError(t("quote.error.fixFields"));
      trackQuoteFormEvent("quote_submit_validation_error");
      return;
    }
    if (!sharingConsent) {
      setSubmitError(
        cleaningSelected
          ? t("quote.error.consentBoth")
          : t("quote.error.consentMovers"),
      );
      trackQuoteFormEvent("quote_submit_consent_missing");
      return;
    }
    if (cleaningSelected) {
      const result = cleaningDetailsSchema.safeParse(cleaning);
      if (!result.success) {
        setSubmitError(result.error.issues[0].message);
        return;
      }
      if (
        cleaning.location === "MOVE_IN" &&
        extra.toKnownPropertyType !== "yes"
      ) {
        setSubmitError(
          "Confirm the destination property details in step 2 for move-in cleaning.",
        );
        return;
      }
    }
    submittingRef.current = true;
    setSubmitError("");
    setLoading(true);
    try {
      const normalizedToPropertyType =
        extra.toKnownPropertyType === "no" ? "Unknown" : form.toPropertyType;
      const meta = {
        currentProperty: {
          type: form.fromPropertyType,
          bedrooms: form.fromPropertyType === "Storage" ? null : form.bedrooms,
          floor: form.fromPropertyType === "Apartment" ? extra.fromFloor : null,
          hasLift:
            form.fromPropertyType === "Apartment" ? extra.fromHasLift : null,
          storageSize:
            form.fromPropertyType === "Storage" ? extra.fromStorageSize : null,
        },
        destinationProperty: {
          knownType: extra.toKnownPropertyType,
          type: normalizedToPropertyType,
          bedrooms:
            normalizedToPropertyType === "Storage" ||
            normalizedToPropertyType === "Unknown"
              ? null
              : extra.toBedrooms,
          floor:
            normalizedToPropertyType === "Apartment" ? extra.toFloor : null,
          hasLift:
            normalizedToPropertyType === "Apartment" ? extra.toHasLift : null,
          storageSize:
            normalizedToPropertyType === "Storage" ? extra.toStorageSize : null,
        },
        selectedItems: commonItems
          .filter((item) => (itemQuantities[item.id] ?? 0) > 0)
          .map((item) => ({ item: item.label, qty: itemQuantities[item.id] })),
        attribution: attributionRef.current,
      };

      const payload = {
        ...form,
        clientRequestId:
          clientRequestIdRef.current ??
          (clientRequestIdRef.current = createClientRequestId()),
        locale,
        cleaningSelected,
        cleaningDetails: cleaningSelected ? cleaning : undefined,
        inventory: fullInventory,
        toBedrooms: extra.toBedrooms || null,
        cleaningNotes: cleaningSelected
          ? cleaningNotes.trim() || undefined
          : undefined,
        sharingConsent,
        recruitmentSharingAllowed,
        // Keep locality separate from the free-form street address. Cleaner
        // previews must never treat a manually entered address as a city.
        fromCity: form.fromCity.trim() || "Not provided",
        fromRegion: form.fromRegion.trim() || "Not provided",
        fromPostcode: form.fromPostcode.trim() || "Not provided",
        toCity: form.toCity.trim() || "Not provided",
        toRegion: form.toRegion.trim() || "Not provided",
        toPostcode: form.toPostcode.trim() || "Not provided",
        movingWhat: form.movingWhat.trim(),
        toPropertyType: normalizedToPropertyType,
        moveDate: form.moveDate.trim() ? form.moveDate : null,
        transcriptFields: meta,
      };
      const res = await fetch("/api/quote-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = (await res.json().catch(() => null)) as {
          id?: string;
        } | null;
        await fetch("/api/quote-draft", { method: "DELETE" }).catch(
          () => undefined,
        );
        if (fullInventory.length)
          trackQuoteFormEvent("inventory_used_in_quote");
        trackQuoteFormEvent("quote_submit_success", {
          request_created: Boolean(data?.id),
          from_region: form.fromRegion || undefined,
          to_region: form.toRegion || undefined,
          cleaning_selected: cleaningSelected,
        });
        if (cleaningSelected) {
          trackQuoteFormEvent("cleaning_quote_submitted", {
            region: form.fromRegion || undefined,
            property_type: form.fromPropertyType,
          });
        }
        router.push("/thank-you");
        return;
      }

      const contentType = res.headers.get("content-type") || "";
      let serverError = "";
      if (contentType.includes("application/json")) {
        const data = await res.json().catch(() => ({}));
        serverError = typeof data?.error === "string" ? data.error : "";
      } else {
        serverError = await res.text().catch(() => "");
      }

      if (res.status === 400) {
        setSubmitError(serverError || t("quote.error.serverValidation"));
      } else if (res.status === 429) {
        setSubmitError(t("quote.error.rateLimit"));
      } else {
        setSubmitError(serverError || t("quote.error.submit"));
      }
      trackQuoteFormEvent("quote_submit_error", {
        status_code: res.status,
      });
    } catch {
      setSubmitError(t("quote.error.network"));
      trackQuoteFormEvent("quote_submit_error", {
        status_code: "network",
      });
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  const updateItemQty = (itemId: string, nextQty: number) => {
    const safeQty = Math.min(MAX_ITEM_QTY, Math.max(0, Math.floor(nextQty)));
    trackQuoteFormEvent("quote_items_updated", {
      item_id: itemId,
      quantity: safeQty,
    });
    setItemQuantities((prev) => {
      if (safeQty <= 0) {
        const rest = Object.fromEntries(
          Object.entries(prev).filter(([key]) => key !== itemId),
        ) as Record<string, number>;
        return rest;
      }
      return { ...prev, [itemId]: safeQty };
    });
  };

  const syncManualItemsWithSelections = (
    quantities: Record<string, number>,
  ) => {
    const selectedLines = commonItems
      .map((item) => ({ item, qty: quantities[item.id] ?? 0 }))
      .filter(({ qty }) => qty > 0)
      .map(({ item, qty }) => `${item.label} x${qty}`);

    const selectedLineMatcher = new RegExp(
      `^(${commonItems.map((item) => item.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\s+x\\d+\\s*$`,
    );

    const customLines = form.movingWhat
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !selectedLineMatcher.test(line));

    const nextText = [...selectedLines, ...customLines].join("\n");
    update("movingWhat", nextText);
  };

  useEffect(() => {
    syncManualItemsWithSelections(itemQuantities);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemQuantities]);

  const transitionToStep = (nextStep: number) => {
    trackQuoteFormEvent("quote_step_view", {
      step_number: nextStep,
      step_name: steps[nextStep - 1]?.label,
    });
    setStep(nextStep);
    window.requestAnimationFrame(() => {
      const target = formCardRef.current;
      if (!target) return;

      // Leave room for the sticky site header so the progress bar stays visible.
      const top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
  };

  const formatDateLabel = (isoDate: string) => {
    if (!isoDate) return t("quote.date.select");
    const d = new Date(`${isoDate}T00:00:00`);
    return d.toLocaleDateString(locale, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const toIso = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const todayIso = toIso(new Date());
  const openDatePicker = () => {
    const base = form.moveDate
      ? new Date(`${form.moveDate}T00:00:00`)
      : new Date();
    setCalendarMonth(base.getMonth());
    setCalendarYear(base.getFullYear());
    setDraftMoveDate(form.moveDate || "");
    setIsDatePickerOpen(true);
  };

  const changeCalendarMonth = (delta: number) => {
    const next = new Date(calendarYear, calendarMonth + delta, 1);
    setCalendarMonth(next.getMonth());
    setCalendarYear(next.getFullYear());
  };

  const buildCalendarDays = () => {
    const firstDay = new Date(calendarYear, calendarMonth, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    const cells: Array<{
      iso: string;
      day: number;
      inMonth: boolean;
      disabled: boolean;
    }> = [];

    for (let i = 0; i < startWeekday; i++) {
      const d = new Date(calendarYear, calendarMonth, i - startWeekday + 1);
      cells.push({
        iso: toIso(d),
        day: d.getDate(),
        inMonth: false,
        disabled: true,
      });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(calendarYear, calendarMonth, day);
      const iso = toIso(d);
      cells.push({ iso, day, inMonth: true, disabled: iso < todayIso });
    }
    while (cells.length % 7 !== 0) {
      const d = new Date(
        calendarYear,
        calendarMonth + 1,
        cells.length - (startWeekday + daysInMonth) + 1,
      );
      cells.push({
        iso: toIso(d),
        day: d.getDate(),
        inMonth: false,
        disabled: true,
      });
    }
    return cells;
  };

  const calendarCells = buildCalendarDays();
  const closeDatePicker = () => setIsDatePickerOpen(false);

  useEffect(() => {
    if (!isDatePickerOpen) return;

    const onDocClick = (event: MouseEvent) => {
      if (!datePickerRef.current) return;
      const target = event.target as Node;
      if (!datePickerRef.current.contains(target)) {
        setIsDatePickerOpen(false);
      }
    };

    const onDocKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsDatePickerOpen(false);
    };

    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onDocKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onDocKeyDown);
    };
  }, [isDatePickerOpen]);

  const startEditingItemQty = (itemId: string) => {
    const currentQty = itemQuantities[itemId] ?? 1;
    setEditingItemId(itemId);
    setDraftItemQty(String(currentQty));
  };

  const commitItemQty = (itemId: string) => {
    if (editingItemId !== itemId) return;
    const parsed = Number.parseInt(draftItemQty, 10);
    if (Number.isNaN(parsed)) {
      setEditingItemId(null);
      return;
    }
    const clamped = Math.min(MAX_ITEM_QTY, Math.max(1, parsed));
    updateItemQty(itemId, clamped);
    setEditingItemId(null);
  };

  const PropertyCards = ({
    value,
    onSelect,
  }: {
    value: string;
    onSelect: (next: PropertyType) => void;
  }) => (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {propertyOptions.map(({ label, image }) => {
        const active = value === label;
        const imageClass =
          label === "Apartment"
            ? "mx-auto h-16 w-16 object-contain scale-110 sm:h-24 sm:w-24 sm:scale-125"
            : "mx-auto h-16 w-16 object-contain sm:h-24 sm:w-24";
        return (
          <button
            key={label}
            type="button"
            aria-pressed={active}
            className={`rounded-2xl border-[1.5px] p-2.5 text-center transition sm:p-5 ${active ? "border-brand-teal bg-[#eef6f5]" : "border-[#dbe3ee] bg-white hover:border-[#c3cfdf]"}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onSelect(label)}
          >
            <Image
              src={image}
              alt={t(`quote.property.${label.toLowerCase()}`)}
              width={96}
              height={96}
              className={imageClass}
            />
            <span className="mt-1.5 block text-sm font-bold text-ink sm:mt-2">
              {t(`quote.property.${label.toLowerCase()}`)}
            </span>
          </button>
        );
      })}
    </div>
  );

  const BedroomsSelector = ({
    value,
    onSelect,
    error,
  }: {
    value: string;
    onSelect: (next: string) => void;
    error?: string;
  }) => (
    <div>
      <p className="field-label mb-2">{t("quote.field.bedrooms")}</p>
      <div className="flex flex-wrap gap-2">
        {bedroomOptions.map((b) => (
          <button
            key={b}
            type="button"
            aria-pressed={value === b}
            className={`min-h-11 min-w-12 rounded-full border-[1.5px] px-4 py-2 text-base font-bold transition ${value === b ? "border-brand-teal bg-[#eef6f5] text-ink" : "border-[#dbe3ee] bg-white text-slate-600 hover:border-[#c3cfdf]"}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onSelect(b)}
          >
            {b}
          </button>
        ))}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );

  return (
    <div className="hero-wash min-h-screen py-8 text-ink sm:py-12">
      <div className="marketing-shell relative">
        <div className="mb-6 max-w-3xl sm:mb-8">
          <p className="eyebrow">{t("quote.eyebrow")}</p>
          <h1 className="mt-3 max-w-2xl text-[clamp(1.75rem,3.6vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink [text-wrap:balance]">
            {t("quote.title")}
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-600">
            {t("quote.intro")}
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5">
            {(cleaningSelected
              ? [
                  t("quote.trust.free"),
                  t("quote.trust.providers"),
                  t("quote.trust.noObligation"),
                ]
              : [
                  t("quote.trust.free"),
                  t("quote.trust.movers"),
                  t("quote.trust.noObligation"),
                ]
            ).map((note) => (
              <li key={note} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Check aria-hidden="true" className="h-4 w-4 text-brand-teal" strokeWidth={2.6} />
                {note}
              </li>
            ))}
          </ul>
        </div>
        {cleaningIntent && (
          <p className="notice notice-info mb-5 max-w-3xl">
            Moving &amp; cleaning: start with your moving details, then choose
            optional cleaning in step 3. Cleaning is only requested if you
            select it.
          </p>
        )}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-8">
        <div
          ref={formCardRef}
          className="min-w-0 rounded-3xl border border-slate-200/80 bg-white p-5 text-ink shadow-lift sm:p-8"
        >
          <div className="mb-5 sm:mb-7">
            <div className="mb-2 flex items-center justify-between text-sm font-bold text-slate-600">
              <span>{t("quote.progress")}</span>
              <span>
                {steps[step - 1].label} · Step {step} of 3
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Quote request progress"
              aria-valuemin={1}
              aria-valuemax={3}
              aria-valuenow={step}
              className="h-2 overflow-hidden rounded-full bg-slate-200"
            >
              <div
                className="h-full rounded-full bg-brand-teal transition-[width] duration-300"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {steps.map((item) => (
                <div key={item.number} className="flex items-start gap-2">
                  <span
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold transition-colors ${
                      step >= item.number
                        ? "bg-ink text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {item.number}
                  </span>
                  <span
                    className={`hidden text-xs sm:block ${step >= item.number ? "text-ink" : "text-slate-500"}`}
                  >
                    <span className="block text-sm font-bold">{item.label}</span>
                    <span className="mt-0.5 block font-normal normal-case tracking-normal">
                      {item.summary}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="panel-title">
                  {t("quote.contact.title")}
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {t("quote.contact.support")}
                </p>
              </div>
              <p className="rounded-2xl bg-brand-mist p-4 text-sm leading-6 text-slate-600">
                Requesting quotes is free and accepting an offer is optional.
                Suitable providers may contact you directly by phone or email.
                Responses depend on coverage and availability. Review what is
                shared before you submit.
              </p>
              {(["name", "email", "phone"] as const).map((k) => (
                <label key={k} className="block">
                  <span className="field-label mb-2">
                    {fieldMeta[k].label}
                  </span>
                  <input
                    className={`${fieldClass} ${errors[k] ? "border-red-500 focus:border-red-400 focus:ring-red-100" : ""}`}
                    placeholder={fieldMeta[k].placeholder}
                    aria-invalid={Boolean(errors[k])}
                    aria-describedby={
                      errors[k] ? "quote-error-" + k : undefined
                    }
                    autoComplete={
                      k === "name" ? "name" : k === "email" ? "email" : "tel"
                    }
                    type={fieldMeta[k].type ?? "text"}
                    value={form[k]}
                    onChange={(e) => update(k, e.target.value)}
                  />
                  {errors[k] && (
                    <span className="mt-1 block text-sm text-red-600">
                      {errors[k]}
                    </span>
                  )}
                </label>
              ))}
              <section
                className={`rounded-2xl border px-4 py-4 transition-colors sm:px-5 ${
                  cleaningSelected
                    ? "border-brand-teal/50 bg-[#eef6f5]"
                    : "border-slate-200 bg-white"
                }`}
                aria-labelledby={`${cleaningInfoId}-heading`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        id={`${cleaningInfoId}-heading`}
                        className="text-base font-extrabold text-ink"
                      >
                        Need your old or new place cleaned too?
                      </h3>
                      <span className="rounded-full bg-brand-cream px-2.5 py-0.5 text-xs font-bold text-ink">
                        {t("quote.cleaning.optional")}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Add optional cleaning for the property you choose, without
                      filling out another form.
                    </p>
                  </div>

                  <div
                    ref={cleaningInfoRef}
                    className="relative shrink-0"
                    onMouseEnter={() => {
                      setCleaningInfoDismissed(false);
                      setCleaningInfoHovered(true);
                    }}
                    onMouseLeave={() => setCleaningInfoHovered(false)}
                    onFocusCapture={() => {
                      setCleaningInfoDismissed(false);
                      setCleaningInfoFocused(true);
                    }}
                    onBlurCapture={(event) => {
                      if (
                        !event.currentTarget.contains(
                          event.relatedTarget as Node | null,
                        )
                      ) {
                        setCleaningInfoFocused(false);
                      }
                    }}
                  >
                    <button
                      type="button"
                      aria-label={t("quote.cleaning.infoLabel")}
                      aria-expanded={cleaningInfoOpen}
                      aria-controls={cleaningInfoId}
                      aria-describedby={`${cleaningInfoId}-description`}
                      onClick={() => {
                        if (cleaningInfoPinned) {
                          setCleaningInfoPinned(false);
                          setCleaningInfoDismissed(true);
                        } else {
                          setCleaningInfoDismissed(false);
                          setCleaningInfoPinned(true);
                        }
                      }}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-brand-blue transition hover:border-brand-teal hover:bg-brand-mist"
                    >
                      <Info className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span
                      id={`${cleaningInfoId}-description`}
                      className="sr-only"
                    >
                      {t("quote.cleaning.info")}
                    </span>
                    {cleaningInfoOpen ? (
                      <div
                        id={cleaningInfoId}
                        role="tooltip"
                        className="absolute right-0 top-full z-50 mt-2 max-h-[min(24rem,calc(100svh-6rem))] w-[min(22rem,calc(100vw-3rem))] overflow-y-auto rounded-2xl bg-ink p-4 text-sm font-normal leading-6 text-slate-100 shadow-[0_20px_45px_-20px_rgba(2,6,23,0.75)]"
                      >
                        {t("quote.cleaning.info")}
                      </div>
                    ) : null}
                  </div>
                </div>

                <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  <input
                    className="mt-0.5 h-5 w-5 shrink-0 accent-brand-tealDeep"
                    type="checkbox"
                    checked={cleaningSelected}
                    onChange={(event) => {
                      const selected = event.target.checked;
                      setCleaningSelected(selected);
                      if (!selected) setCleaningNotesExpanded(false);
                      if (selected && sharingConsent) setSharingConsent(false);
                      trackQuoteFormEvent(
                        selected
                          ? "cleaning_quote_opt_in"
                          : "cleaning_quote_opt_out",
                        {
                          region: form.fromRegion || undefined,
                          property_type: form.fromPropertyType,
                        },
                      );
                      trackQuoteFormEvent("cleaning_quote_selected", {
                        cleaning_selected: selected,
                        region: form.fromRegion || undefined,
                        property_type: form.fromPropertyType,
                      });
                    }}
                  />
                  <span>
                    <span className="block text-sm font-bold text-ink">
                      Also send me cleaning quotes for my selected property
                    </span>
                    <span className="mt-1 block text-sm leading-6 text-slate-600">
                      {t("quote.cleaning.freeSupport")}
                    </span>
                  </span>
                </label>

                {cleaningSelected && (
                  <CleaningOptions value={cleaning} onChange={setCleaning} />
                )}
                {cleaningSelected ? (
                  <div className="mt-3">
                    <button
                      type="button"
                      aria-expanded={cleaningNotesExpanded}
                      aria-controls={cleaningNotesId}
                      onClick={() => {
                        const nextExpanded = !cleaningNotesExpanded;
                        setCleaningNotesExpanded(nextExpanded);
                        if (nextExpanded) {
                          trackQuoteFormEvent("cleaning_notes_expanded", {
                            region: form.fromRegion || undefined,
                            property_type: form.fromPropertyType,
                          });
                        }
                      }}
                      className="inline-flex min-h-10 items-center rounded-xl px-2 text-sm font-semibold text-brand-tealDeep underline underline-offset-4 transition hover:text-ink"
                    >
                      {cleaningNotesExpanded
                        ? t("quote.cleaning.hideNotes")
                        : t("quote.cleaning.addNotes")}
                    </button>
                    <div
                      aria-hidden={!cleaningNotesExpanded}
                      className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ${
                        cleaningNotesExpanded
                          ? "mt-2 grid-rows-[1fr] opacity-100"
                          : "mt-0 grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <label
                          id={cleaningNotesId}
                          className="block rounded-2xl bg-white p-3"
                        >
                          <span className="field-label mb-2">
                            {t("quote.cleaning.notesLabel")}
                          </span>
                          <textarea
                            className={fieldClass}
                            rows={4}
                            maxLength={MAX_CLEANING_NOTES_LENGTH}
                            disabled={!cleaningNotesExpanded}
                            value={cleaningNotes}
                            onChange={(event) =>
                              setCleaningNotes(
                                event.target.value.slice(
                                  0,
                                  MAX_CLEANING_NOTES_LENGTH,
                                ),
                              )
                            }
                            placeholder={t("quote.cleaning.notesPlaceholder")}
                          />
                          <span className="mt-1 block text-right text-xs text-slate-500">
                            {formatNumber(cleaningNotes.length)}/
                            {formatNumber(MAX_CLEANING_NOTES_LENGTH)}
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                ) : null}
              </section>
              <label className="flex items-start gap-3 rounded-2xl bg-brand-mist px-4 py-4">
                <input
                  className="mt-0.5 h-5 w-5 shrink-0 accent-brand-tealDeep"
                  type="checkbox"
                  checked={sharingConsent}
                  onChange={(event) => {
                    setSharingConsent(event.target.checked);
                    if (event.target.checked) setSubmitError("");
                  }}
                />
                <span>
                  <span className="block text-sm font-bold text-ink">
                    {cleaningSelected
                      ? t("quote.consent.both")
                      : t("quote.consent.movers")}
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-slate-600">
                    {t("quote.consent.support")}
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-3 rounded-2xl bg-brand-mist px-4 py-4">
                <input
                  type="checkbox"
                  className="mt-0.5 h-5 w-5 shrink-0 accent-brand-tealDeep"
                  checked={recruitmentSharingAllowed}
                  onChange={(event) =>
                    setRecruitmentSharingAllowed(event.target.checked)
                  }
                />
                <span className="text-sm leading-6 text-slate-600">
                  Optional: allow Match &apos;n Move to invite relevant moving
                  companies by sharing your name, phone number, email, pickup
                  and destination addresses, moving date and property details
                  so they can contact you directly about your move.{" "}
                  <a
                    className="underline"
                    href="/privacy"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Privacy details
                  </a>
                </span>
              </label>
              {submitError && (
                <p role="alert" className="notice notice-error">{submitError}</p>
              )}
              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  className={secondaryButtonClass}
                  onClick={() => transitionToStep(2)}
                >
                  {t("quote.back")}
                </button>
                <button
                  onClick={submit}
                  disabled={loading}
                  className={`${primaryButtonClass} disabled:cursor-not-allowed disabled:opacity-70`}
                >
                  {loading ? t("quote.submitting") : t("quote.submit")}
                </button>
              </div>
            </div>
          )}
          {step === 1 && (
            <div className="grid gap-4">
              <div>
                <h2 className="panel-title">
                  {t("quote.pickup.title")}
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {t("quote.pickup.support")}
                </p>
              </div>
              <PropertyCards
                value={form.fromPropertyType}
                onSelect={(next) => {
                  update("fromPropertyType", next);
                  if (next === "Storage") update("bedrooms", "1");
                }}
              />
              {form.fromPropertyType !== "Storage" && (
                <BedroomsSelector
                  value={form.bedrooms}
                  onSelect={(next) => update("bedrooms", next)}
                  error={errors.bedrooms}
                />
              )}
              {form.fromPropertyType === "Apartment" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="field-label mb-2">
                      {t("quote.field.floor")}
                    </span>
                    <input
                      className={`${fieldClass} ${errors.fromFloor ? "border-red-500 focus:border-red-400 focus:ring-red-100" : ""}`}
                      placeholder={t("quote.placeholder.floor", { floor: 3 })}
                      value={extra.fromFloor}
                      onChange={(e) => updateExtra("fromFloor", e.target.value)}
                    />
                    {errors.fromFloor && (
                      <span className="mt-1 block text-sm text-red-600">
                        {errors.fromFloor}
                      </span>
                    )}
                  </label>
                  <label className="block">
                    <span className="field-label mb-2">
                      {t("quote.field.lift")}
                    </span>
                    <select
                      className={`${selectClass} ${errors.fromHasLift ? "border-red-500 focus:border-red-400 focus:ring-red-100" : ""}`}
                      value={extra.fromHasLift}
                      onChange={(e) =>
                        updateExtra(
                          "fromHasLift",
                          e.target.value as "yes" | "no",
                        )
                      }
                    >
                      <option value="">{t("quote.select")}</option>
                      <option value="yes">{t("quote.yes")}</option>
                      <option value="no">{t("quote.no")}</option>
                    </select>
                    {errors.fromHasLift && (
                      <span className="mt-1 block text-sm text-red-600">
                        {errors.fromHasLift}
                      </span>
                    )}
                  </label>
                </div>
              )}
              {form.fromPropertyType === "Storage" && (
                <label className="block">
                  <span className="field-label mb-2">
                    {t("quote.field.storageSize")}
                  </span>
                  <select
                    className={`${selectClass} ${errors.fromStorageSize ? "border-red-500 focus:border-red-400 focus:ring-red-100" : ""}`}
                    value={extra.fromStorageSize}
                    onChange={(e) =>
                      updateExtra("fromStorageSize", e.target.value)
                    }
                  >
                    <option value="">{t("quote.select")}</option>
                    {storageOptions.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                  {errors.fromStorageSize && (
                    <span className="mt-1 block text-sm text-red-600">
                      {errors.fromStorageSize}
                    </span>
                  )}
                </label>
              )}
              <AddressAutocomplete
                label={fieldMeta.fromAddress.label}
                placeholder={fieldMeta.fromAddress.placeholder}
                value={form.fromAddress}
                onChange={(value) => update("fromAddress", value)}
                onSelect={(suggestion) =>
                  applyAddressSuggestion("from", suggestion)
                }
                error={errors.fromAddress}
                labelClassName="field-label mb-2"
              />
              <button
                type="button"
                onClick={shareLocation}
                disabled={locating}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border-[1.5px] border-[#dbe3ee] bg-white px-4 py-2 text-sm font-bold text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit"
              >
                {locating
                  ? t("quote.location.detecting")
                  : t("quote.location.use")}
              </button>
              <p className="text-xs leading-5 text-slate-500">
                {t("quote.pickup.addressSupport")}
              </p>
              <button className={primaryButtonClass} onClick={goNext}>
                {t("quote.continue.destination")}
              </button>
            </div>
          )}
          {step === 2 && (
            <div className="grid gap-4">
              <div>
                <h2 className="panel-title">
                  {t("quote.destination.title")}
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {t("quote.destination.support")}
                </p>
              </div>
              <div className="rounded-2xl bg-brand-mist p-4">
                <p className="font-bold">
                  {t("quote.destination.knownProperty")}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:flex">
                  <button
                    type="button"
                    className={`min-h-11 rounded-xl border-[1.5px] px-5 py-2 text-sm font-bold transition ${extra.toKnownPropertyType === "yes" ? "border-ink bg-ink text-white" : "border-[#dbe3ee] bg-white text-ink hover:border-ink"}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      updateExtra("toKnownPropertyType", "yes");
                      if (form.toPropertyType === "Unknown")
                        update("toPropertyType", "House");
                    }}
                  >
                    {t("quote.yes")}
                  </button>
                  <button
                    type="button"
                    className={`min-h-11 rounded-xl border-[1.5px] px-5 py-2 text-sm font-bold transition ${extra.toKnownPropertyType === "no" ? "border-ink bg-ink text-white" : "border-[#dbe3ee] bg-white text-ink hover:border-ink"}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      updateExtra("toKnownPropertyType", "no");
                      update("toPropertyType", "Unknown");
                    }}
                  >
                    {t("quote.no")}
                  </button>
                </div>
                {errors.toKnownPropertyType && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.toKnownPropertyType}
                  </p>
                )}
              </div>
              {extra.toKnownPropertyType === "yes" && (
                <>
                  <PropertyCards
                    value={form.toPropertyType}
                    onSelect={(next) => update("toPropertyType", next)}
                  />
                  {errors.toPropertyType && (
                    <p className="text-sm text-red-600">
                      {errors.toPropertyType}
                    </p>
                  )}
                  {form.toPropertyType === "Apartment" && (
                    <div className="grid gap-4">
                      <BedroomsSelector
                        value={extra.toBedrooms}
                        onSelect={(next) => updateExtra("toBedrooms", next)}
                        error={errors.toBedrooms}
                      />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block">
                          <span className="field-label mb-2">
                            {t("quote.field.floor")}
                          </span>
                          <input
                            className={`${fieldClass} ${errors.toFloor ? "border-red-500 focus:border-red-400 focus:ring-red-100" : ""}`}
                            placeholder={t("quote.placeholder.floor", {
                              floor: 2,
                            })}
                            value={extra.toFloor}
                            onChange={(e) =>
                              updateExtra("toFloor", e.target.value)
                            }
                          />
                          {errors.toFloor && (
                            <span className="mt-1 block text-sm text-red-600">
                              {errors.toFloor}
                            </span>
                          )}
                        </label>
                        <label className="block">
                          <span className="field-label mb-2">
                            {t("quote.field.lift")}
                          </span>
                          <select
                            className={`${selectClass} ${errors.toHasLift ? "border-red-500 focus:border-red-400 focus:ring-red-100" : ""}`}
                            value={extra.toHasLift}
                            onChange={(e) =>
                              updateExtra(
                                "toHasLift",
                                e.target.value as "yes" | "no",
                              )
                            }
                          >
                            <option value="">{t("quote.select")}</option>
                            <option value="yes">{t("quote.yes")}</option>
                            <option value="no">{t("quote.no")}</option>
                          </select>
                          {errors.toHasLift && (
                            <span className="mt-1 block text-sm text-red-600">
                              {errors.toHasLift}
                            </span>
                          )}
                        </label>
                      </div>
                    </div>
                  )}
                  {form.toPropertyType === "House" && (
                    <BedroomsSelector
                      value={extra.toBedrooms}
                      onSelect={(next) => updateExtra("toBedrooms", next)}
                      error={errors.toBedrooms}
                    />
                  )}
                  {form.toPropertyType === "Storage" && (
                    <label className="block">
                      <span className="field-label mb-2">
                        {t("quote.field.storageSize")}
                      </span>
                      <select
                        className={`${selectClass} ${errors.toStorageSize ? "border-red-500 focus:border-red-400 focus:ring-red-100" : ""}`}
                        value={extra.toStorageSize}
                        onChange={(e) =>
                          updateExtra("toStorageSize", e.target.value)
                        }
                      >
                        <option value="">{t("quote.select")}</option>
                        {storageOptions.map((size) => (
                          <option key={size} value={size}>
                            {size}
                          </option>
                        ))}
                      </select>
                      {errors.toStorageSize && (
                        <span className="mt-1 block text-sm text-red-600">
                          {errors.toStorageSize}
                        </span>
                      )}
                    </label>
                  )}
                </>
              )}
              <AddressAutocomplete
                label={fieldMeta.toAddress.label}
                placeholder={fieldMeta.toAddress.placeholder}
                value={form.toAddress}
                onChange={(value) => update("toAddress", value)}
                onSelect={(suggestion) =>
                  applyAddressSuggestion("to", suggestion)
                }
                error={errors.toAddress}
                labelClassName="field-label mb-2"
              />
              <p className="text-xs leading-5 text-slate-500">
                {t("quote.destination.addressSupport")}
              </p>
              <div className="block">
                <span className="field-label mb-2">
                  {fieldMeta.moveDate.label}
                </span>
                <div className="relative" ref={datePickerRef}>
                  <button
                    type="button"
                    onClick={openDatePicker}
                    className={`field flex items-center justify-between gap-3 text-left ${errors.moveDate ? "border-red-500" : ""}`}
                  >
                    <span className="inline-flex items-center gap-2 text-slate-700">
                      <CalendarDays className="h-4 w-4 text-brand-blue" />
                      <span
                        className={
                          form.moveDate ? "text-slate-800" : "text-slate-500"
                        }
                      >
                        {formatDateLabel(form.moveDate)}
                      </span>
                    </span>
                    <span className="text-sm font-bold text-brand-tealDeep">
                      {form.moveDate
                        ? t("quote.date.change")
                        : t("quote.date.pick")}
                    </span>
                  </button>
                  {isDatePickerOpen && (
                    <div
                      className="absolute left-1/2 z-40 mt-2 w-[min(320px,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_20px_40px_-20px_rgba(2,6,23,0.5)] sm:left-0 sm:w-[320px] sm:translate-x-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50"
                          aria-label="Previous month"
                          onClick={() => changeCalendarMonth(-1)}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <div className="flex items-center gap-2">
                          <select
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700"
                            value={calendarMonth}
                            onChange={(e) =>
                              setCalendarMonth(Number(e.target.value))
                            }
                          >
                            {monthNames.map((m, idx) => (
                              <option key={m} value={idx}>
                                {m}
                              </option>
                            ))}
                          </select>
                          <select
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700"
                            value={calendarYear}
                            onChange={(e) =>
                              setCalendarYear(Number(e.target.value))
                            }
                          >
                            {Array.from({ length: 6 }).map((_, i) => {
                              const y = new Date().getFullYear() + i;
                              return (
                                <option key={y} value={y}>
                                  {y}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50"
                          aria-label="Next month"
                          onClick={() => changeCalendarMonth(1)}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mb-1 grid grid-cols-7 gap-1">
                        {dayLabels.map((d) => (
                          <span
                            key={d}
                            className="text-center text-[11px] font-semibold text-slate-400"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-1">
                        {calendarCells.map((cell) => {
                          const selected = draftMoveDate === cell.iso;
                          return (
                            <button
                              key={cell.iso}
                              type="button"
                              disabled={cell.disabled}
                              onClick={() => setDraftMoveDate(cell.iso)}
                              className={`h-10 rounded-lg text-sm font-medium transition ${
                                selected
                                  ? "bg-ink text-white"
                                  : cell.inMonth
                                    ? "text-slate-700 hover:bg-slate-100"
                                    : "text-slate-300"
                              } ${cell.disabled ? "cursor-not-allowed opacity-35" : ""}`}
                            >
                              {cell.day}
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <button
                          type="button"
                          className="text-sm text-slate-500 transition hover:text-slate-700"
                          onClick={() => {
                            setDraftMoveDate("");
                            update("moveDate", "");
                            closeDatePicker();
                          }}
                        >
                          {t("quote.clear")}
                        </button>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 transition hover:bg-slate-50"
                            onClick={() => {
                              setDraftMoveDate(form.moveDate || "");
                              closeDatePicker();
                            }}
                          >
                            {t("quote.cancel")}
                          </button>
                          <button
                            type="button"
                            className="min-h-10 rounded-lg bg-ink px-4 py-1.5 text-sm font-bold text-white transition hover:bg-ink-700"
                            onClick={() => {
                              closeDatePicker();
                              update("moveDate", draftMoveDate);
                            }}
                          >
                            {t("quote.confirm")}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <span className="mt-1 block text-xs text-slate-500">
                  {t("quote.date.support")}
                </span>
                {errors.moveDate && (
                  <span className="mt-1 block text-sm text-red-600">
                    {errors.moveDate}
                  </span>
                )}
              </div>
              <div className="rounded-2xl border border-slate-200 p-4">
                <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <span className="font-bold">
                    {t("quote.field.items")}
                  </span>
                  <button
                    type="button"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-1 rounded-xl border-[1.5px] border-[#dbe3ee] px-4 py-1.5 text-sm font-bold text-ink transition hover:border-ink sm:w-auto"
                    onClick={() => setShowItemsPicker((v) => !v)}
                  >
                    <Plus className="h-4 w-4" />
                    {t("quote.items.add")}
                  </button>
                </div>
                <textarea
                  className={`field min-h-24 ${errors.movingWhat ? "border-red-500 focus:border-red-400 focus:ring-red-100" : ""}`}
                  placeholder={t("quote.placeholder.items")}
                  value={form.movingWhat}
                  onChange={(e) => update("movingWhat", e.target.value)}
                />
                {showItemsPicker && (
                  <div className="mt-3 rounded-2xl bg-brand-mist p-3 sm:p-4">
                    <p className="mb-3 text-xs text-slate-500">
                      {t("quote.items.quantityHelp", { max: MAX_ITEM_QTY })}
                    </p>
                    {(["Bedroom", "Living Room", "Kitchen"] as const).map(
                      (room) => {
                        const RoomIcon = roomIcons[room];
                        return (
                          <div key={room} className="mb-4 last:mb-0">
                            <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                              <RoomIcon className="h-4 w-4 text-brand-blue" />
                              {room}
                            </p>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {commonItems
                                .filter((item) => item.room === room)
                                .map((item) => {
                                  const qty = itemQuantities[item.id] ?? 0;
                                  const ItemIcon = item.icon;
                                  return (
                                    <div
                                      key={item.id}
                                      className="rounded-xl border border-slate-200 bg-white p-2.5"
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="flex min-w-0 items-center gap-2">
                                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-sky">
                                            <ItemIcon className="h-4 w-4 text-brand-blue" />
                                          </span>
                                          <span className="truncate text-sm text-slate-700">
                                            {item.label}
                                          </span>
                                        </div>
                                        {qty > 0 ? (
                                          <div className="inline-flex items-center overflow-hidden rounded-lg border border-ink">
                                            <button
                                              type="button"
                                              className="h-9 w-9 bg-ink text-white"
                                              onClick={() =>
                                                updateItemQty(item.id, qty - 1)
                                              }
                                            >
                                              -
                                            </button>
                                            {editingItemId === item.id ? (
                                              <input
                                                autoFocus
                                                type="text"
                                                inputMode="numeric"
                                                pattern="[0-9]*"
                                                className="h-9 w-12 border-x border-ink px-1 text-center text-sm font-bold text-ink outline-none"
                                                value={draftItemQty}
                                                onChange={(e) =>
                                                  setDraftItemQty(
                                                    e.target.value.replace(
                                                      /\D/g,
                                                      "",
                                                    ),
                                                  )
                                                }
                                                onBlur={() =>
                                                  commitItemQty(item.id)
                                                }
                                                onKeyDown={(e) => {
                                                  if (e.key === "Enter")
                                                    commitItemQty(item.id);
                                                  if (e.key === "Escape")
                                                    setEditingItemId(null);
                                                }}
                                              />
                                            ) : (
                                              <button
                                                type="button"
                                                className="px-3 text-sm font-bold text-ink"
                                                onClick={() =>
                                                  startEditingItemQty(item.id)
                                                }
                                              >
                                                x{qty}
                                              </button>
                                            )}
                                            <button
                                              type="button"
                                              className="h-9 w-9 bg-ink text-white"
                                              onClick={() =>
                                                updateItemQty(item.id, qty + 1)
                                              }
                                            >
                                              +
                                            </button>
                                          </div>
                                        ) : (
                                          <button
                                            type="button"
                                            className="min-h-9 rounded-lg bg-ink px-3 py-1 text-sm font-bold text-white"
                                            onClick={() =>
                                              updateItemQty(item.id, 1)
                                            }
                                          >
                                            {t("quote.items.addShort")}
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                            </div>
                          </div>
                        );
                      },
                    )}
                  </div>
                )}
              </div>
              <InventoryEditor
                value={inventory}
                onChange={setInventory}
                catalogue={false}
              />
              <label className="flex items-start gap-3 rounded-2xl bg-brand-mist px-4 py-4">
                <input
                  className="mt-0.5 h-5 w-5 shrink-0 accent-brand-tealDeep"
                  type="checkbox"
                  checked={form.dateFlexible}
                  onChange={(e) => update("dateFlexible", e.target.checked)}
                />
                <span>
                  <span className="block text-sm font-bold text-ink">
                    {t("quote.flexible.title")}
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-slate-600">
                    {t("quote.flexible.support")}
                  </span>
                </span>
              </label>
              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  className={secondaryButtonClass}
                  onClick={() => transitionToStep(1)}
                >
                  {t("quote.back")}
                </button>
                <button className={primaryButtonClass} onClick={goNext}>
                  {t("quote.continue.contact")}
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="grid gap-4 lg:sticky lg:top-24" aria-label="About your request">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6">
            <h2 className="text-lg font-extrabold text-ink">Finish later</h2>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">
              Save securely for up to 7 days, then return using this browser to finish.
            </p>
            <button
              type="button"
              disabled={!draftReady || savingDraft}
              onClick={() => void saveDraft()}
              className="btn-ghost mt-4 w-full"
            >
              {savingDraft ? "Saving..." : "Save progress for 7 days"}
            </button>
            <button
              type="button"
              disabled={savingDraft}
              onClick={() => void saveDraft(true)}
              className="text-link mt-2 min-h-11 text-sm"
            >
              Clear saved progress
            </button>
            <p className="text-sm font-medium text-ink" role="status">
              {draftMessage}
            </p>
          </div>
          <div className="rounded-3xl bg-white/70 p-6 ring-1 ring-slate-200/80">
            <h2 className="text-lg font-extrabold text-ink">What happens next</h2>
            <ol className="mt-3 space-y-3 text-sm leading-6 text-slate-600">
              {[
                "Your request goes to moving companies that cover your route.",
                "They contact you directly with a quote.",
                "Compare, then book the one that suits you, or none at all.",
              ].map((item, index) => (
                <li key={item} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-cream font-extrabold text-brand-orangeDeep">
                    {index + 1}
                  </span>
                  <span className="pt-0.5">{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
        </div>
      </div>
    </div>
  );
}
