/* Preview demo stage, shared by Dashboard and Workout so moving between tabs stays in the same story:
 * Dashboard 03c ↔ Workout 05c (today), 03d ↔ 05e (mid re-check), 03e ↔ 05f (final re-check), plus fresh / none.
 * Workout's "rest" day maps to Dashboard "today". */
const KEY = "poscura.demoStage";
type Stage = "fresh" | "none" | "today" | "rest" | "mid" | "final";

export function rememberStage(s: Stage) {
  try { sessionStorage.setItem(KEY, s); } catch { /* storage off: no sharing */ }
}

export function demoStage(page: "home"): "fresh" | "none" | "today" | "mid" | "final" | undefined;
export function demoStage(page: "workout"): Stage | undefined;
export function demoStage(page: "home" | "workout") {
  let s: string | null = null;
  try { s = sessionStorage.getItem(KEY); } catch { return undefined; }
  if (!s) return undefined;
  if (page === "home") return s === "rest" ? "today" : (s as "fresh" | "none" | "today" | "mid" | "final");
  return s as Stage;
}
