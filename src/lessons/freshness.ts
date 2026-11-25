export interface FreshnessEntry {
  id: string;
  status: "ready" | "soon";
  verifiedAgainst?: string;
  checkedOn?: string;
  maxAgeDays?: number;
}

const DAY_MS = 86_400_000;

/** "1.37" -> [1, 37]; null when it is not a major.minor pair. Compared as numbers, so 1.9 < 1.37. */
function parseMinor(v: string): [number, number] | null {
  const m = /^(\d+)\.(\d+)$/.exec(v.trim());
  return m ? [Number(m[1]), Number(m[2])] : null;
}

/** UTC day number of an instant, so the check does not depend on the machine's time zone. */
const utcDay = (ms: number) => Math.floor(ms / DAY_MS);

/**
 * Problems that should fail the build: ready lessons verified against an older Kubernetes minor than `target`, or whose
 * calendar check is older than `maxAgeDays` or dated in the future. Lessons that are not ready are ignored.
 */
export function checkFreshness(lessons: FreshnessEntry[], target: string, today: Date): string[] {
  const problems: string[] = [];
  const goal = parseMinor(target);
  if (!goal) return [`target "${target}" is not a major.minor version`];
  for (const l of lessons) {
    if (l.status !== "ready") continue;
    if (l.verifiedAgainst) {
      const v = parseMinor(l.verifiedAgainst);
      if (!v) problems.push(`lesson ${l.id}: verifiedAgainst "${l.verifiedAgainst}" is not a major.minor version`);
      else if (v[0] < goal[0] || (v[0] === goal[0] && v[1] < goal[1]))
        problems.push(`lesson ${l.id}: verified against Kubernetes ${l.verifiedAgainst}, the course targets ${target}; re-verify it and bump verifiedAgainst`);
    } else if (l.checkedOn) {
      const checked = Date.parse(`${l.checkedOn}T00:00:00Z`);
      if (Number.isNaN(checked) || l.maxAgeDays === undefined) {
        problems.push(`lesson ${l.id}: checkedOn "${l.checkedOn}" needs a valid ISO date and maxAgeDays`);
        continue;
      }
      const age = utcDay(today.getTime()) - utcDay(checked);
      if (age < 0) {
        const now = new Date(utcDay(today.getTime()) * DAY_MS).toISOString().slice(0, 10);
        problems.push(`lesson ${l.id}: checkedOn ${l.checkedOn} is in the future (today is ${now}); use the date of the last check`);
      } else if (age > l.maxAgeDays) problems.push(`lesson ${l.id}: last checked ${l.checkedOn} (${age} days ago), the limit is ${l.maxAgeDays}; re-check it and update checkedOn`);
    } else {
      problems.push(`lesson ${l.id}: neither verifiedAgainst nor checkedOn is set`);
    }
  }
  return problems;
}
