import { canCleanerAccessLeads, hasCleanerServiceRegions } from "@/lib/cleaner-readiness";

/**
 * The setup guide shown to movers and cleaners. Steps mirror the server-side
 * lead access rules (lib/mover-lead-access.ts and lib/cleaner-readiness.ts), so
 * the dashboard never asks a partner for something that does not unlock leads.
 */
export type SetupStepId = "email" | "details" | "approval" | "leads";
export type SetupStepState = "done" | "current" | "waiting" | "upcoming";

export type SetupStep = {
  id: SetupStepId;
  /** Short name used under the road. */
  short: string;
  title: string;
  state: SetupStepState;
};

export type PartnerSetup = {
  steps: SetupStep[];
  /** True only when the server would send this account leads. */
  ready: boolean;
  /** Steps the partner still has to do themselves. */
  remaining: number;
};

type Task = Omit<SetupStep, "state"> & { done: boolean; waitingOnUs?: boolean };

function buildSetup(tasks: Task[], ready: boolean): PartnerSetup {
  let reachedCurrent = false;
  const steps = tasks.map(({ done, waitingOnUs, ...step }): SetupStep => {
    if (done) return { ...step, state: "done" };
    if (reachedCurrent) return { ...step, state: "upcoming" };
    reachedCurrent = true;
    return { ...step, state: waitingOnUs ? "waiting" : "current" };
  });

  return {
    steps,
    ready,
    remaining: tasks.filter((task) => !task.done && !task.waitingOnUs && task.id !== "leads").length,
  };
}

export function getMoverSetup(mover: {
  emailVerified: boolean;
  serviceAreas: readonly string[];
  canAccessLeads: boolean;
}): PartnerSetup {
  return buildSetup(
    [
      { id: "email", short: "Email", title: "Confirm your email", done: mover.emailVerified },
      {
        id: "details",
        short: "Regions",
        title: "Tell us who to call and where you work",
        done: hasCleanerServiceRegions(mover.serviceAreas),
      },
      { id: "leads", short: "Get leads", title: "Get leads", done: mover.canAccessLeads },
    ],
    mover.canAccessLeads,
  );
}

export function getCleanerSetup(cleaner: {
  emailVerified: boolean;
  serviceAreas: readonly string[];
  status: string;
}): PartnerSetup {
  const ready = canCleanerAccessLeads(cleaner);
  return buildSetup(
    [
      { id: "email", short: "Email", title: "Confirm your email", done: cleaner.emailVerified || ready },
      {
        id: "details",
        short: "Regions",
        title: "Choose where you clean",
        done: hasCleanerServiceRegions(cleaner.serviceAreas),
      },
      {
        id: "approval",
        short: "Our check",
        title: "We check your account",
        done: cleaner.status === "ACTIVE",
        waitingOnUs: true,
      },
      { id: "leads", short: "Get leads", title: "Get leads", done: ready },
    ],
    ready,
  );
}

/** "Auckland", "Auckland and Waikato", "Auckland, Waikato and 3 more regions". */
export function formatRegionList(regions: readonly string[], limit = 3) {
  if (regions.length <= 1) return regions[0] ?? "";
  if (regions.length > limit) {
    const extra = regions.length - (limit - 1);
    return `${regions.slice(0, limit - 1).join(", ")} and ${extra} more regions`;
  }
  return `${regions.slice(0, -1).join(", ")} and ${regions[regions.length - 1]}`;
}
