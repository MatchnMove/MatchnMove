"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, Bell, BellRing, Check, LoaderCircle, Monitor, MoreHorizontal, Share, Smartphone, X } from "lucide-react";
import { Notice } from "@/components/partner-dashboard/kit";
import { applicationServerKey, disconnectMoverPushDevice, registerMoverAppWorker, type InstallPlatform } from "@/lib/mover-app-client";

import { useMoverApp } from "@/components/mover-app-provider";
import { moverInstallGuides as guides } from "@/lib/mover-install-guide";

type PushSettings = { ready: boolean; publicKey: string | null; subscriptions: Array<{ id: string; endpoint: string }> };

export function MoverAppInstallCard({ accountId, isTestAccount }: { accountId: string; isTestAccount: boolean }) {
  const { installed, platform, canPrompt, install: promptInstall } = useMoverApp();
  const [guide, setGuide] = useState<InstallPlatform>("desktop");
  const [pushState, setPushState] = useState<"loading" | "off" | "on" | "unsupported" | "blocked">("loading");
  const [settings, setSettings] = useState<PushSettings | null>(null);
  const [busy, setBusy] = useState<"install" | "enable" | "disable" | "test" | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function initialise() {
      await Promise.resolve();
      if (cancelled) return;
      if (!("serviceWorker" in navigator) || !window.isSecureContext) { setPushState("unsupported"); return; }
      try {
        const [registration, response] = await Promise.all([registerMoverAppWorker(), fetch("/api/mover/push", { cache: "no-store" })]);
        if (!response.ok) throw new Error("Notification settings couldn't load. Refresh the page to try again.");
        const config = await response.json() as PushSettings;
        if (cancelled) return;
        registrationRef.current = registration; setSettings(config);
        if (!("PushManager" in window) || !("Notification" in window)) { setPushState("unsupported"); return; }
        const subscription = await registration.pushManager.getSubscription();
        if (cancelled) return;
        const saved = subscription && config.subscriptions.some((item) => item.endpoint === subscription.endpoint);
        // A device may have switched accounts. Do not silently opt the new user
        // in, and stop the old browser subscription before it can show alerts.
        if (subscription && !saved) await subscription.unsubscribe();
        setPushState(Notification.permission === "denied" ? "blocked" : saved && Notification.permission === "granted" ? "on" : "off");
      } catch (cause) {
        if (!cancelled) { setPushState("off"); setError(cause instanceof Error ? cause.message : "Notification setup is unavailable. Please refresh."); }
      }
    }
    void initialise();
    return () => { cancelled = true; };
  }, [accountId]);

  function showGuide() { setGuide(platform); dialogRef.current?.showModal(); }

  async function install() {
    if (!canPrompt) { showGuide(); return; }
    setBusy("install"); setError(""); setNotice("");
    try {
      const outcome = await promptInstall();
      if (outcome === "dismissed") setNotice("You can install the app here whenever you're ready.");
      else if (outcome === "unavailable") showGuide();
      else setNotice("App added. Open it from your new Home Screen icon, then enable notifications.");
    } catch { showGuide(); }
    finally { setBusy(null); }
  }

  async function enable() {
    setError(""); setNotice("");
    if (platform === "ios" && !installed) { showGuide(); return; }
    if (!settings?.ready || !settings.publicKey || !registrationRef.current) { setError("Notification setup isn't ready. Refresh the page and try again."); return; }
    setBusy("enable");
    try {
      // Keep the permission request directly in the user's click gesture (iOS).
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setPushState(permission === "denied" ? "blocked" : "off");
        setNotice(permission === "denied" ? "Notifications are blocked. Allow them in your browser or phone settings, then return here." : "Notifications weren't enabled. You can try again when you're ready.");
        return;
      }
      const registration = registrationRef.current;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: applicationServerKey(settings.publicKey) });
      const response = await fetch("/api/mover/push", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subscription: subscription.toJSON() }) });
      const data = await response.json();
      if (!response.ok) { await subscription.unsubscribe(); throw new Error(data.error || "Couldn't enable notifications."); }
      setPushState("on"); setNotice("Notifications are on for this device. Send a test to check they're reaching you.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn't enable notifications. Please try again."); }
    finally { setBusy(null); }
  }

  async function disable() {
    setBusy("disable"); setError(""); setNotice("");
    try { await disconnectMoverPushDevice(); setPushState("off"); setNotice("Notifications are off on this device. Your email alerts continue."); }
    catch { setError("Couldn't disconnect this device. Please try again."); }
    finally { setBusy(null); }
  }

  async function sendTest() {
    setBusy("test"); setError(""); setNotice("");
    try {
      const subscription = await registrationRef.current?.pushManager.getSubscription();
      if (!subscription) { setPushState("off"); throw new Error("Enable notifications on this device first."); }
      const response = await fetch("/api/mover/push", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "test", endpoint: subscription.endpoint }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || "Couldn't send the test.");
      setNotice(data.message);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn't send the test."); }
    finally { setBusy(null); }
  }

  const iosNeedsInstall = platform === "ios" && !installed;
  const alertsOn = pushState === "on";
  const alertCopy = iosNeedsInstall ? "On iPhone, add the app first. Then open it from your Home Screen to turn alerts on."
    : alertsOn ? "New leads show up on this device, even when the app is closed."
    : pushState === "blocked" ? "Notifications are blocked for this website. Allow them in your phone or browser settings, then refresh this page."
    : pushState === "unsupported" ? "This browser can't show alerts. Try Chrome, or on iPhone open the app from your Home Screen."
    : settings && !settings.ready ? "Phone alerts aren't available yet. You'll still get every lead by email."
    : "Get a notification the moment a new lead arrives.";
  const tick = (on: boolean, Icon: typeof Bell) => (
    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${on ? "bg-brand-teal text-white" : "bg-brand-sky text-brand-blue"}`}>
      {on ? <Check aria-hidden="true" className="h-5 w-5" strokeWidth={3} /> : <Icon aria-hidden="true" className="h-5 w-5" />}
    </span>
  );

  return (
    <section id="install-app" aria-labelledby="mover-app-heading" className="dash-panel scroll-mt-6 p-5 sm:p-6">
      <h2 id="mover-app-heading" className="dash-h2">Get leads on your phone</h2>
      <p className="dash-copy mt-1.5">The faster you call, the better your chance of winning the job. Email alerts stay on either way.</p>
      {isTestAccount ? <p className="dash-copy mt-1">This works on your test account too.</p> : null}
      <div className="mt-4 divide-y divide-[#e6ecf3] border-t border-[#e6ecf3]">
        <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            {tick(installed, Smartphone)}
            <div className="min-w-0">
              <p className="text-base font-bold text-ink">{installed ? "App added" : "Add the app"}</p>
              <p className="dash-copy">{installed ? "Open Match 'n Move from its icon any time." : `Put Match 'n Move on your ${platform === "desktop" ? "phone or computer" : "Home Screen"}. It's free and uses this same account.`}</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2">
            {!installed ? <button type="button" onClick={() => void install()} disabled={Boolean(busy)} className="dash-btn dash-btn-quiet">{busy === "install" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ArrowDownToLine className="h-4 w-4" />}Add the app</button> : null}
            {!installed && canPrompt ? <button type="button" onClick={showGuide} className="dash-link min-h-[44px] text-[0.95rem]">Show me how</button> : null}
          </div>
        </div>
        <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            {tick(alertsOn, Bell)}
            <div className="min-w-0">
              <p className="text-base font-bold text-ink">{alertsOn ? "Phone alerts are on" : "Turn on phone alerts"}</p>
              <p className="dash-copy">{alertCopy}</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2">
            {alertsOn ? <>
              <button type="button" onClick={() => void sendTest()} disabled={Boolean(busy)} className="dash-btn dash-btn-quiet">{busy === "test" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />}Send a test</button>
              <button type="button" onClick={() => void disable()} disabled={Boolean(busy)} className="dash-link min-h-[44px] text-[0.95rem] disabled:opacity-50">Turn off</button>
            </> : iosNeedsInstall ? <button type="button" onClick={showGuide} className="dash-btn dash-btn-quiet">Show me how</button>
              : pushState === "unsupported" ? <button type="button" onClick={showGuide} className="dash-btn dash-btn-quiet">See what works</button>
              : pushState === "blocked" || (settings && !settings.ready) ? null
              : <button type="button" onClick={() => void enable()} disabled={Boolean(busy) || pushState === "loading" || !settings?.ready} className="dash-btn dash-btn-quiet">{busy === "enable" || pushState === "loading" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Bell className="h-4 w-4" />}{pushState === "loading" ? "Checking" : "Turn on alerts"}</button>}
          </div>
        </div>
      </div>
      {notice ? <Notice tone="success" className="mt-4">{notice}</Notice> : null}
      {error ? <Notice tone="error" className="mt-4">{error}</Notice> : null}
      <dialog ref={dialogRef} className="m-auto max-h-[90dvh] w-[calc(100%_-_24px)] max-w-lg overflow-y-auto rounded-[20px] border-0 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-ink-900/60" onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current?.close(); }} aria-labelledby="install-guide-heading">
        <div className="sticky top-0 z-10 border-b border-slate-100 bg-white px-6 pb-5 pt-6">
          <div className="flex items-start justify-between gap-4"><div><h3 id="install-guide-heading" className="dash-h2 text-2xl">Install Match &apos;n Move</h3></div><button type="button" onClick={() => dialogRef.current?.close()} aria-label="Close install guide" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"><X className="h-5 w-5" /></button></div>
          <div className="mt-5 grid grid-cols-3 rounded-xl bg-slate-100 p-1" aria-label="Device instructions">
            {([{ id: "ios", label: "iPhone / iPad", icon: Smartphone }, { id: "android", label: "Android", icon: Smartphone }, { id: "desktop", label: "Computer", icon: Monitor }] as const).map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={guide === id} onClick={() => setGuide(id)} className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-1 text-[11px] font-bold transition sm:text-xs ${guide === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"}`}><Icon className="h-3.5 w-3.5" />{label}</button>)}
          </div>
        </div>
        <ol className="space-y-5 px-6 py-6">{guides[guide].map((step, index) => <li key={step.title} className="flex gap-3.5"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-orange text-xs font-extrabold text-ink">{index + 1}</span><div><h4 className="pt-0.5 text-sm font-bold">{step.title}{guide === "ios" && index === 1 ? <span className="ml-2 inline-flex gap-1 align-middle text-brand-blue"><Share className="h-4 w-4" /><MoreHorizontal className="h-4 w-4" /></span> : null}</h4><p className="mt-1.5 text-sm leading-6 text-slate-600">{step.text}</p></div></li>)}</ol>
        <div className="px-6 pb-6"><div className="rounded-2xl bg-brand-sky p-4 text-sm leading-6 text-ink">Use the same email and password as your mover account. You don&apos;t need to create another account or visit an app store.</div><button type="button" onClick={() => dialogRef.current?.close()} className="dash-btn dash-btn-dark mt-4 w-full">Got it</button></div>
      </dialog>
    </section>
  );
}
