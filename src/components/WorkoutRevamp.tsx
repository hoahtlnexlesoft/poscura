/* Workout page, as in the approved revamp:
 *   fresh → no check, no plan yet
 *   none  → check done, plan suggested, no schedule
 *   today → plan running, sessions today
 *   rest  → plan running, rest day (halfway re-check due)
 *   mid   → halfway: mid re-check
 *   final → last week: final re-check
 * Copy is verbatim from the revamp. */
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CalendarCheck, ChevronRight, Dumbbell, Gauge as GaugeIcon, History, ListChecks, Leaf, MoreHorizontal, RefreshCw, Share2, TrendingUp, Video, X, CalendarClock, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, StartPlanDialog } from "@/components/PostureSummary";
import { PoseScan } from "@/components/PoseScan";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  Bar, FocusNote, HistoryList, PLAN, PlanHead, PlanTag, SUGGESTED_META, ReadyBar, RecheckRow, SessionList, StatTiles, UP_NEXT, UpNext, WHY, WeekGrid, WhyPlan, gradBtn, ghostBtn, linkCls,
} from "@/components/PlanBits";

export type WorkoutState = "fresh" | "none" | "today" | "rest" | "mid" | "final";

type Running = {
  sub: string; week: number; done: number; pct: number; focus: string;
  recheck?: { title: string; text: string; cta: string }; next?: string; rest?: boolean;
};
const RUN: Record<Exclude<WorkoutState, "fresh" | "none">, Running> = {
  today: { sub: "Week 2 of 6 · about 28 days to go", week: 2, done: 172, pct: 32, focus: "Less pain and better posture overall. Watch your time in bad posture (32 min).", next: "Next re-check: mid, week 3" },
  rest: { sub: "Week 3 of 6 · about 21 days to go", week: 3, done: 237, pct: 43, focus: "Less pain and better posture overall. Watch your time in bad posture (32 min).", rest: true,
    recheck: { title: "You're halfway. See what's changing", text: "5 minutes shows what your first 3 weeks did.", cta: "Start mid re-check" } },
  mid: { sub: "Week 3 of 6 · about 21 days to go", week: 3, done: 254, pct: 47, focus: "Less pain and better posture overall. Watch your time in bad posture (32 min).",
    recheck: { title: "You're halfway. See what's changing", text: "5 minutes shows what your first 3 weeks did.", cta: "Start mid re-check" } },
  final: { sub: "Week 6 of 6 · final week", week: 6, done: 488, pct: 89, focus: "Less time in bad posture and less pain than at the start.",
    recheck: { title: "See what 6 weeks changed", text: "5 minutes shows your real result and builds your next plan.", cta: "Start final re-check" } },
};

export function WorkoutRevamp({ state: initial = "today" }: { state?: WorkoutState }) {
  const [state, setState] = useState<WorkoutState>(initial);
  const [askTime, setAskTime] = useState(false);
  const title = <h1 className="text-[24px] font-bold tracking-tight land:col-span-2">Workout</h1>;
  const wrap = "mx-auto w-full max-w-md space-y-4 fold:max-w-none land:grid land:grid-cols-2 hinge-split land:items-start land:gap-x-6 land:gap-y-4 land:space-y-0";

  if (state === "fresh") return <div className={wrap}>{title}<Fresh /></div>;

  return (
    <div className={wrap}>
      {title}
      <div className="space-y-4">
        {state === "none" ? <Suggested onStart={() => setAskTime(true)} /> : <Current r={RUN[state]} onReschedule={() => setAskTime(true)} onCancel={() => setState("none")} />}
      </div>
      <div className="space-y-4">
        {state !== "none" && <Sessions r={RUN[state]} onChange={() => setAskTime(true)} />}
        <Card title="Workout History" icon={History} aside={<span className="text-muted-foreground">4 past workouts</span>}>
          <HistoryList />
        </Card>
      </div>
      <StartPlanDialog open={askTime} onOpenChange={setAskTime} planName={PLAN.name} onStart={() => state === "none" && setState("today")} />
    </div>
  );
}

/* ---------- no check yet ---------- */
function Fresh() {
  const navigate = useNavigate();
  const steps = [
    { Icon: Video, t: "1. Check your posture", d: "Work as usual while the camera watches." },
    { Icon: GaugeIcon, t: "2. Get your plan", d: "Short daily exercises for your weakest area." },
    { Icon: TrendingUp, t: "3. See it improve", d: "Re-checks show what's changed." },
  ];
  return (
    <section className="ps-rise relative overflow-hidden rounded-[24px] border border-primary/25 bg-gradient-to-br from-primary/[0.16] via-[#0d1626] to-secondary/[0.10] p-5 land:col-span-2 land:mx-auto land:w-full land:max-w-[560px]">
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary/25 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-48 [background-image:linear-gradient(rgb(255_255_255/0.035)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.035)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      {/* what the first check looks like */}
      <div className="relative -mt-1 mb-3 flex h-[150px] justify-center" aria-hidden><PoseScan /></div>
      <div className="relative">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">Your workout plan</span>
        <h2 className="mt-1.5 text-[22px] font-bold leading-tight tracking-tight">It starts with one check</h2>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">Poscura builds your plan from how you actually sit, so the exercises fit you, not everyone.</p>
        {/* steps on a connecting line */}
        <ol className="relative mt-4 grid gap-3.5">
          <span aria-hidden className="absolute bottom-5 left-[19px] top-5 w-px bg-gradient-to-b from-primary/50 via-primary/25 to-secondary/40" />
          {steps.map(({ Icon, t, d }, i) => (
            <li key={t} className="ps-rise relative flex gap-3" style={{ animationDelay: `${150 + i * 90}ms` }}>
              <span className={cn("relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full", i === 0 ? "bg-gradient-to-br from-primary to-secondary text-white shadow-[0_8px_20px_-8px] shadow-primary" : "bg-[#0f1a2c] text-primary ring-1 ring-inset ring-primary/35")}><Icon className="h-[17px] w-[17px]" /></span>
              <span className="min-w-0 pt-0.5">
                <b className="block text-[14px] font-semibold">{t}</b>
                <span className="text-[13px] text-muted-foreground">{d}</span>
              </span>
            </li>
          ))}
        </ol>
        <button onClick={() => navigate({ to: "/posture-monitor" })} className={cn(gradBtn, "mt-5 h-12 w-full text-[15px]")}><Video className="h-4 w-4" />Start your first check</button>
      </div>
    </section>
  );
}

/* ---------- suggested plan, no schedule ---------- */
function Suggested({ onStart }: { onStart: () => void }) {
  const navigate = useNavigate();
  return (
    <Card title="Suggested workout" icon={Sparkles} aside={<PlanTag />}>
      <PlanHead meta={SUGGESTED_META} desc={PLAN.desc} />
      <div className="mt-3"><WhyPlan bullets={[WHY.pain, WHY.check, WHY.moves]} from="From your check today, 11:00" /></div>
      <button onClick={() => navigate({ to: "/workout", search: { exercises: "true" } })} className={cn(ghostBtn, "group mt-3 h-11 w-full text-[14px]")}>Exercise details<ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></button>
      <ReadyBar onStart={onStart} />
    </Card>
  );
}

/* ---------- current plan ---------- */
function Current({ r, onReschedule, onCancel }: { r: Running; onReschedule: () => void; onCancel: () => void }) {
  const navigate = useNavigate();
  const menu = [
    { Icon: ListChecks, l: "All exercises", run: () => navigate({ to: "/workout", search: { exercises: "true" } }) },
    { Icon: CalendarClock, l: "Reschedule", run: onReschedule },
    { Icon: Share2, l: "Share plan", run: () => navigator.share?.({ title: PLAN.name, url: location.href }).catch(() => {}) },
    { Icon: X, l: "Cancel plan", run: onCancel, danger: true },
  ];
  return (
    <Card title="Current workout" icon={ListChecks} aside={
      <DropdownMenu>
        <DropdownMenuTrigger aria-label="Plan options" className="-my-1 flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.05] text-foreground/80 ring-1 ring-inset ring-white/[0.08] transition hover:bg-white/[0.09] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 data-[state=open]:bg-white/[0.10]">
          <MoreHorizontal className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="min-w-[190px] rounded-2xl border-white/[0.08] bg-[#121a2b] p-1.5 shadow-[0_20px_50px_-12px_rgba(0,0,0,.8)]">
          {menu.map(({ Icon, l, run, danger }) => (
            <DropdownMenuItem key={l} onSelect={run} className={cn("gap-2.5 rounded-xl px-3 py-2.5 text-[13.5px]", danger && "text-destructive focus:bg-destructive/10 focus:text-destructive")}>
              <Icon className={cn("h-4 w-4", danger ? "text-destructive" : "text-muted-foreground")} />{l}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    }>
      <PlanHead meta={r.sub} desc="Built for your head & neck." />
      <div className="mt-3"><WhyPlan bullets={[WHY.pain, WHY.moves]} from="From your check on Nov 3" /></div>
      <div className="mt-3"><StatTiles done={r.done} total={546} pct={r.pct} /></div>
      <FocusNote className="mt-3" title="Focus: Head & Neck"
        action={<button onClick={() => navigate({ to: "/workout", search: { results: "current" } })} className={cn(linkCls, "shrink-0 text-[12.5px]")}>See results<ChevronRight className="h-3.5 w-3.5" /></button>}>
        {r.focus}
      </FocusNote>
      {r.recheck ? (
        <div className="relative mt-3 overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/[0.12] to-secondary/[0.06] p-3.5">
          <div aria-hidden className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-primary/20 blur-2xl" />
          <b className="relative flex items-center gap-2 text-[14px] font-semibold text-primary"><RefreshCw className="h-4 w-4" />{r.recheck.title}</b>
          <p className="relative mt-1 text-[13.5px] text-foreground/85">{r.recheck.text}</p>
          <button onClick={() => navigate({ to: "/posture-monitor" })} className={cn(gradBtn, "relative mt-3 h-11 w-full text-[14px]")}>{r.recheck.cta}</button>
        </div>
      ) : r.next && <div className="mt-3"><RecheckRow>{r.next}</RecheckRow></div>}
    </Card>
  );
}

/* ---------- today / week ---------- */
function Sessions({ r, onChange }: { r: Running; onChange: () => void }) {
  const [tab, setTab] = useState<"today" | "week">("today");
  return (
    <Card title={tab === "today" ? "Today's sessions" : "This week"} icon={CalendarCheck}>
      <div className="-mt-1 mb-3 flex items-center gap-3">
        <p className="min-w-0 flex-1 text-[12.5px] text-muted-foreground">Every day from 08:00 · <button onClick={onChange} className="font-semibold text-primary transition hover:text-primary/80">Change</button></p>
        <div role="tablist" className="flex shrink-0 rounded-full bg-white/[0.04] p-1 ring-1 ring-inset ring-white/[0.07]">
          {(["today", "week"] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={cn("h-7 rounded-full px-3.5 text-[12.5px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                tab === t ? "bg-white/[0.10] text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>{t === "today" ? "Today" : "Week"}</button>
          ))}
        </div>
      </div>
      {tab === "week" ? <WeekGrid week={r.week} /> : r.rest ? (
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-success/[0.12] text-success"><Leaf className="h-5 w-5" /></span>
          <span className="min-w-0">
            <b className="block text-[14px] font-semibold">Rest day · no workouts today</b>
            <span className="text-[12.5px] text-muted-foreground">Next session tomorrow at 08:00.</span>
          </span>
        </div>
      ) : (
        <div className="grid gap-2.5">
          <div>
            <div className="text-[13px]"><b className="font-semibold">Today · 8 of 13 sessions</b><span className="text-muted-foreground"> · 2 of 5 exercises done</span></div>
            <Bar pct={(8 / 13) * 100} className="mt-2" />
          </div>
          <UpNext {...UP_NEXT} />
          <SessionList />
        </div>
      )}
    </Card>
  );
}
