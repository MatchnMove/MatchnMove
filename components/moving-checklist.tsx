"use client";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import {
  CHECKLIST_TASKS,
  checklistDate,
  parseChecklist,
} from "@/lib/moving-checklist";
import { trackAnalyticsEvent } from "@/lib/analytics";
const KEY = "mm_moving_checklist_v1";
export function MovingChecklist() {
  const savedSignature = useRef("");
  const [date, setDate] = useState("");
  const [done, setDone] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = localStorage.getItem(KEY);
        const saved = parseChecklist(raw);
        if (saved) {
          savedSignature.current = JSON.stringify([saved.date, saved.done]);
          setDate(saved.date);
          setDone(saved.done);
          trackAnalyticsEvent("checklist_revisited", { source: "checklist" });
        } else if (raw) localStorage.removeItem(KEY);
      } catch {
        setStorageError(true);
      }
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!ready || (!date && !done.length)) return;
    const signature = JSON.stringify([date, done]);
    if (signature === savedSignature.current) return;
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          version: 1,
          date,
          done,
          expiresAt: Date.now() + 90 * 86400000,
        }),
      );
      savedSignature.current = signature;
    } catch {
      queueMicrotask(() => setStorageError(true));
    }
  }, [date, done, ready]);
  function exportList() {
    const text = [
      "My moving checklist",
      date ? "Moving date: " + date : "Date not confirmed",
      "",
      ...CHECKLIST_TASKS.map(
        (t) =>
          (done.includes(t.id) ? "[x] " : "[ ] ") +
          t.text +
          (date ? " \u00b7 " + checklistDate(date, t.days) : ""),
      ),
    ].join("\n");
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-moving-checklist.txt";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <section className="bg-white pt-12 sm:pt-16 print:pt-0">
      <div className="marketing-shell">
      <div className="panel max-w-4xl shadow-lift">
        <p className="eyebrow">Your personal plan</p>
        <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">Make the checklist yours.</h2>
        <p className="mt-4 leading-7 text-slate-600">
          No account required. Only your moving date and completed task IDs are
          saved on this browser, for 90 days after your last change. No address
          or contact details are stored here.
        </p>
        <label className="field-label mt-6">
          Moving date (optional)
          <input
            type="date"
            className="field mt-2 block font-normal sm:w-72"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              trackAnalyticsEvent("checklist_started", { source: "checklist" });
            }}
          />
        </label>
        <p className="mt-6 font-bold text-ink" role="status">
          {done.length} of {CHECKLIST_TASKS.length} complete
        </p>
        <progress
          className="mm-progress mt-3 block h-2.5 w-full"
          max={CHECKLIST_TASKS.length}
          value={done.length}
          aria-label="Checklist progress"
        />
        {Array.from(new Set(CHECKLIST_TASKS.map((t) => t.group))).map(
          (group) => (
            <fieldset className="mt-8" key={group}>
              <legend className="text-lg font-extrabold text-ink">{group}</legend>
              <div className="mt-3 space-y-2">
                {CHECKLIST_TASKS.filter((t) => t.group === group).map(
                  (task) => (
                    <div
                      className="flex items-start gap-3 rounded-2xl bg-brand-mist p-4"
                      key={task.id}
                    >
                      <input
                        id={"check-" + task.id}
                        type="checkbox"
                        className="mt-1 h-5 w-5 shrink-0 accent-brand-tealDeep"
                        checked={done.includes(task.id)}
                        onChange={(e) => {
                          setDone((current) =>
                            e.target.checked
                              ? [...current, task.id]
                              : current.filter((v) => v !== task.id),
                          );
                          trackAnalyticsEvent("checklist_started", {
                            source: "checklist",
                          });
                        }}
                      />
                      <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-4">
                        <label
                          className={
                            "cursor-pointer leading-7 " +
                            (done.includes(task.id)
                              ? "text-slate-500 line-through"
                              : "text-slate-800")
                          }
                          htmlFor={"check-" + task.id}
                        >
                          {task.text}
                        </label>
                        {date && (
                          <p className="text-sm text-slate-500">
                            Plan for {checklistDate(date, task.days)}
                          </p>
                        )}
                        {"href" in task && (
                          <Link
                            className="text-link inline-block py-1 text-sm"
                            href={task.href}
                          >
                            Open tool
                          </Link>
                        )}
                      </div>
                    </div>
                  ),
                )}
              </div>
            </fieldset>
          ),
        )}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            onClick={exportList}
            className="btn-dark"
          >
            Export checklist
          </button>
          <button
            className="text-link min-h-11 px-3"
            onClick={() => {
              setDate("");
              setDone([]);
              try {
                localStorage.removeItem(KEY);
              } catch {}
            }}
          >
            Clear checklist
          </button>
        </div>
        {storageError && (
          <p role="status" className="mt-4 text-sm">
            Browser saving is unavailable. Export your checklist to keep a copy.
          </p>
        )}
      </div>
      </div>
    </section>
  );
}
