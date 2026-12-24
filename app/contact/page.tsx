"use client";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { PageHero } from "@/components/marketing/blocks";
import { SiteShell } from "@/components/site-shell";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { SITE_EMAILS, toMailto } from "@/lib/site-emails";
import { FormEvent, useEffect, useState } from "react";

type ContactForm = {
  name: string;
  email: string;
  message: string;
};

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [statusMessage, setStatusMessage] = useState("");
  const [form, setForm] = useState<ContactForm>({
    name: "",
    email: "",
    message: "",
  });

  useEffect(() => {
    const subject = new URLSearchParams(window.location.search).get("subject");
    if (!subject) return;

    const timer = window.setTimeout(() => {
      setForm((current) => ({
        ...current,
        message:
          current.message ||
          `${subject}\n\nHi Match 'n Move team,\n\nI would like to update this request with:`,
      }));
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  async function submitContactMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    trackAnalyticsEvent("contact_form_submit_attempt", {
      source: "contact_page",
    });
    setStatus("sending");
    setStatusMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setStatus("error");
        setStatusMessage(
          payload?.error?.formErrors?.[0] ??
            payload?.error ??
            "Please check your details and try again.",
        );
        trackAnalyticsEvent("contact_form_submit_error", {
          source: "contact_page",
          status_code: response.status,
        });
        return;
      }

      setStatus("sent");
      setStatusMessage("Your message has been received.");
      trackAnalyticsEvent("contact_form_submit_success", {
        source: "contact_page",
      });
      setForm({ name: "", email: "", message: "" });
    } catch {
      setStatus("error");
      setStatusMessage("Could not send your message. Please try again.");
      trackAnalyticsEvent("contact_form_submit_error", {
        source: "contact_page",
        status_code: "network",
      });
    }
  }

  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Contact", href: "/contact" },
        ]}
        eyebrow={<>Match &apos;n Move support</>}
        title="Contact us"
        copy={
          <>
            Questions about quotes, mover partnerships, or how Match &apos;n Move works? Reach out and
            we&apos;ll point you in the right direction.
          </>
        }
      />

      <section className="bg-white py-12 sm:py-16">
        <div className="marketing-shell grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start lg:gap-10">
          <div className="panel min-w-0 shadow-lift">
            <h2 className="panel-title">Send us a message</h2>
            <p className="mt-2 leading-7 text-slate-600">
              Tell us what you need help with and include your request reference if you have one.
            </p>

            <form className="mt-6 grid gap-5" onSubmit={submitContactMessage}>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="field-label mb-2">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    required
                    minLength={2}
                    autoComplete="name"
                    className="field"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="field-label mb-2">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    autoComplete="email"
                    className="field"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="field-label mb-2">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={6}
                  required
                  minLength={10}
                  className="field resize-y"
                  placeholder="How can we help?"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="btn-primary w-full sm:w-fit"
              >
                {status === "sending" ? "Sending..." : "Send message"}
              </button>

              {statusMessage ? (
                <p
                  role={status === "error" ? "alert" : "status"}
                  className={`notice ${status === "error" ? "notice-error" : "notice-success"}`}
                >
                  {statusMessage}
                </p>
              ) : null}
            </form>
          </div>

          <div className="grid min-w-0 gap-4">
            <Link
              href="tel:+6421958000"
              className="panel flex items-start gap-4 transition hover:border-brand-teal/50 hover:shadow-soft sm:p-6"
            >
              <span className="icon-tile">
                <Phone aria-hidden="true" className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-slate-500">Call us</span>
                <span className="block text-lg font-extrabold text-ink">+64 21 958 000</span>
                <span className="mt-1 block leading-7 text-slate-600">
                  For urgent quote or partnership questions.
                </span>
              </span>
            </Link>

            <Link
              href={toMailto(SITE_EMAILS.contact)}
              className="panel flex min-w-0 items-start gap-4 transition hover:border-brand-teal/50 hover:shadow-soft sm:p-6"
            >
              <span className="icon-tile">
                <Mail aria-hidden="true" className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-slate-500">Email</span>
                <span className="block break-words text-base font-extrabold leading-7 text-ink sm:text-lg">
                  {SITE_EMAILS.contact}
                </span>
                <span className="mt-1 block leading-7 text-slate-600">
                  Best for general help, updates, and follow-up.
                </span>
              </span>
            </Link>

            <div className="panel-muted sm:p-6">
              <h2 className="text-lg font-extrabold text-ink">Quick answers</h2>
              <ul className="mt-3 space-y-1">
                <li>
                  <Link href="/faq" className="text-link inline-block py-1.5">
                    Moving quote FAQs
                  </Link>
                </li>
                <li>
                  <Link href="/trust" className="text-link inline-block py-1.5">
                    What we check about providers
                  </Link>
                </li>
                <li>
                  <Link href="/mover/pricing" className="text-link inline-block py-1.5">
                    Pricing for moving companies
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
