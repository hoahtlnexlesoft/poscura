/* Home (Dashboard), as in the approved revamp:
 *   fresh → first login: get started, what you'll get, how you feel
 *   none  → a plan is suggested but not started (no schedule yet)
 *   today → a plan is running: workout assessment + today's sessions
 * Copy is verbatim from the revamp. */
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Activity, CalendarCheck, ChevronDown, ChevronRight, CircleCheck, Dumbbell, Gauge as GaugeIcon, HeartPulse, ListChecks, Plus, Sparkles,
  TrendingUp, TriangleAlert, Video,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PoseScan } from "@/components/PoseScan";
import { BODY, BodyMap, Card, Gauge, band, StartPlanDialog } from "@/components/PostureSummary";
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
  return (
    <div className="mx-auto w-full max-w-md space-y-4 fold:max-w-none land:grid land:grid-cols-2 hinge-split land:items-start land:gap-x-6 land:space-y-0">
      {/* hero, no frame: the pose scan floats in a soft glow with the two promises pinned to it, then the headline and CTA */}
      <section className="ps-rise relative flex flex-col items-center pb-2 text-center land:sticky land:top-4 land:row-span-2 land:min-h-[calc(100dvh-170px)] land:justify-center">
        <div className="relative flex h-[clamp(180px,30dvh,260px)] w-full max-w-[360px] items-center justify-center land:h-[min(44dvh,340px)]">
          <div aria-hidden className="lg-breathe pointer-events-none absolute left-1/2 top-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.20] blur-[70px] land:h-[340px] land:w-[340px]" />
          <div aria-hidden className="pointer-events-none absolute bottom-2 left-1/2 h-24 w-[70%] -translate-x-1/2 rounded-full bg-secondary/[0.10] blur-[50px]" />
          <PoseScan />
        </div>
        <h1 className="mt-4 max-w-[340px] [text-wrap:balance] bg-gradient-to-b from-white to-white/70 bg-clip-text text-[23px] font-bold leading-[1.2] tracking-tight text-transparent land:max-w-[380px] land:text-[25px]">Ready for better posture?</h1>
        <p className="mt-2 max-w-[320px] [text-wrap:balance] text-[14px] leading-relaxed text-muted-foreground">Start with your first scan to unlock personalized insights and improvement plans.</p>
        <button onClick={() => navigate({ to: "/posture-monitor" })} className={cn(gradBtn, "group relative mt-6 h-[52px] w-full max-w-[360px] overflow-hidden text-[15px]")}>
          <span aria-hidden className="lg-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          <Video className="h-4 w-4" />Start your first check
        </button>
      </section>

      {/* right pane: one calm panel, centred against the hero; the note sits at the foot */}
      <div className="flex flex-col gap-4 land:sticky land:top-4 land:min-h-[calc(100dvh-170px)] land:justify-center">
        <section className="ps-rise relative overflow-hidden rounded-[24px] border border-white/[0.07] bg-gradient-to-b from-white/[0.045] to-white/[0.015] p-5" style={{ animationDelay: "120ms" }}>
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-destructive/[0.10] blur-3xl" />
          <div className="relative flex items-center gap-5">
            <PainFigure />
            <div className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-[13px] font-semibold text-primary"><HeartPulse className="h-4 w-4" />How you feel</span>
              <p className="mt-1.5 text-[15px] leading-snug text-foreground/90 [text-wrap:balance]">Already in pain? Tell us where, so your plan starts there.</p>
            </div>
          </div>
          <LogButton className="relative mt-5" />
        </section>
        <Disclaimer quiet className="px-2 text-center land:mt-2" />
      </div>
    </div>
  );
}

/* ---------- highlights ---------- */
function Highlights() {
  // two glanceable tiles: which area, where it stands, one short note
  const tiles = [
    { tone: "success", Icon: TrendingUp, label: "Improvement", part: "Shoulders & upper back", chip: <><CircleCheck className="h-3.5 w-3.5" />Balanced</>, note: "Better than usual" },
    { tone: "warning", Icon: TriangleAlert, label: "Needs care", part: "Head & neck", chip: <><HeartPulse className="h-3.5 w-3.5" />Pain 7/10</>, note: "Most care needed" },
  ] as const;
  return (
    <Card title="Posture Highlights" icon={Activity} aside={<span className="text-muted-foreground">Today, 11:00</span>}>
      <div className="grid grid-cols-2 gap-2.5">
        {tiles.map(({ tone, Icon, label, part, chip, note }, i) => {
          const ok = tone === "success";
          return (
            <div key={label} className={cn("ps-rise relative overflow-hidden rounded-2xl p-3.5 ring-1 ring-inset", ok ? "bg-gradient-to-br from-success/[0.14] to-success/[0.03] ring-success/25" : "bg-gradient-to-br from-warning/[0.14] to-warning/[0.03] ring-warning/25")} style={{ animationDelay: `${100 + i * 90}ms` }}>
              <Icon aria-hidden className={cn("pointer-events-none absolute -bottom-3 -right-2 h-16 w-16 opacity-[0.08]", ok ? "text-success" : "text-warning")} />
              <span className={cn("flex items-center gap-1.5 text-[12px] font-semibold", ok ? "text-success" : "text-warning")}><Icon className="h-3.5 w-3.5" />{label}</span>
              <b className="mt-2 block text-[15px] font-semibold leading-snug">{part}</b>
              <span className={cn("mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-semibold", ok ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive")}>{chip}</span>
              <span className="mt-1.5 block text-[12px] text-muted-foreground">{note}</span>
            </div>
          );
        })}
      </div>
      <Link to="/posture-monitor" search={{ report: "manymoments" }}
        className="group mt-3 flex h-11 items-center justify-between rounded-xl bg-white/[0.04] px-3.5 text-[13.5px] font-semibold text-primary ring-1 ring-inset ring-white/[0.06] transition hover:bg-primary/[0.08] hover:ring-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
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
  const [logsOpen, setLogsOpen] = useState(false);
  return (
    <Card title="How you feel" icon={HeartPulse}>
      <PainLogsDialog open={logsOpen} onOpenChange={setLogsOpen} />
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
      <button type="button" onClick={() => setLogsOpen(true)} className={cn(linkCls, "mt-3 text-[13.5px]")}>See all logs<ChevronRight className="h-4 w-4" /></button>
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

/* small body silhouette with soft pulsing spots where pain is often logged */
function PainFigure() {
  const spots: [number, number, number][] = [[165, 128, 0], [124, 158, 600], [165, 262, 1200]];
  return (
    <svg viewBox="67 2 200 366" className="h-[120px] w-[66px] shrink-0 overflow-visible" aria-hidden>
      <defs><linearGradient id="pf-body" x1="0" y1="0" x2="0" y2="1"><stop stopColor="rgb(255 255 255 / 0.22)" /><stop offset="1" stopColor="rgb(255 255 255 / 0.06)" /></linearGradient></defs>
      <path d={BODY} fill="url(#pf-body)" stroke="rgb(255 255 255 / 0.12)" />
      {spots.map(([x, y, d]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r="22" fill="var(--color-destructive)" opacity=".35" className="ps-pulse" style={{ animationDelay: `${d}ms` }} />
          <circle cx={x} cy={y} r="8" fill="var(--color-destructive)" />
        </g>
      ))}
    </svg>
  );
}

/* "See all logs": the last 7 days count; older logs fold away (as in the revamp) */
const LOG_GROUPS = [
  { day: "Today", rows: [{ t: "08:50", part: "Head & Neck", v: 7 }] },
  { day: "Yesterday", rows: [{ t: "19:00", part: "Lower back", v: 2 }] },
];
const OLDER = [{ day: "Mon, Nov 23", rows: [{ t: "08:20", part: "Head & Neck", v: 8 }, { t: "", part: "Lower back", v: 2 }] }];
function PainRow({ t, part, v, muted }: { t: string; part: string; v: number; muted?: boolean }) {
  const hi = v >= 6;
  return (
    <li className={cn("flex items-center gap-3 py-2", muted && "opacity-60")}>
      <span className="w-11 shrink-0 text-[12.5px] tabular-nums text-muted-foreground">{t}</span>
      <b className="min-w-0 flex-1 truncate text-[14px] font-semibold">{part}</b>
      <span className="h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-white/[0.08]"><span className={cn("block h-full rounded-full", hi ? "bg-destructive" : "bg-primary")} style={{ width: `${v * 10}%` }} /></span>
      <span className={cn("w-10 shrink-0 text-right text-[14px] font-semibold tabular-nums", hi ? "text-destructive" : "text-primary")}>{v}/10</span>
    </li>
  );
}
function PainLogsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const navigate = useNavigate();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[420px] gap-0 rounded-[28px] border-white/[0.08] bg-[#0e1524] p-0">
        <div className="px-5 pb-2 pt-6 text-center">
          <DialogTitle className="text-[17px] font-semibold">Your pain logs</DialogTitle>
          <DialogDescription className="mt-1 text-[12.5px] text-muted-foreground">The last 7 days count for your care area and plan.</DialogDescription>
        </div>
        <div className="max-h-[50dvh] overflow-y-auto px-5">
          {LOG_GROUPS.map((g) => (
            <section key={g.day} className="pt-3">
              <h3 className="text-[12px] font-semibold text-muted-foreground">{g.day}</h3>
              <ul>{g.rows.map((r) => <PainRow key={r.part + r.t} {...r} />)}</ul>
            </section>
          ))}
          <details className="group my-3 rounded-2xl bg-white/[0.04] ring-1 ring-inset ring-white/[0.06]">
            <summary className="flex h-12 cursor-pointer list-none items-center gap-2 px-3.5 text-[13.5px] [&::-webkit-details-marker]:hidden">
              <b className="font-semibold">Older logs ({OLDER.reduce((n, g) => n + g.rows.length, 0)})</b><span className="text-muted-foreground">· no longer counted</span>
              <ChevronDown className="ml-auto h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-3.5 pb-2">
              {OLDER.map((g) => (
                <section key={g.day}>
                  <h3 className="text-[12px] font-semibold text-muted-foreground">{g.day}</h3>
                  <ul>{g.rows.map((r) => <PainRow key={r.part + r.t} {...r} muted />)}</ul>
                </section>
              ))}
            </div>
          </details>
        </div>
        <div className="border-t border-white/[0.06] p-4">
          <button onClick={() => { onOpenChange(false); navigate({ to: "/discomfort" }); }} className={cn(gradBtn, "h-12 w-full text-[15px]")}><Plus className="h-4 w-4" />Log discomfort</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
