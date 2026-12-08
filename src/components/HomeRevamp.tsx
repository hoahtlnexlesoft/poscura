/* Home (Dashboard), as in the approved revamp:
 *   fresh → first login: get started, what you'll get, how you feel
 *   none  → a plan is suggested but not started (no schedule yet)
 *   today → a plan is running: workout assessment + today's sessions
 * Copy is verbatim from the revamp. */
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Activity, CalendarCheck, ChevronRight, CircleCheck, Dumbbell, Gauge as GaugeIcon, HeartPulse, ListChecks, Plus, Sparkles,
  TrendingUp, TriangleAlert, Video,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BodyMap, Card, Gauge, band, StartPlanDialog } from "@/components/PostureSummary";
import {
  Disclaimer, FocusNote, ImprovementTiles, PLAN, PlanHead, PlanTag, SUGGESTED_META, ReadyBar, SessionList, StatTiles, UP_NEXT, UpNext, gradBtn, ghostBtn, linkCls,
} from "@/components/PlanBits";

export type HomeState = "fresh" | "none" | "today";

export function HomeRevamp({ state: initial = "today" }: { state?: HomeState }) {
  const [state, setState] = useState<HomeState>(initial);
  const [askTime, setAskTime] = useState(false);
  if (state === "fresh") return <Fresh />;
  return (
    <div className="mx-auto w-full max-w-md space-y-4 fold:max-w-none land:grid land:grid-cols-2 hinge-split land:items-start land:gap-x-6 land:space-y-0">
      <div className="space-y-4">
        <Highlights />
        <Summary />
      </div>
      <div className="space-y-4">
        <HowYouFeel />
        {state === "none" ? <Suggested onStart={() => setAskTime(true)} /> : (<>
          <Assessment />
          <Card title="Today's sessions" icon={CalendarCheck}>
            <div className="grid gap-2.5">
              <UpNext {...UP_NEXT} />
              <SessionList />
            </div>
          </Card>
        </>)}
      </div>
      <StartPlanDialog open={askTime} onOpenChange={setAskTime} planName={PLAN.name} onStart={() => setState("today")} />
    </div>
  );
}

/* ---------- first login ---------- */
function Fresh() {
  const navigate = useNavigate();
  const gets = [
    { Icon: GaugeIcon, t: "Your posture score", d: "Where your head, shoulders and spine need care." },
    { Icon: Dumbbell, t: "A plan made for you", d: "Short daily exercises for your weakest area." },
    { Icon: TrendingUp, t: "Progress you can see", d: "See what improves with every check." },
  ];
  return (
    <div className="mx-auto w-full max-w-md space-y-4 fold:max-w-none land:grid land:grid-cols-2 hinge-split land:items-start land:gap-x-6 land:space-y-0">
      <section className="ps-rise relative overflow-hidden rounded-[24px] border border-primary/25 bg-gradient-to-br from-primary/[0.16] via-[#0d1626] to-secondary/[0.10] p-5 land:row-span-2">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary/25 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_bottom_left,black,transparent_60%)]" />
        <div className="relative">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">Get started</span>
          <h1 className="mt-1.5 text-[24px] font-bold leading-tight tracking-tight">Find your posture starting point</h1>
          <p className="mt-1.5 text-[14px] text-muted-foreground">Work as usual. We'll build your first plan from it.</p>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {["Just your camera", "No equipment"].map((c) => (
              <span key={c} className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1.5 text-[12.5px] font-medium ring-1 ring-inset ring-white/[0.06]"><CircleCheck className="h-3.5 w-3.5 text-success" />{c}</span>
            ))}
          </div>
          <button onClick={() => navigate({ to: "/posture-monitor" })} className={cn(gradBtn, "mt-5 h-12 w-full text-[15px]")}><Video className="h-4 w-4" />Start your first check</button>
        </div>
      </section>

      <Card title="What you'll get" icon={Sparkles}>
        <ul className="grid gap-3.5">
          {gets.map(({ Icon, t, d }, i) => (
            <li key={t} className="ps-rise flex gap-3" style={{ animationDelay: `${120 + i * 80}ms` }}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/[0.12] text-primary ring-1 ring-inset ring-primary/20"><Icon className="h-[18px] w-[18px]" /></span>
              <span className="min-w-0">
                <b className="block text-[14px] font-semibold">{t}</b>
                <span className="text-[13px] leading-relaxed text-muted-foreground">{d}</span>
              </span>
            </li>
          ))}
        </ul>
        <Disclaimer className="mt-4" />
      </Card>

      <Card title="How you feel" icon={HeartPulse}>
        <p className="text-[13.5px] text-muted-foreground">Already in pain? Tell us where, so your plan starts there.</p>
        <LogButton className="mt-3" />
      </Card>
    </div>
  );
}

/* ---------- highlights ---------- */
function Highlights() {
  // each highlight: a coloured mark, the headline sentence up front, the follow-up quieter — same words, easier to skim
  const items = [
    { tone: "success", Icon: TrendingUp, label: "Improvement",
      head: <>Your shoulders &amp; upper back are back to <span className="rounded-md bg-success/15 px-1 py-px font-semibold text-success">Balanced</span>, better than usual.</>,
      rest: <>Keep those habits going.</> },
    { tone: "warning", Icon: TriangleAlert, label: "Needs care",
      head: <>Your head &amp; neck need the most care in your latest check.</>,
      rest: <>You logged head &amp; neck pain at <b className="font-semibold text-destructive">7/10</b>.</> },
  ] as const;
  return (
    <Card title="Posture Highlights" icon={Activity} aside={<span className="text-muted-foreground">Today, 11:00</span>}>
      <ul className="relative grid gap-4">
        {items.map(({ tone, Icon, label, head, rest }, i) => (
          <li key={label} className="ps-rise flex gap-3.5" style={{ animationDelay: `${100 + i * 90}ms` }}>
            <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset",
              tone === "success" ? "bg-success/[0.14] text-success ring-success/25" : "bg-warning/[0.14] text-warning ring-warning/30")}><Icon className="h-5 w-5" /></span>
            <div className="min-w-0 pt-0.5">
              <span className={cn("text-[11px] font-semibold uppercase tracking-[0.14em]", tone === "success" ? "text-success" : "text-warning")}>{label}</span>
              <p className="mt-0.5 text-[15px] font-medium leading-snug text-foreground">{head}</p>
              <p className="mt-1 text-[13px] text-muted-foreground">{rest}</p>
            </div>
          </li>
        ))}
      </ul>
      <Link to="/posture-monitor" search={{ report: "manymoments" }}
        className="group mt-4 flex h-11 items-center justify-between rounded-xl bg-white/[0.04] px-3.5 text-[13.5px] font-semibold text-primary ring-1 ring-inset ring-white/[0.06] transition hover:bg-primary/[0.08] hover:ring-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
        Tap to view detail report<ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
      <Disclaimer quiet className="mt-3" />
    </Card>
  );
}

/* ---------- summary: score, monitoring time, score per check, body map ---------- */
const CHECKS = [62, 64, 66, 65, 70, 66, 72, 75];
function Summary() {
  const b = band(68);
  return (
    <Card title="Posture Summary" icon={GaugeIcon} aside={<span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11.5px] text-muted-foreground">Last 30 days</span>}>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 text-[12px] text-muted-foreground">Average score</div>
          <Gauge score={68} tone={b.tone} unit="" caption="out of 100" width={150} />
        </div>
        <div className="shrink-0 pb-1 text-right">
          <div className="mb-1.5 text-[12px] text-muted-foreground">Monitoring time</div>
          <div className="flex gap-1.5">
            {[["08", "Hrs"], ["40", "min"]].map(([v, l]) => (
              <div key={l} className="grid h-[58px] w-[54px] place-items-center rounded-2xl border border-primary/25 bg-primary/[0.06] py-1.5 text-center">
                <span className="text-[20px] font-semibold leading-none tabular-nums">{v}</span>
                <span className="text-[11px] text-muted-foreground">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <span className="shrink-0 text-[12px] text-muted-foreground">Score per check</span>
        <Spark values={CHECKS} />
      </div>
      <div className="mt-3 border-t border-border pt-3">
        <BodyMap parts={{ head: "Moderate", shoulders: "Balanced", spine: "Balanced" }} />
      </div>
    </Card>
  );
}

function Spark({ values }: { values: number[] }) {
  const w = 160, h = 30, min = Math.min(...values) - 4, max = Math.max(...values) + 2;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - ((v - min) / (max - min)) * h] as const);
  const line = pts.map(([x, y]) => `${x},${y}`).join(" ");
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg viewBox={`0 -4 ${w + 6} ${h + 8}`} className="h-9 min-w-0 flex-1" aria-hidden preserveAspectRatio="none">
      <defs><linearGradient id="hm-spark" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--color-primary)" stopOpacity=".35" /><stop offset="1" stopColor="var(--color-primary)" stopOpacity="0" /></linearGradient></defs>
      <polygon points={`0,${h} ${line} ${w},${h}`} fill="url(#hm-spark)" />
      <polyline points={line} fill="none" stroke="var(--color-primary)" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" className="ps-line" />
      <circle cx={lx} cy={ly} r="3.5" fill="var(--color-primary)" className="ps-pop" />
    </svg>
  );
}

/* ---------- how you feel ---------- */
const LOGS = [
  { part: "Head & Neck", when: "today 08:50", v: 7 },
  { part: "Lower back", when: "yesterday 19:00", v: 2 },
];
function HowYouFeel() {
  const navigate = useNavigate();
  return (
    <Card title="How you feel" icon={HeartPulse}>
      <ul className="grid gap-3">
        {LOGS.map((l) => {
          const hi = l.v >= 6;
          return (
            <li key={l.part} className="flex items-center gap-3">
              <span className="min-w-0 flex-1">
                <b className="block text-[14px] font-semibold">{l.part}</b>
                <span className="text-[12px] text-muted-foreground">{l.when}</span>
              </span>
              <span className="h-1.5 w-24 shrink-0 overflow-hidden rounded-full bg-white/[0.08]"><span className={cn("ps-grow block h-full rounded-full", hi ? "bg-destructive" : "bg-primary")} style={{ width: `${l.v * 10}%` }} /></span>
              <span className={cn("w-10 shrink-0 text-right text-[14px] font-semibold tabular-nums", hi ? "text-destructive" : "text-primary")}>{l.v}/10</span>
            </li>
          );
        })}
      </ul>
      <Link to="/discomfort" className={cn(linkCls, "mt-3 text-[13.5px]")}>See all logs<ChevronRight className="h-4 w-4" /></Link>
      <div className="mt-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3.5">
        <span className="text-[12px] text-muted-foreground">Pain you logged · today 08:50</span>
        <p className="mt-1 text-[13.5px] leading-relaxed text-foreground/90">Run a check to see how your posture affects your head &amp; neck.</p>
        <button onClick={() => navigate({ to: "/posture-monitor" })} className={cn(gradBtn, "mt-3 h-10 px-5 text-[14px]")}>Start check</button>
      </div>
      <LogButton className="mt-2.5" />
    </Card>
  );
}
function LogButton({ className }: { className?: string }) {
  const navigate = useNavigate();
  return <button onClick={() => navigate({ to: "/discomfort" })} className={cn(ghostBtn, "h-11 w-full text-[14px]", className)}><Plus className="h-4 w-4" />Log discomfort</button>;
}

/* ---------- plan suggested, not started ---------- */
function Suggested({ onStart }: { onStart: () => void }) {
  return (
    <Card title="Suggested workout" icon={Sparkles} aside={<PlanTag />}>
      <PlanHead meta={SUGGESTED_META}>
        <Link to="/workout" search={{ exercises: "true" }} className={cn(linkCls, "mt-3 text-[13.5px]")}>Exercise details<ChevronRight className="h-4 w-4" /></Link>
      </PlanHead>
      <p className="mt-3 flex gap-2 text-[13px] leading-relaxed text-muted-foreground">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <span>We recommend this plan for your <b className="font-semibold text-foreground">head &amp; neck</b>, where you need the most care. Finish your first session to unlock your Workout Assessment.</span>
      </p>
      <ReadyBar onStart={onStart} />
    </Card>
  );
}

/* ---------- plan running ---------- */
function Assessment() {
  const navigate = useNavigate();
  return (
    <Card title="Workout Assessment" icon={ListChecks}>
      <p className="-mt-1.5 mb-3 text-[13.5px] text-muted-foreground">{PLAN.name}</p>
      <div className="mb-2 flex items-center justify-between text-[11.5px]">
        <span className="font-semibold uppercase tracking-[0.12em] text-muted-foreground">Workout progress</span>
        <span className="text-muted-foreground">Started Nov 03, 2026</span>
      </div>
      <StatTiles done={172} total={546} pct={32} />
      <div className="mt-4 border-t border-border pt-3.5">
        <div className="mb-2 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Posture improvement · Head &amp; Neck</div>
        <FocusNote>Less pain and better posture overall. Watch your time in bad posture (32 min).</FocusNote>
        <div className="mt-2.5"><ImprovementTiles /></div>
        <button onClick={() => navigate({ to: "/workout", search: { results: "current" } })} className={cn(ghostBtn, "group mt-3 h-11 w-full text-[14px]")}>See workout's result<ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></button>
      </div>
    </Card>
  );
}
