"use client";

import {
  ChangeEvent,
  useEffect,
  useRef,
  useState,
  useTransition,
  type HTMLAttributes,
} from "react";
import { Check, FileText, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { MoverLogoUpload } from "@/components/mover-logo-upload";
import { Notice, PageHeader, Panel, Pill, type Tone } from "@/components/partner-dashboard/kit";
import { RegionPicker } from "@/components/partner-dashboard/region-picker";
import { MOVING_SERVICES } from "@/lib/profile-trust";
import { NZ_SERVICE_AREAS, formatServiceAreaLabel, sanitiseNzServiceAreas } from "@/lib/nz-regions";
import { cx } from "@/lib/utils";

type ReadinessCheck = {
  key:
    | "email"
    | "contact"
    | "business"
    | "description"
    | "serviceAreas"
    | "logo"
    | "docs";
  complete: boolean;
  label: string;
  title: string;
  description: string;
  destination: "security" | "profile" | "documents";
};

type ProfileDocument = {
  id: string;
  type: string;
  fileName: string;
  mimeType: string | null;
  fileSize: number | null;
  verificationStatus: string;
  verificationNote: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  expiresAt: string | null;
  scanStatus: string;
  detectedMimeType: string | null;
  viewUrl: string;
  createdAt: string;
};

export type MoverProfileState = {
  companyName: string;
  businessDescription: string;
  operatingRegion?: string;
  movingServices?: string[];
  contactPerson: string;
  phone: string;
  phoneVerifiedAt?: string | null;
  phoneVerificationRequired: boolean;
  authorizedRepresentativeName: string;
  authorizedRepresentativeRole: string;
  authorityDeclaredAt?: string | null;
  nzbn: string;
  nzbnVerificationStatus?: string | null;
  nzbnRegisteredName?: string | null;
  nzbnEntityStatus?: string | null;
  nzbnVerifiedAt?: string | null;
  nzbnVerificationError?: string | null;
  yearsOperating: number | null;
  serviceAreas: string[];
  email: string;
  emailVerified: boolean;
  canAccessLeads: boolean;
  logoUrl: string | null;
  documents: ProfileDocument[];
  readiness: {
    completion: number;
    checks: ReadinessCheck[];
    isLive: boolean;
    missingCount: number;
    nextStep: {
      key: ReadinessCheck["key"];
      title: string;
      destination: ReadinessCheck["destination"];
      label: string;
    } | null;
  };
};

/** Where a link elsewhere in the dashboard should land on this page. */
export type ProfileFocusSection = "profile" | "regions" | "documents";

type Props = {
  profile: MoverProfileState;
  onProfileChange: (profile: MoverProfileState) => void;
  focusSection?: ProfileFocusSection | null;
  onFocusHandled?: () => void;
  onOpenSecurity?: () => void;
};

const phonePattern = /^[+\d][\d\s()-]{6,24}$/;
const nzbnPattern = /^\d{13}$/;
const MAX_DOCUMENT_SIZE = 4 * 1024 * 1024;
const ALLOWED_DOCUMENT_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
];
const BUSINESS_DESCRIPTION_LIMIT = 800;
const DOCUMENT_TYPE_DETAILS = {
  INSURANCE: {
    title: "Insurance",
    description:
      "Upload current proof that your moving business is insured. A certificate of currency or policy schedule is best.",
    examples: [
      "Public liability insurance",
      "Goods in transit or carrier's liability cover",
      "Commercial vehicle or fleet insurance",
    ],
  },
  NZBN_PROOF: {
    title: "NZBN proof",
    description:
      "Upload a document that clearly shows your business name and 13-digit NZBN so your company details can be verified.",
    examples: [
      "NZBN register extract",
      "IRD or Companies Office document showing the NZBN",
      "Official business record with your NZBN visible",
    ],
  },
  LICENCE: {
    title: "Licence",
    description:
      "Upload any licence or transport authorisation relevant to the vehicles or services your moving business operates.",
    examples: [
      "Goods service licence",
      "Transport service licence",
      "Other operator or business licence relevant to your work",
    ],
  },
  OTHER: {
    title: "Other",
    description:
      "Upload any other supporting business document that helps verify or strengthen your mover profile.",
    examples: [
      "Health and safety certification",
      "Industry membership",
      "Additional compliance or verification document",
    ],
  },
} as const;

function formatFileSize(fileSize: number | null) {
  if (!fileSize) return "Unknown size";
  if (fileSize >= 1024 * 1024)
    return `${(fileSize / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(fileSize / 1024)} KB`;
}

function inferReadiness(profile: MoverProfileState) {
  const approvedDocumentTypes = new Set(
    profile.documents
      .filter(
        (document) =>
          document.verificationStatus === "APPROVED" &&
          Boolean(document.detectedMimeType) &&
          ["CLEAN", "NOT_CONFIGURED"].includes(document.scanStatus) &&
          (!document.expiresAt ||
            new Date(document.expiresAt).getTime() > Date.now()),
      )
      .map((document) => document.type),
  );
  const requiredDocumentCount = ["INSURANCE", "NZBN_PROOF"].filter((type) =>
    approvedDocumentTypes.has(type),
  ).length;
  const nzbnVerified = profile.nzbnVerificationStatus === "VERIFIED";
  const phoneVerificationRequired = profile.phoneVerificationRequired;
  const contactComplete = Boolean(profile.contactPerson && profile.phone);
  const checks: ReadinessCheck[] = [
    {
      key: "email",
      complete: profile.emailVerified,
      label: profile.emailVerified ? "Verified" : "Verify email",
      title: "Verify email",
      description:
        "Confirm the account email so profile changes and account recovery are protected.",
      destination: "security",
    },
    {
      key: "contact",
      complete:
        contactComplete &&
        (!phoneVerificationRequired || Boolean(profile.phoneVerifiedAt)),
      label: phoneVerificationRequired
        ? profile.phoneVerifiedAt
          ? "Phone verified"
          : profile.phone
            ? "Verify phone"
            : "Add contact"
        : contactComplete
          ? "Ready"
          : "Add contact",
      title: phoneVerificationRequired
        ? "Verify contact details"
        : "Add contact details",
      description: phoneVerificationRequired
        ? "Save a contact name and confirm the phone number with a one-time SMS code."
        : "Save a contact name and phone number customers and Match 'n Move can use.",
      destination: "profile",
    },
    {
      key: "business",
      complete: Boolean(
        profile.nzbn &&
          profile.yearsOperating !== null &&
          nzbnVerified &&
          profile.authorizedRepresentativeName &&
          profile.authorizedRepresentativeRole &&
          profile.authorityDeclaredAt,
      ),
      label: nzbnVerified
        ? "NZBN verified"
        : profile.nzbnVerificationStatus === "PENDING_REVIEW"
          ? "NZBN in review"
          : profile.nzbnVerificationStatus === "FAILED"
            ? "NZBN failed"
            : "Verify NZBN",
      title: "Verify business identity",
      description:
        profile.nzbnVerificationError ||
        "Verify the NZBN and confirm who is authorised to maintain these business details.",
      destination: "profile",
    },
    {
      key: "description",
      complete: Boolean(profile.businessDescription.trim()),
      label: profile.businessDescription.trim() ? "Ready" : "Add summary",
      title: "Write public profile",
      description:
        "Add a public business description so customers can understand who they are choosing.",
      destination: "profile",
    },
    {
      key: "serviceAreas",
      complete: profile.serviceAreas.length > 0,
      label: profile.serviceAreas.length
        ? `${profile.serviceAreas.length} selected`
        : "Add regions",
      title: "Choose your regions",
      description:
        "Select the NZ regions your team actively covers so leads are matched correctly.",
      destination: "profile",
    },
    {
      key: "logo",
      complete: Boolean(profile.logoUrl),
      label: profile.logoUrl ? "Uploaded" : "Upload logo",
      title: "Upload company logo",
      description:
        "Add a logo so the public profile looks legitimate and easy to recognise.",
      destination: "profile",
    },
    {
      key: "docs",
      complete: requiredDocumentCount === 2,
      label:
        requiredDocumentCount === 2
          ? "Approved"
          : `${requiredDocumentCount}/2 approved`,
      title: "Upload verification documents",
      description:
        "Upload insurance and NZBN proof. They must be reviewed and approved before the profile can go live.",
      destination: "documents",
    },
  ];
  const missingChecks = checks.filter((check) => !check.complete);
  const nextStep = missingChecks[0]
    ? {
        key: missingChecks[0].key,
        title: missingChecks[0].title,
        destination: missingChecks[0].destination,
        label: missingChecks[0].label,
      }
    : null;

  return {
    completion: Math.round(
      (checks.filter((check) => check.complete).length / checks.length) * 100,
    ),
    checks,
    isLive: missingChecks.length === 0,
    missingCount: missingChecks.length,
    nextStep,
  };
}

/** A dropped connection becomes an ordinary error message instead of a crash. */
async function request(url: string, init?: RequestInit) {
  try {
    return await fetch(url, init);
  } catch {
    return Response.json({ error: "We couldn't reach the server. Check your connection and try again." }, { status: 503 });
  }
}

function withReadiness(
  profile: MoverProfileState,
  readiness?: MoverProfileState["readiness"],
) {
  return { ...profile, readiness: readiness ?? inferReadiness(profile) };
}

function getDocumentVerificationLabel(status: string) {
  if (status === "APPROVED") return "Approved";
  if (status === "REJECTED") return "Not accepted";
  return "Being checked";
}

export function MoverProfileSettings({
  profile,
  onProfileChange,
  focusSection,
  onFocusHandled,
  onOpenSecurity,
}: Props) {
  const editableServiceAreas = sanitiseNzServiceAreas(profile.serviceAreas);
  const profileSectionRef = useRef<HTMLElement | null>(null);
  const documentsSectionRef = useRef<HTMLElement | null>(null);
  const regionsRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);
  const [nowMs] = useState(() => Date.now());
  const [form, setForm] = useState({
    businessDescription: profile.businessDescription,
    operatingRegion: profile.operatingRegion ?? "",
    movingServices: profile.movingServices ?? [],
    contactPerson: profile.contactPerson,
    phone: profile.phone,
    nzbn: profile.nzbn,
    authorizedRepresentativeName: profile.authorizedRepresentativeName,
    authorizedRepresentativeRole: profile.authorizedRepresentativeRole,
    authorityConfirmed: Boolean(profile.authorityDeclaredAt),
    yearsOperating:
      profile.yearsOperating === null ? "" : String(profile.yearsOperating),
    serviceAreas: editableServiceAreas,
  });
  const [editing, setEditing] = useState(focusSection === "regions");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [documentType, setDocumentType] = useState<
    "INSURANCE" | "NZBN_PROOF" | "LICENCE" | "OTHER"
  >("INSURANCE");
  const [documentExpiry, setDocumentExpiry] = useState("");
  const [categoryDocuments, setCategoryDocuments] = useState<ProfileDocument[]>(
    profile.documents.filter((document) => document.type === "INSURANCE"),
  );
  const [isLoadingDocuments, startLoadingDocuments] = useTransition();
  const [documentError, setDocumentError] = useState<string | null>(null);
  const [documentSuccess, setDocumentSuccess] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();
  const [isUploading, startUploading] = useTransition();
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [phoneCode, setPhoneCode] = useState("");
  const [phoneVerificationMessage, setPhoneVerificationMessage] = useState<
    string | null
  >(null);
  const [phoneVerificationError, setPhoneVerificationError] = useState<
    string | null
  >(null);
  const [isSendingPhoneCode, setIsSendingPhoneCode] = useState(false);
  const [isVerifyingPhone, setIsVerifyingPhone] = useState(false);
  const selectedDocumentType = DOCUMENT_TYPE_DETAILS[documentType];

  const nzbnStatus: { label: string; tone: Tone } =
    profile.nzbnVerificationStatus === "VERIFIED"
      ? { label: "Confirmed", tone: "good" }
      : profile.nzbnVerificationStatus === "PENDING_REVIEW"
        ? { label: "Our team is checking it", tone: "new" }
        : profile.nzbnVerificationStatus === "FAILED"
          ? { label: "Couldn't confirm it", tone: "bad" }
          : { label: "Not checked yet", tone: "neutral" };

  useEffect(() => {
    let active = true;
    setDocumentError(null);

    startLoadingDocuments(async () => {
      const response = await request(
        `/api/mover/profile/documents?type=${documentType}`,
        { cache: "no-store" },
      );
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        documents?: ProfileDocument[];
      } | null;

      if (!active) return;

      if (!response.ok) {
        setCategoryDocuments([]);
        setDocumentError(
          data?.error ?? "Could not load documents for that category.",
        );
        return;
      }

      setCategoryDocuments(data?.documents ?? []);
    });

    return () => {
      active = false;
    };
  }, [documentType]);

  useEffect(() => {
    if (!focusSection) return;

    // "Profile" opens the top of the page, where the badge checklist sits.
    if (focusSection === "profile") {
      window.scrollTo({ top: 0 });
      onFocusHandled?.();
      return;
    }

    const target = focusSection === "documents" ? documentsSectionRef.current : regionsRef.current;
    if (!target) return;

    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      target.focus({ preventScroll: true });
      onFocusHandled?.();
    }, 180);
  }, [focusSection, onFocusHandled]);

  function validateForm() {
    if (form.contactPerson.trim().length < 2) return "Enter a contact name.";
    if (!phonePattern.test(form.phone.trim()))
      return "Enter a valid phone number.";
    if (form.nzbn.trim() && !nzbnPattern.test(form.nzbn.trim()))
      return "NZBN must be 13 digits.";

    const hasAuthorityInput = Boolean(
      form.authorizedRepresentativeName.trim() ||
        form.authorizedRepresentativeRole.trim() ||
        form.authorityConfirmed,
    );
    if (hasAuthorityInput) {
      if (form.authorizedRepresentativeName.trim().length < 2)
        return "Enter the name of the person responsible for these details.";
      if (form.authorizedRepresentativeRole.trim().length < 2)
        return "Enter that person's role, for example owner or manager.";
      if (!form.authorityConfirmed)
        return "Tick the box to confirm you are authorised to give these details.";
    }

    if (form.yearsOperating.trim()) {
      const years = Number(form.yearsOperating.trim());
      if (!Number.isInteger(years) || years < 0 || years > 200)
        return "Years operating must be between 0 and 200.";
    }

    if (!form.serviceAreas.length)
      return "Choose at least one region.";
    if (form.businessDescription.trim().length > BUSINESS_DESCRIPTION_LIMIT)
      return `Business description must be ${BUSINESS_DESCRIPTION_LIMIT} characters or less.`;

    return null;
  }

  function resetForm() {
    setForm({
      businessDescription: profile.businessDescription,
      operatingRegion: profile.operatingRegion ?? "",
      movingServices: profile.movingServices ?? [],
      contactPerson: profile.contactPerson,
      phone: profile.phone,
      nzbn: profile.nzbn,
      authorizedRepresentativeName: profile.authorizedRepresentativeName,
      authorizedRepresentativeRole: profile.authorizedRepresentativeRole,
      authorityConfirmed: Boolean(profile.authorityDeclaredAt),
      yearsOperating:
        profile.yearsOperating === null ? "" : String(profile.yearsOperating),
      serviceAreas: editableServiceAreas,
    });
  }

  function startEditing() {
    resetForm();
    setError(null);
    setSuccess(null);
    setEditing(true);
  }

  function cancelEditing() {
    resetForm();
    setError(null);
    setEditing(false);
  }

  function openReadinessCheck(check: ReadinessCheck) {
    if (check.destination === "security") {
      onOpenSecurity?.();
      return;
    }
    const editsProfile = check.destination === "profile" && check.key !== "logo";
    if (editsProfile && !editing) startEditing();
    // Wait for the edit fields to appear before scrolling to them.
    window.requestAnimationFrame(() => {
      const target =
        check.key === "logo"
          ? logoRef.current
          : check.destination === "documents"
            ? documentsSectionRef.current
            : check.key === "serviceAreas"
              ? regionsRef.current
              : profileSectionRef.current;
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
      target?.focus({ preventScroll: true });
    });
  }

  function saveProfile() {
    const clientError = validateForm();
    if (clientError) {
      setError(clientError);
      setSuccess(null);
      return;
    }

    setError(null);
    setSuccess(null);

    const payload = {
      businessDescription: form.businessDescription.trim(),
      operatingRegion: form.operatingRegion,
      movingServices: form.movingServices,
      contactPerson: form.contactPerson.trim(),
      phone: form.phone.trim(),
      nzbn: form.nzbn.trim(),
      authorizedRepresentativeName: form.authorizedRepresentativeName.trim(),
      authorizedRepresentativeRole: form.authorizedRepresentativeRole.trim(),
      authorityConfirmed: form.authorityConfirmed,
      yearsOperating: form.yearsOperating.trim(),
      serviceAreas: form.serviceAreas,
    };

    startSaving(async () => {
      const response = await request("/api/mover/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as
        | (Partial<MoverProfileState> & { error?: string })
        | null;
      if (!response.ok) {
        setError(data?.error ?? "Could not save profile.");
        return;
      }

      const nextProfile = withReadiness(
        {
          ...profile,
          businessDescription:
            data?.businessDescription ?? payload.businessDescription,
          operatingRegion: data?.operatingRegion ?? payload.operatingRegion,
          movingServices: data?.movingServices ?? payload.movingServices,
          contactPerson: data?.contactPerson ?? payload.contactPerson,
          phone: data?.phone ?? payload.phone,
          phoneVerifiedAt: data?.phoneVerifiedAt ?? null,
          phoneVerificationRequired:
            typeof data?.phoneVerificationRequired === "boolean"
              ? data.phoneVerificationRequired
              : profile.phoneVerificationRequired,
          authorizedRepresentativeName:
            data?.authorizedRepresentativeName ?? "",
          authorizedRepresentativeRole:
            data?.authorizedRepresentativeRole ?? "",
          authorityDeclaredAt: data?.authorityDeclaredAt ?? null,
          nzbn: data?.nzbn ?? payload.nzbn,
          nzbnVerificationStatus:
            data?.nzbnVerificationStatus ?? profile.nzbnVerificationStatus,
          nzbnRegisteredName: data?.nzbnRegisteredName ?? null,
          nzbnEntityStatus: data?.nzbnEntityStatus ?? profile.nzbnEntityStatus,
          nzbnVerifiedAt: data?.nzbnVerifiedAt ?? null,
          nzbnVerificationError: data?.nzbnVerificationError ?? null,
          yearsOperating:
            typeof data?.yearsOperating === "number" ||
            data?.yearsOperating === null
              ? data.yearsOperating
              : payload.yearsOperating
                ? Number(payload.yearsOperating)
                : null,
          serviceAreas: data?.serviceAreas ?? payload.serviceAreas,
          email: data?.email ?? profile.email,
          emailVerified:
            typeof data?.emailVerified === "boolean"
              ? data.emailVerified
              : profile.emailVerified,
          canAccessLeads: data?.canAccessLeads ?? profile.canAccessLeads,
          logoUrl: data?.logoUrl ?? profile.logoUrl,
          documents: data?.documents ?? profile.documents,
          companyName: data?.companyName ?? profile.companyName,
        },
        data?.readiness as MoverProfileState["readiness"] | undefined,
      );

      onProfileChange(nextProfile);
      setEditing(false);
      setSuccess(nextProfile.canAccessLeads && !profile.canAccessLeads ? "Saved. You're now set up to receive leads." : "Your profile is saved.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function handleDocumentChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setDocumentError(null);
    setDocumentSuccess(null);

    if (documentType === "INSURANCE" && !documentExpiry) {
      setDocumentError(
        "Choose the insurance policy expiry date before uploading.",
      );
      return;
    }

    if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
      setDocumentError("Upload a PDF, PNG, JPG, or WEBP file.");
      return;
    }

    if (file.size > MAX_DOCUMENT_SIZE) {
      setDocumentError("Please keep documents under 4MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      if (!result) {
        setDocumentError("We couldn't read that file. Please try another one.");
        return;
      }

      startUploading(async () => {
        const response = await request("/api/mover/profile/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: documentType,
            fileName: file.name,
            fileDataUrl: result,
            expiresAt: documentExpiry || null,
          }),
        });

        const data = (await response.json().catch(() => null)) as {
          error?: string;
          document?: ProfileDocument;
          readiness?: MoverProfileState["readiness"];
        } | null;
        if (!response.ok || !data?.document) {
          setDocumentError(data?.error ?? "Could not upload that document.");
          return;
        }

        onProfileChange(
          withReadiness(
            {
              ...profile,
              documents: [data.document, ...profile.documents],
            },
            data.readiness,
          ),
        );
        if (data.document.type === documentType) {
          setCategoryDocuments((current) => [
            data.document!,
            ...current.filter((document) => document.id !== data.document!.id),
          ]);
        }
        setDocumentSuccess("Uploaded. Our team will check it.");
        setDocumentExpiry("");
      });
    };

    reader.readAsDataURL(file);
  }

  async function sendPhoneCode() {
    setIsSendingPhoneCode(true);
    setPhoneVerificationError(null);
    setPhoneVerificationMessage(null);
    try {
      const response = await request("/api/mover/phone/send", { method: "POST" });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        developmentCode?: string;
      } | null;
      if (!response.ok) {
        setPhoneVerificationError(
          data?.error ?? "Could not send the verification SMS.",
        );
        return;
      }
      setPhoneVerificationMessage(
        data?.developmentCode
          ? `Development code: ${data.developmentCode}`
          : "A 6-digit code was sent to the saved phone number.",
      );
    } finally {
      setIsSendingPhoneCode(false);
    }
  }

  async function verifyPhoneCode() {
    setIsVerifyingPhone(true);
    setPhoneVerificationError(null);
    try {
      const response = await request("/api/mover/phone/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: phoneCode }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        phoneVerifiedAt?: string;
      } | null;
      if (!response.ok || !data?.phoneVerifiedAt) {
        setPhoneVerificationError(data?.error ?? "Could not verify that code.");
        return;
      }
      const nextProfile = { ...profile, phoneVerifiedAt: data.phoneVerifiedAt };
      onProfileChange(withReadiness(nextProfile));
      setPhoneCode("");
      setPhoneVerificationMessage("Phone number verified.");
    } finally {
      setIsVerifyingPhone(false);
    }
  }

  async function removeDocument(id: string) {
    setRemovingId(id);
    setDocumentError(null);
    setDocumentSuccess(null);

    try {
      const response = await request(`/api/mover/profile/documents/${id}`, {
        method: "DELETE",
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        readiness?: MoverProfileState["readiness"];
      } | null;

      if (!response.ok) {
        setDocumentError(data?.error ?? "Could not remove that document.");
        return;
      }

      onProfileChange(
        withReadiness(
          {
            ...profile,
            documents: profile.documents.filter(
              (document) => document.id !== id,
            ),
          },
          data?.readiness,
        ),
      );
      setCategoryDocuments((current) =>
        current.filter((document) => document.id !== id),
      );
      setDocumentSuccess("Document removed.");
    } finally {
      setRemovingId(null);
    }
  }

  const missingChecks = profile.readiness.checks.filter((check) => !check.complete).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business profile"
        copy="We use your contact details and regions to send you leads. The rest is what customers see about you."
        action={
          editing ? undefined : (
            <button type="button" onClick={startEditing} className="dash-btn dash-btn-primary">
              <Pencil aria-hidden="true" className="h-4 w-4" />
              Edit profile
            </button>
          )
        }
      />
      {success ? <Notice tone="success" onClose={() => setSuccess(null)}>{success}</Notice> : null}

      {!profile.readiness.isLive ? (
        <Panel
          title="Your verified badge"
          copy={`${missingChecks} ${missingChecks === 1 ? "thing" : "things"} left to earn it. This is optional and doesn't affect the leads you get.`}
        >
          <ul className="mt-4 divide-y divide-[#e6ecf3] border-t border-[#e6ecf3]">
            {profile.readiness.checks.map((check) => (
              <li key={check.key} className="flex flex-col gap-3 py-3.5 last:pb-0 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span aria-hidden="true" className={cx("mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2", check.complete ? "border-brand-teal bg-brand-teal text-white" : "border-slate-300 bg-white text-transparent")}>
                    <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
                  </span>
                  <div className="min-w-0">
                    <p className={cx("text-base font-bold leading-6", check.complete ? "text-slate-500" : "text-ink")}>
                      {check.title}
                      <span className="sr-only">{check.complete ? ", done" : ", not done yet"}</span>
                    </p>
                    {!check.complete ? <p className="dash-copy">{check.description}</p> : null}
                  </div>
                </div>
                {!check.complete ? (
                  <button type="button" onClick={() => openReadinessCheck(check)} className="dash-btn dash-btn-quiet shrink-0 self-start sm:self-center">
                    {check.key === "docs" ? "Add documents" : check.key === "logo" ? "Add a logo" : check.key === "email" ? "Confirm email" : check.key === "serviceAreas" ? "Choose regions" : "Add details"}
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <section ref={profileSectionRef} tabIndex={-1} aria-label="Company details" className="scroll-mt-6 space-y-6 outline-none">
        <Panel title="Contact and regions" copy="Who we call, and which customers we match you with.">
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <EditableField label="Contact name" value={form.contactPerson} editing={editing} autoComplete="name" onChange={(value) => setForm((current) => ({ ...current, contactPerson: value }))} />
            <EditableField label="Phone number" value={form.phone} editing={editing} type="tel" autoComplete="tel" onChange={(value) => setForm((current) => ({ ...current, phone: value }))} />
          </div>

          {profile.phoneVerificationRequired ? (
            <div className="mt-5 rounded-2xl bg-brand-mist p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-bold text-ink">{profile.phoneVerifiedAt ? "Phone number confirmed" : "Confirm your phone number"}</p>
                {!profile.phoneVerifiedAt ? (
                  <button type="button" onClick={() => void sendPhoneCode()} disabled={isSendingPhoneCode || editing} className="dash-btn dash-btn-quiet">
                    {isSendingPhoneCode ? "Sending" : "Text me a code"}
                  </button>
                ) : null}
              </div>
              {!profile.phoneVerifiedAt ? (
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <input value={phoneCode} onChange={(event) => setPhoneCode(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" aria-label="6-digit code" placeholder="6-digit code" className="dash-input flex-1" />
                  <button type="button" onClick={() => void verifyPhoneCode()} disabled={isVerifyingPhone || phoneCode.length !== 6} className="dash-btn dash-btn-dark">
                    {isVerifyingPhone ? "Checking" : "Confirm phone"}
                  </button>
                </div>
              ) : null}
              {editing ? <p className="dash-copy mt-3">Save your phone number before asking for a code. A new number needs to be confirmed again.</p> : null}
              {phoneVerificationMessage ? <Notice tone="success" className="mt-3">{phoneVerificationMessage}</Notice> : null}
              {phoneVerificationError ? <Notice tone="error" className="mt-3">{phoneVerificationError}</Notice> : null}
            </div>
          ) : null}

          <div ref={regionsRef} tabIndex={-1} className="mt-6 scroll-mt-6 outline-none">
            {editing ? (
              <RegionPicker
                value={form.serviceAreas}
                onChange={(serviceAreas) => setForm((current) => ({ ...current, serviceAreas }))}
                legend="Where do you work?"
                hint="Choose every region you pick up from or deliver to. We only send leads from these."
              />
            ) : (
              <>
                <p className="dash-label">Where you work</p>
                {profile.serviceAreas.length ? (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {profile.serviceAreas.map((area) => <li key={area} className="rounded-lg bg-[#e2f4f1] px-3 py-1.5 text-[0.95rem] font-bold text-[#0f5f55]">{formatServiceAreaLabel(area)}</li>)}
                  </ul>
                ) : <p className="mt-1 text-base font-semibold text-slate-500">No regions chosen yet. You need at least one to get leads.</p>}
              </>
            )}
          </div>
        </Panel>

        <Panel title="About your business" copy="Customers read this on your public profile.">
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {editing ? (
              <label className="block text-[0.95rem] font-bold text-ink">
                Where you&apos;re based
                <select value={form.operatingRegion} onChange={(event) => setForm((current) => ({ ...current, operatingRegion: event.target.value }))} className="dash-input mt-2 font-normal">
                  <option value="">Choose a region</option>
                  {NZ_SERVICE_AREAS.map((area) => <option key={area}>{area}</option>)}
                </select>
              </label>
            ) : <ReadField label="Where you're based" value={profile.operatingRegion} />}
            <EditableField label="Years in business" value={form.yearsOperating} editing={editing} inputMode="numeric" onChange={(value) => setForm((current) => ({ ...current, yearsOperating: value }))} />
          </div>

          <div className="mt-6">
            {editing ? (
              <fieldset>
                <legend className="text-[0.95rem] font-bold text-ink">What you offer</legend>
                <div className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                  {MOVING_SERVICES.map((service) => (
                    <label key={service} className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[0.95rem] font-semibold text-ink">
                      <input
                        type="checkbox"
                        className="h-5 w-5 shrink-0 accent-brand-teal"
                        checked={form.movingServices.includes(service)}
                        onChange={(event) => setForm((current) => ({
                          ...current,
                          movingServices: event.target.checked ? [...current.movingServices, service] : current.movingServices.filter((item) => item !== service),
                        }))}
                      />
                      {service}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : <ReadField label="What you offer" value={profile.movingServices?.join(", ")} />}
          </div>

          <div className="mt-6">
            {editing ? (
              <label className="block text-[0.95rem] font-bold text-ink">
                Describe your business
                <textarea
                  value={form.businessDescription}
                  onChange={(event) => setForm((current) => ({ ...current, businessDescription: event.target.value.slice(0, BUSINESS_DESCRIPTION_LIMIT) }))}
                  rows={5}
                  maxLength={BUSINESS_DESCRIPTION_LIMIT}
                  className="dash-input mt-2 resize-y font-normal leading-7"
                  placeholder="Your team, the areas you cover and what customers can expect."
                />
                <span className="mt-1.5 block text-sm font-normal text-slate-500">
                  Write at least 80 characters. {form.businessDescription.length} of {BUSINESS_DESCRIPTION_LIMIT} used.
                </span>
              </label>
            ) : <ReadField label="Description" value={profile.businessDescription} prose />}
          </div>
        </Panel>

        <Panel title="Business check" copy="We use this to confirm your company is real. Customers only see the badge.">
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <EditableField label="NZBN (13 digits)" value={form.nzbn} editing={editing} inputMode="numeric" onChange={(value) => setForm((current) => ({ ...current, nzbn: value }))} />
            <div>
              <p className="dash-label">NZBN status</p>
              <p className="mt-1.5"><Pill tone={nzbnStatus.tone}>{nzbnStatus.label}</Pill></p>
              {profile.nzbnVerificationStatus === "VERIFIED" && profile.nzbnRegisteredName ? <p className="dash-copy mt-1.5">Registered as {profile.nzbnRegisteredName}</p> : null}
              {profile.nzbnVerificationError ? <p className="dash-copy mt-1.5">{profile.nzbnVerificationError}</p> : null}
            </div>
            <EditableField label="Person responsible for these details" value={form.authorizedRepresentativeName} editing={editing} autoComplete="name" onChange={(value) => setForm((current) => ({ ...current, authorizedRepresentativeName: value }))} />
            <EditableField label="Their role" value={form.authorizedRepresentativeRole} editing={editing} placeholder="Owner, director or manager" onChange={(value) => setForm((current) => ({ ...current, authorizedRepresentativeRole: value }))} />
          </div>
          {editing ? (
            <label className="mt-5 flex cursor-pointer items-start gap-3">
              <input type="checkbox" checked={form.authorityConfirmed} onChange={(event) => setForm((current) => ({ ...current, authorityConfirmed: event.target.checked }))} className="mt-0.5 h-5 w-5 shrink-0 accent-brand-teal" />
              <span className="dash-copy">I confirm this business has authorised me to submit and look after these details.</span>
            </label>
          ) : <p className="dash-copy mt-5">{profile.authorityDeclaredAt ? "You've confirmed you're authorised to give these details." : "You still need to confirm you're authorised to give these details."}</p>}
        </Panel>

        {editing ? (
          <div className="sticky bottom-[calc(70px+env(safe-area-inset-bottom))] z-20 rounded-2xl border border-[#c9d4e2] bg-white p-3 shadow-lift sm:p-4 lg:bottom-4">
            {error ? <Notice tone="error" className="mb-3">{error}</Notice> : null}
            <div className="flex gap-3 sm:justify-end">
              <button type="button" onClick={cancelEditing} disabled={isSaving} className="dash-btn dash-btn-quiet flex-1 sm:flex-none">Cancel</button>
              <button type="button" onClick={saveProfile} disabled={isSaving} className="dash-btn dash-btn-primary flex-1 sm:flex-none">
                {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                {isSaving ? "Saving" : "Save changes"}
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <div ref={logoRef} tabIndex={-1} className="scroll-mt-6 outline-none">
        <MoverLogoUpload
          initialLogoUrl={profile.logoUrl}
          onSaved={({ logoUrl, readiness }) => {
            onProfileChange(withReadiness({ ...profile, logoUrl }, readiness as MoverProfileState["readiness"] | undefined));
          }}
        />
      </div>

      <section ref={documentsSectionRef} tabIndex={-1} aria-label="Documents" className="scroll-mt-6 outline-none">
        <Panel title="Documents" copy="Add your insurance and proof of your NZBN to earn the verified badge. Our team checks each one, and customers never see them.">
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-[0.95rem] font-bold text-ink">
              What are you adding?
              <select value={documentType} onChange={(event) => setDocumentType(event.target.value as typeof documentType)} className="dash-input mt-2 font-normal">
                <option value="INSURANCE">Insurance</option>
                <option value="NZBN_PROOF">NZBN proof</option>
                <option value="LICENCE">Licence (optional)</option>
                <option value="OTHER">Something else (optional)</option>
              </select>
            </label>
            {documentType === "INSURANCE" ? (
              <label className="block text-[0.95rem] font-bold text-ink">
                When does the policy end?
                <input type="date" value={documentExpiry} min={new Date(nowMs + 86_400_000).toISOString().slice(0, 10)} onChange={(event) => setDocumentExpiry(event.target.value)} className="dash-input mt-2 font-normal" />
              </label>
            ) : null}
          </div>
          <div className="mt-4 rounded-2xl bg-brand-mist p-4">
            <p className="dash-copy">{selectedDocumentType.description}</p>
            <p className="dash-copy mt-2"><strong className="font-bold text-ink">For example:</strong> {selectedDocumentType.examples.join(", ")}.</p>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className={cx("dash-btn dash-btn-dark cursor-pointer focus-within:ring-4 focus-within:ring-sky-200", isUploading && "opacity-60")}>
              {isUploading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {isUploading ? "Uploading" : "Choose a file"}
              <input type="file" accept=".pdf,image/png,image/jpeg,image/webp" className="sr-only" onChange={handleDocumentChange} disabled={isUploading} />
            </label>
            <p className="dash-copy">PDF or photo, up to 4MB.</p>
          </div>
          {documentSuccess ? <Notice tone="success" className="mt-4">{documentSuccess}</Notice> : null}
          {documentError ? <Notice tone="error" className="mt-4">{documentError}</Notice> : null}

          <h3 className="mt-6 text-base font-extrabold text-ink">{selectedDocumentType.title} files</h3>
          {isLoadingDocuments ? (
            <p role="status" className="dash-copy mt-2 flex items-center gap-2"><LoaderCircle className="h-4 w-4 animate-spin" />Loading your files</p>
          ) : categoryDocuments.length ? (
            <ul className="mt-2 divide-y divide-[#e6ecf3] border-t border-[#e6ecf3]">
              {categoryDocuments.map((document) => (
                <li key={document.id} className="flex flex-col gap-3 py-4 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <FileText aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
                    <div className="min-w-0">
                      <p className="break-words text-base font-bold leading-6 text-ink">{document.fileName}</p>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {formatFileSize(document.fileSize)}
                        {document.expiresAt ? `, ends ${new Intl.DateTimeFormat("en-NZ", { dateStyle: "medium" }).format(new Date(document.expiresAt))}` : ""}
                      </p>
                      <p className="mt-2"><Pill tone={document.verificationStatus === "APPROVED" ? "good" : document.verificationStatus === "REJECTED" ? "bad" : "warn"}>{getDocumentVerificationLabel(document.verificationStatus)}</Pill></p>
                      {document.verificationNote ? <p className="dash-copy mt-2">{document.verificationNote}</p> : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-3">
                    <a href={document.viewUrl} target="_blank" rel="noreferrer" className="dash-btn dash-btn-quiet">View</a>
                    <button type="button" onClick={() => void removeDocument(document.id)} disabled={removingId === document.id} className="dash-btn dash-btn-danger">
                      {removingId === document.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="dash-copy mt-2">Nothing added yet.</p>}
        </Panel>
      </section>
    </div>
  );
}

function ReadField({ label, value, prose }: { label: string; value?: string | null; prose?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="dash-label">{label}</p>
      <p className={cx("mt-1 break-words", value ? (prose ? "whitespace-pre-wrap text-[0.95rem] leading-7 text-ink" : "text-base font-bold text-ink") : "text-base text-slate-500")}>
        {value || "Not added yet"}
      </p>
    </div>
  );
}

function EditableField({ label, value, editing, onChange, placeholder, inputMode, type = "text", autoComplete }: {
  label: string;
  value: string;
  editing: boolean;
  onChange: (value: string) => void;
  placeholder?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  type?: string;
  autoComplete?: string;
}) {
  if (!editing) return <ReadField label={label} value={value} />;
  return (
    <label className="block text-[0.95rem] font-bold text-ink">
      {label}
      <input type={type} autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} inputMode={inputMode} className="dash-input mt-2 font-normal" />
    </label>
  );
}
