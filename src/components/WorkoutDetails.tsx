/* Workout detail pages, as in the approved revamp:
 *   WorkoutResult    → "Workout's Result" for the current plan (?results=current) or a past one (?results=back-basics)
 *   WorkoutExercises → "Workout's Exercise", the plan's exercises (?exercises=true)
 * Copy is verbatim from the revamp. */
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Activity, CalendarDays, ChevronLeft, ChevronRight, CircleCheck, Clock, Dumbbell, Loader, Minus, Play, RefreshCw, Target, TrendingUp, Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, ProgressRows, StartPlanDialog, TrendStrip, type ProgressRow } from "@/components/PostureSummary";
import { Bar, PLAN, Ring, WhyPlan, linkCls } from "@/components/PlanBits";

/* ---------- header shared by the detail pages ---------- */
function Head({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="page-head !border-b-0 grid grid-cols-[40px_1fr_40px] items-center gap-2 pb-0 pt-2 land:col-span-2 desk:flex desk:gap-4 desk:py-4">
      <button aria-label="Back" onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card transition hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"><ChevronLeft className="h-4 w-4" /></button>
      <h1 className="truncate text-center text-[19px] font-bold leading-tight tracking-tight desk:text-left desk:text-[22px] desk:font-semibold">{title}</h1>
      <span aria-hidden />
    </div>
  );
}
const wrap = "mx-auto w-full max-w-md space-y-4 fold:max-w-none land:grid land:grid-cols-2 hinge-split land:items-start land:gap-x-6 land:gap-y-4 land:space-y-0";

/* ---------- data ---------- */
type Trend = "Better" | "Same" | "Worse";
type Row = { k: string; from: string; to: string; delta?: string; tone?: "pain" };
type Part = { name: string; focus?: boolean; trend: Trend; note: string; rows: Row[] };
type Result = {
  tag?: string; name: string; sub: string; active?: boolean; summary: string; sessions?: string;
  why?: string[]; from?: string; progress?: { done: number; total: number; pct: number };
  before?: { label: string; when: string; score: number; report: string }[];
  rechecks?: { summary: string; first: string; final: string; finalDelta: string; firstWhen: string; finalWhen: string };
  partsSub: string; parts: ProgressRow[]; accuracy: [string, number, number][]; exercises?: Exercise[];
};
type Exercise = { name: string; kind: "Strength" | "Stretch" | "Warm-up" | "Mobility"; perDay: number; today?: [number, number] };

const CURRENT_EX: Exercise[] = [
  { name: "Squeeze Blades", kind: "Strength", perDay: 3, today: [3, 3] },
  { name: "Chest Stretch", kind: "Stretch", perDay: 2, today: [2, 2] },
  { name: "Isometric Neck Flexion", kind: "Strength", perDay: 3, today: [2, 3] },
  { name: "Neck Rotation", kind: "Warm-up", perDay: 2, today: [1, 2] },
  { name: "Chin Tucks", kind: "Strength", perDay: 3, today: [0, 3] },
];

export const RESULTS: Record<string, Result> = {
  current: {
    name: PLAN.name, sub: "Week 6 of 6", active: true, summary: "+1 points · 2 of 3 body parts better", sessions: "488 of 546 sessions done",
    before: [
      { label: "Workout start", when: "Nov 3 08:40", score: 64, report: "painsharp" },
      { label: "Mid-workout re-check", when: "Nov 9 14:30", score: 65, report: "manymoments" },
    ],
    partsSub: "Workout start → mid-workout re-check",
    parts: [
      { part: "head", name: "Head & Neck", care: true, trend: "Better", text: "Less time in bad posture and less pain than at the start.", level: ["Significant", "Significant"],
        time: { from: "5 min", to: "2 min", trend: "Better" }, pains: [{ name: "Head & neck pain", from: "8/10", to: "7/10", trend: "Better" }] },
      { part: "shoulders", name: "Shoulders & Upper Back", trend: "Better", text: "Back to Balanced, with less time in bad posture. Nice work.", level: ["Significant", "Balanced"],
        time: { from: "2 min", to: "0 min", trend: "Better" } },
      { part: "spine", name: "Spine & Torso", trend: "Same", text: "Steady at Balanced.", level: ["Balanced", "Balanced"],
        time: { from: "0 min", to: "0 min", trend: "Same" } },
    ],
    accuracy: [["Squeeze Blades", 71, 78], ["Chest Stretch", 68, 83], ["Isometric Neck Flexion", 71, 88], ["Neck Rotation", 69, 81], ["Chin Tucks", 71, 82]],
  },
  "back-basics": {
    tag: "Spinal postural dysfunction", name: "Back Basics", sub: "Built for your spine & torso. Sep 14 – Oct 12, 2026 · 4 weeks", summary: "+13 points · 2 of 3 better",
    why: [
      "Your lower back hurts (6/10), so we start there to ease it first.",
      "That check: your spine & torso spent the longest at serious angles (42 min).",
      "Most exercises ease your spine lean, and a few help your shoulders & upper back too.",
    ],
    from: "From your check on Sep 14",
    progress: { done: 255, total: 280, pct: 91 },
    rechecks: { summary: "+13 points · 2 of 3 better", first: "61", firstWhen: "Sep 14 09:10", final: "74", finalDelta: "+13", finalWhen: "Oct 12 09:30" },
    partsSub: "Workout start → final re-check",
    parts: [
      { part: "spine", name: "Spine & Torso", care: true, trend: "Better", text: "Now Slight, with less pain than at the start. Nice work.", level: ["Moderate", "Slight"],
        pains: [{ name: "Spine & torso pain", from: "6/10", to: "3/10", trend: "Better" }] },
      { part: "shoulders", name: "Shoulders & Upper Back", trend: "Better", text: "Now Slight. Nice work.", level: ["Moderate", "Slight"] },
      { part: "head", name: "Head & Neck", trend: "Same", text: "Steady at Slight.", level: ["Slight", "Slight"] },
    ],
    accuracy: [["Cat Cow", 62, 84], ["Squeeze Blades", 66, 80]],
    exercises: [{ name: "Cat Cow", kind: "Mobility", perDay: 7 }, { name: "Squeeze Blades", kind: "Strength", perDay: 3 }],
  },
};

/* level and pain colours */
const LEVEL_TONE: Record<string, string> = { Balanced: "text-success", Slight: "text-primary", Moderate: "text-warning", Significant: "text-destructive" };
const painTone = (v: string) => { const n = parseInt(v); return n >= 7 ? "text-destructive" : n >= 4 ? "text-warning" : "text-primary"; };

function TrendChip({ t }: { t: Trend }) {
  const Icon = t === "Better" ? TrendingUp : Minus;
  return <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold", t === "Better" ? "bg-success/15 text-success" : "bg-white/[0.06] text-muted-foreground")}><Icon className="h-3 w-3" />{t}</span>;
}

/* ---------- Workout's Result ---------- */
export function WorkoutResult({ id = "current", onBack }: { id?: string; onBack: () => void }) {
  const r = RESULTS[id] ?? RESULTS.current;
  const past = !r.active;
  return (
    <div className={wrap}>
      <Head title="Workout's Result" onBack={onBack} />
      <div className="space-y-4">
        {/* plan */}
        <section className="ps-rise relative overflow-hidden rounded-[24px] border border-primary/20 bg-gradient-to-br from-primary/[0.14] via-[#0d1626] to-secondary/[0.08] p-5">
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative">
            {r.tag && <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 py-1 text-[11.5px] text-muted-foreground ring-1 ring-inset ring-white/[0.08]">{r.tag}</span>}
            <div className="flex items-start gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-[0_10px_24px_-10px] shadow-primary" aria-hidden><Dumbbell className="h-[22px] w-[22px]" /></span>
              <div className="min-w-0 flex-1">
                <h2 className="text-[21px] font-bold leading-tight tracking-tight">{r.name}</h2>
                <p className="mt-0.5 text-[13px] text-muted-foreground">{r.sub}</p>
              </div>
              {r.active && <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-1 text-[12px] font-semibold text-primary ring-1 ring-inset ring-primary/35"><Loader className="h-3.5 w-3.5 animate-[spin_3s_linear_infinite]" />Active</span>}
            </div>
            {r.active && <>
              <p className="mt-4 text-[16px] font-semibold">{r.summary}</p>
              <p className="mt-1 text-[13px] text-muted-foreground">{r.sessions}</p>
              <Bar pct={(488 / 546) * 100} className="mt-3" />
            </>}
            {r.why && <div className="mt-4"><WhyPlan bullets={r.why} from={r.from} /></div>}
            {r.progress && (
              <div className="mt-4">
                <div className="flex items-baseline justify-between gap-2 text-[13px]">
                  <span className="text-muted-foreground">Plan progress</span>
                  <span><b className="font-semibold tabular-nums">{r.progress.done}</b><span className="text-muted-foreground"> of {r.progress.total} sessions · {r.progress.pct}%</span></span>
                </div>
                <Bar pct={r.progress.pct} className="mt-2" />
              </div>
            )}
          </div>
        </section>

        {/* before → after (current) or re-checks (past) */}
        {r.before && (
          <Card title="Before → After" icon={Activity}>
            <div className="grid grid-cols-2 gap-2.5">
              {r.before.map((b, i) => (
                <div key={b.label} className={cn("rounded-2xl border p-3.5", i ? "border-primary/25 bg-primary/[0.06]" : "border-white/[0.07] bg-white/[0.025]")}>
                  <div className="text-[12px] text-muted-foreground">{b.label}</div>
                  <div className="text-[13.5px] font-semibold tabular-nums">{b.when}</div>
                  <div className="mt-1.5 text-[32px] font-light leading-none tabular-nums">{b.score}</div>
                  <Link to="/posture-monitor" search={{ report: b.report }} className={cn(linkCls, "mt-2.5 text-[12.5px]")}>View report<ChevronRight className="h-3.5 w-3.5" /></Link>
                </div>
              ))}
            </div>
          </Card>
        )}
        {r.rechecks && (
          <Card title="Re-checks" icon={RefreshCw} aside={<b className="font-semibold text-foreground">{r.rechecks.summary}</b>}>
            <div className="grid grid-cols-2 gap-2.5">
              {[["First", r.rechecks.first, "", r.rechecks.firstWhen], ["Final", r.rechecks.final, r.rechecks.finalDelta, r.rechecks.finalWhen]].map(([k, v, d, w]) => (
                <div key={k} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold"><CircleCheck className="h-4 w-4 text-success" />{k}</div>
                  <div className="mt-1.5 text-[13px] text-muted-foreground"><b className="text-[15px] font-semibold text-foreground tabular-nums">{v}</b>{d && <b className="ml-1 font-semibold text-success">{d}</b>} · {w}</div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <div className="space-y-4">
        <Card title="Body parts" icon={Users}>
          <p className="-mt-1.5 mb-2.5 text-[12.5px] text-muted-foreground">{r.partsSub}</p>
          <div className="mb-3"><TrendStrip rows={r.parts} /></div>
          <ProgressRows rows={r.parts} careLabel="plan focus" />
        </Card>
        <Accuracy rows={r.accuracy} />
        {past && r.exercises && (
          <Card title="Exercises" icon={Dumbbell} aside={<span className="text-muted-foreground">{r.exercises.length}</span>}>
            <ExerciseList items={r.exercises} />
          </Card>
        )}
      </div>
    </div>
  );
}

function Accuracy({ rows }: { rows: [string, number, number][] }) {
  const navigate = useNavigate();
  return (
    <Card title="Exercises · Accuracy checking" icon={Target}>
      <p className="-mt-1.5 mb-2 text-[12.5px] text-muted-foreground">First session in this workout → latest.</p>
      <ul className="divide-y divide-white/[0.06]">
        {rows.map(([name, a, b]) => (
          <li key={name}>
            <button onClick={() => navigate({ to: "/workout", search: { exercise: name } })} className="group flex w-full items-center gap-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
              <span className="min-w-0 flex-1 truncate text-[14px] transition-colors group-hover:text-foreground">{name}</span>
              <span className="w-[62px] shrink-0 text-right text-[13px] tabular-nums"><span className="text-muted-foreground">{a} → </span><b className="font-semibold">{b}</b></span>
              <span className="inline-flex w-[46px] shrink-0 items-center justify-end gap-0.5 text-[12px] font-semibold text-success tabular-nums"><TrendingUp className="h-3 w-3" />+{b - a}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ---------- exercise rows ---------- */
const KIND: Record<Exercise["kind"], { tile: string; chip: string }> = {
  Strength: { tile: "from-[#6d4dff] to-[#3b2bb0]", chip: "bg-primary/15 text-primary" },
  Stretch: { tile: "from-[#d9466f] to-[#7a1f3d]", chip: "bg-primary/15 text-primary" },
  "Warm-up": { tile: "from-[#e0912f] to-[#7a4a12]", chip: "bg-primary/15 text-primary" },
  Mobility: { tile: "from-[#2f8be0] to-[#1a4a7a]", chip: "bg-primary/15 text-primary" },
};
function ExerciseList({ items }: { items: Exercise[] }) {
  const navigate = useNavigate();
  return (
    <ul className="-mx-4 -mb-4 divide-y divide-white/[0.06]">
      {items.map((e, i) => {
        const done = e.today && e.today[0] >= e.today[1];
        return (
          <li key={e.name} className="ps-rise" style={{ animationDelay: `${80 + i * 50}ms` }}>
            <button onClick={() => navigate({ to: "/workout", search: { exercise: e.name } })} className="group flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/60">
              <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-[inset_0_1px_0_rgba(255,255,255,.2)] transition group-hover:scale-105", KIND[e.kind].tile)} aria-hidden><Play className="ml-0.5 h-4 w-4 fill-current" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold">{e.name}</span>
                <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground">
                  <span className={cn("rounded-md px-1.5 py-0.5 text-[11.5px] font-medium", KIND[e.kind].chip)}>{e.kind}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{e.perDay} a day</span>
                  {e.today && <span className={done ? "text-success" : undefined}>· Today {e.today[0]}/{e.today[1]}</span>}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Workout's Exercise ---------- */
export function WorkoutExercises({ onBack }: { onBack: () => void }) {
  const [askTime, setAskTime] = useState(false);
  const stats = [["546", "sessions", Activity], ["5", "exercises", Dumbbell], ["6", "weeks", CalendarDays]] as const;
  // today's progress across the list below (no new copy — the ring just sums the "Today x/y" figures)
  const done = CURRENT_EX.reduce((n, e) => n + (e.today?.[0] ?? 0), 0), total = CURRENT_EX.reduce((n, e) => n + (e.today?.[1] ?? 0), 0);
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className={wrap}>
      <Head title="Workout's Exercise" onBack={onBack} />
      <section className="ps-rise relative overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#0d1524] p-5 shadow-[0_24px_60px_-28px_rgba(0,0,0,.9),inset_0_1px_0_rgba(255,255,255,.05)] land:self-start">
        {/* soft light from the top-right, fine grid texture fading out */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_100%_0%,color-mix(in_oklab,var(--color-primary)_22%,transparent),transparent_60%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(255,255,255,.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.04)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(80%_70%_at_100%_0%,#000,transparent)]" />
        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary"><span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--color-primary)]" aria-hidden />{PLAN.name}</span>
              <h2 className="mt-1.5 text-[24px] font-bold leading-tight tracking-tight">Your exercises</h2>
            </div>
            <span className="relative -mr-1 -mt-1 rounded-full bg-black/25 p-1 ring-1 ring-white/[0.06]" role="img" aria-label={`Today ${done} of ${total}`}>
              <Ring pct={pct} label={`${done}/${total}`} size={58} tone={pct === 100 ? "success" : "primary"} />
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-white/[0.05] px-3 py-1.5 text-[12.5px] text-foreground/80 ring-1 ring-inset ring-white/[0.07]">
              <Clock className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
              <span className="truncate">Daily routine · starts at <b className="font-semibold text-foreground tabular-nums">08:00</b></span>
            </span>
            <button onClick={() => setAskTime(true)} className="shrink-0 rounded-full px-2.5 py-1.5 text-[12.5px] font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">Change</button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {stats.map(([v, l, Icon]) => (
              <div key={l} className="rounded-2xl bg-white/[0.035] p-3 ring-1 ring-inset ring-white/[0.06]">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary/12 text-primary ring-1 ring-inset ring-primary/20" aria-hidden><Icon className="h-3.5 w-3.5" /></span>
                <div className="mt-2.5 text-[22px] font-semibold leading-none tabular-nums">{v}</div>
                <div className="mt-1 text-[12px] text-muted-foreground">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Card title="All exercises" icon={Dumbbell} aside={<span className="text-muted-foreground">{CURRENT_EX.length}</span>}>
        <ExerciseList items={CURRENT_EX} />
      </Card>
      <StartPlanDialog open={askTime} onOpenChange={setAskTime} planName={PLAN.name} />
    </div>
  );
}
