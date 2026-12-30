/* Home (Dashboard), as in the approved revamp:
 *   fresh → first login: get started, what you'll get, how you feel
 *   none  → a plan is suggested but not started (no schedule yet)
 *   today → a plan is running: workout assessment + today's sessions (re-check not due yet)
 *   mid   → halfway through the plan: reminder to run the mid-program check
 *   final → near the end: results so far + reminder to run the end-of-program check
 *   next  → the plan has ended: Get your next plan (run a check) with the last workout under it (revamp ?demo=home-nofinal)
 * Copy is verbatim from the revamp. */
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Activity, CalendarCheck, ChevronDown, ChevronRight, CircleCheck, Dumbbell, Gauge as GaugeIcon, HeartPulse, ListChecks, Plus, Sparkles,
  RefreshCw, TrendingUp, TriangleAlert, Video, Target,
} from "lucide-react";
import { cn } from "@/lib/utils";
import postureGood from "@/assets/posture-good.jpg";
import postureHead from "@/assets/posture-head.jpg";
import { LivePostureView } from "@/components/LivePostureView";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { BODY, BodyMap, Card, Gauge, PART_PATH, band, StartPlanDialog } from "@/components/PostureSummary";
import { NextPlan } from "@/components/WorkoutRevamp";
import {
  Disclaimer, PLAN, Ring, PlanHead, SUGGESTED_META, ReadyBar, RecheckCard, SessionList, UP_NEXT, UpNext, gradBtn, ghostBtn, linkCls,
} from "@/components/PlanBits";

export type HomeState = "fresh" | "none" | "today" | "mid" | "final" | "next";

export function HomeRevamp({ state: initial = "today", hl }: { state?: HomeState; hl?: "b" | "c" }) {
  const [state, setState] = useState<HomeState>(initial);
  const [askTime, setAskTime] = useState(false);
  if (state === "fresh") return <Fresh />;
  const planRunning = state === "today" || state === "mid" || state === "final";
  return (
    <div className="mx-auto w-full max-w-md space-y-4 fold:max-w-none land:grid land:grid-cols-2 hinge-split land:items-stretch land:gap-x-6 land:space-y-0">
      <div className="space-y-4">
        {hl === "b" ? <HighlightsB /> : hl === "c" ? <HighlightsC /> : <Highlights />}
        {/* the next step comes right under the highlights: the suggested workout (no plan yet), get your next plan
            (plan ended) or today's sessions (plan running). On two columns: no plan / plan ended, the summary moves right
            so both columns stay even; plan running, Today's sessions leads the right column and the summary stays left (Ruby) */}
        {state === "none" ? <Suggested onStart={() => setAskTime(true)} /> : state === "next" ? <NextPlan art={false} compact /> : planRunning ? (
          <div className="land:hidden"><TodaySessions /></div>
        ) : null}
        <div className={cn(!planRunning && "land:hidden")}><Summary /></div>
      </div>
      <div className="space-y-4">
        {planRunning ? <div className="hidden land:block"><TodaySessions /></div> : <div className="hidden land:block"><Summary /></div>}
        <HowYouFeel />
        {planRunning && <Assessment stage={state === "mid" || state === "final" ? state : "today"} />}
      </div>
      <StartPlanDialog open={askTime} onOpenChange={setAskTime} planName={PLAN.name} onStart={() => setState("today")} />
    </div>
  );
}

function TodaySessions() {
  return (
    <Card title="Today's sessions" icon={CalendarCheck}>
      <div className="grid gap-2.5">
        <UpNext {...UP_NEXT} />
        <SessionList />
      </div>
    </Card>
  );
}

/* ---------- first login ---------- */
function Fresh() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto w-full max-w-md space-y-4 fold:max-w-none land:grid land:grid-cols-2 hinge-split land:items-stretch land:gap-x-6 land:space-y-0">
      {/* phones: welcome card led by the live camera picture (no phone frame), fading into the headline and Start monitoring, then How you feel.
          open foldables / desktop: words and actions on the left pane, the hero visual fills the right pane */}
      <div className="space-y-4 land:flex land:flex-col land:justify-center land:space-y-4">
        <section className="ps-rise relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-gradient-to-br from-primary/[0.16] via-[#0b1322] to-secondary/[0.10] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] land:p-6">
          <div aria-hidden className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-secondary/[0.10] blur-3xl" />
          {/* phones only: what Start monitoring opens, as the card's header, melting into the words below */}
          <div aria-hidden inert className="relative -mx-5 -mt-5 mb-1 aspect-[5/4] overflow-hidden land:hidden">
            <LivePostureView media timeLeft="" onEnd={() => {}} />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-b from-transparent via-[#0b1322]/70 to-[#0b1322]" />
            <span className="absolute left-3 bottom-[34%] flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.12em] text-white/85 backdrop-blur-md">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-destructive" />LIVE
            </span>
          </div>
          <div className="relative">
            <h1 className="text-[24px] font-bold leading-tight tracking-tight land:text-[28px]">Your AI Personalized <span className="block w-fit bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg, var(--primary), var(--secondary))" }}>Posture Coach</span></h1>
            <p className="mt-1.5 max-w-[420px] text-[14px] leading-relaxed text-muted-foreground">Detect poor posture. Get personalized workouts. Build healthier habits every day.</p>
          </div>
          <button onClick={() => navigate({ to: "/posture-monitor" })} className={cn(gradBtn, "relative mt-5 h-12 w-full text-[15px]")}><Video className="h-4 w-4" />Start monitoring</button>
        </section>
        <Card title="How you feel" icon={HeartPulse}>
          <p className="text-[13.5px] text-muted-foreground">Already in pain? Tell us where, so your plan starts there.</p>
          <LogButton className="mt-3" />
        </Card>
        <Disclaimer quiet className="text-center" />
      </div>

      {/* wide: the live monitoring view itself fills the right pane — no phone frame — as tall as the left column */}
      <div className="hidden land:order-first land:flex land:min-h-[420px]">
        <LivePane />
      </div>
    </div>
  );
}

/* the Posture Monitor screen as a picture: camera + status bar, sized to the pane (decorative) */
function LivePane() {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) setBox({ w: Math.round(width), h: Math.round(height) }); // the see-through status bar floats over the photo
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} aria-hidden inert
      className="ps-rise relative w-full flex-1 overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#070b14] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8),0_0_50px_-18px_rgba(80,110,255,0.45)] [&_[data-screen]]:bg-transparent">
      {/* absolutely placed, so the view never pushes the pane taller than the left column */}
      <div className="absolute inset-0">{box && <LivePostureView timeLeft="19:15" onEnd={() => {}} frame={box} glassBar />}</div>
      <span className="absolute bottom-[90px] left-4 z-10 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.12em] text-white/85 backdrop-blur-md">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-destructive" />LIVE
      </span>
    </div>
  );
}

/* ---------- highlights ---------- */
function Highlights() {
  // full rule-based text on each highlight (as written by the rules), key values tinted
  const tiles = [
    { tone: "success", Icon: TrendingUp, label: "Improvement",
      text: <>Your shoulders &amp; upper back are back to <span className="font-semibold text-success">Balanced</span>, better than usual. Keep those habits going.</> },
    { tone: "warning", Icon: TriangleAlert, label: "Needs care",
      text: <>Your head &amp; neck need the most care in your latest check. You logged head &amp; neck pain at <span className="font-semibold text-destructive">7/10</span>.</> },
  ] as const;
  return (
    <Card title="Posture Highlights" icon={Activity}>
      <div className="grid gap-2.5">
        {tiles.map(({ tone, Icon, label, text }, i) => {
          const ok = tone === "success";
          return (
            <div key={label} className={cn("ps-rise relative overflow-hidden rounded-2xl p-3.5 ring-1 ring-inset", ok ? "bg-gradient-to-br from-success/[0.14] to-success/[0.03] ring-success/25" : "bg-gradient-to-br from-warning/[0.14] to-warning/[0.03] ring-warning/25")} style={{ animationDelay: `${100 + i * 90}ms` }}>
              <Icon aria-hidden className={cn("pointer-events-none absolute -bottom-3 -right-2 h-16 w-16 opacity-[0.08]", ok ? "text-success" : "text-warning")} />
              <span className={cn("flex items-center gap-1.5 text-[12px] font-semibold", ok ? "text-success" : "text-warning")}><Icon className="h-3.5 w-3.5" />{label}</span>
              <p className="relative mt-1.5 text-[13.5px] leading-relaxed text-foreground/90">{text}</p>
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

/* ---------- Posture Highlights, option B: same words, easier to scan ----------
   each highlight leads with a small body showing the area it is about, the first sentence reads as the headline and
   the rest sits under it in a quieter tone; the pain logged on "Needs care" is also shown as a 10-step meter */
const HL_VIEW = "72 4 190 172";
function HlBody({ part, tone }: { part: "shoulders" | "head"; tone: "success" | "warning" }) {
  const c = tone === "success" ? "var(--color-success)" : "var(--color-warning)";
  return (
    <span aria-hidden className="relative grid h-[68px] w-[60px] shrink-0 place-items-end overflow-hidden rounded-[18px] ring-1 ring-inset ring-white/[0.08]"
      style={{ background: `radial-gradient(80% 70% at 50% 40%, color-mix(in oklab, ${c} 26%, transparent), transparent 75%), rgb(255 255 255 / 0.03)` }}>
      <svg viewBox={HL_VIEW} className="h-[60px] w-[60px] overflow-visible">
        <path d={BODY} fill="rgb(255 255 255 / 0.10)" stroke="rgb(255 255 255 / 0.18)" strokeWidth={2} />
        {(["shoulders", "head"] as const).map((p) => p !== part && <path key={p} d={PART_PATH[p]} fill="rgb(255 255 255 / 0.10)" />)}
        <path d={PART_PATH[part]} fill={c} className="hl-glow" style={{ filter: `drop-shadow(0 0 6px ${c})` }} />
      </svg>
    </span>
  );
}
function HighlightsB() {
  const tiles = [
    { tone: "success", part: "shoulders", Icon: TrendingUp, label: "Improvement",
      lead: <>Your shoulders &amp; upper back are back to <span className="text-success">Balanced</span>,</>,
      rest: <>better than usual. Keep those habits going.</> },
    { tone: "warning", part: "head", Icon: TriangleAlert, label: "Needs care",
      lead: <>Your head &amp; neck need the most care in your latest check.</>,
      rest: <>You logged head &amp; neck pain at <span className="font-semibold text-destructive">7/10</span>.</>, pain: 7 },
  ] as const;
  return (
    <Card title="Posture Highlights" icon={Activity}>
      <div className="grid gap-2.5 fold:grid-cols-2 land:grid-cols-1">
        {tiles.map((t, i) => {
          const ok = t.tone === "success";
          return (
            <div key={t.label} className={cn("ps-rise relative flex gap-3.5 overflow-hidden rounded-2xl p-3.5 ring-1 ring-inset",
              ok ? "bg-gradient-to-br from-success/[0.10] via-white/[0.02] to-transparent ring-success/20" : "bg-gradient-to-br from-warning/[0.10] via-white/[0.02] to-transparent ring-warning/20")}
              style={{ animationDelay: `${100 + i * 90}ms` }}>
              <span aria-hidden className={cn("absolute inset-y-3 left-0 w-[3px] rounded-r-full", ok ? "bg-success" : "bg-warning")} />
              <HlBody part={t.part} tone={t.tone} />
              <div className="min-w-0 flex-1">
                <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold", ok ? "bg-success/15 text-success" : "bg-warning/15 text-warning")}>
                  <t.Icon className="h-3 w-3" />{t.label}
                </span>
                <p className="mt-1.5 text-[14.5px] font-semibold leading-snug text-foreground">{t.lead}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{t.rest}</p>
                {"pain" in t && (
                  <div aria-hidden className="mt-2.5 flex gap-[3px]">
                    {Array.from({ length: 10 }, (_, k) => (
                      <i key={k} className={cn("h-1.5 flex-1 rounded-full", k < t.pain ? "bg-destructive" : "bg-white/[0.08]")}
                        style={k < t.pain ? { opacity: 0.45 + (k / t.pain) * 0.55 } : undefined} />
                    ))}
                  </div>
                )}
              </div>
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

/* ---------- Posture Highlights, option C: same words, each told by a photo ----------
   Improvement: her side view sitting tall, the line from neck down the upper back drawn straight in green.
   Needs care: her side view with the head pushed forward, the ear-to-neck line leaning off the dashed upright in amber.
   Words as in option A, with the first sentence as the headline; the logged pain also shows as a 10-step meter */
type Px = [number, number];
const HL_PHOTO = {
  shoulders: { src: postureGood, view: "390 400 380 470", pts: [[600, 600], [612, 664], [646, 772]] as Px[], up: null as Px | null },
  head: { src: postureHead, view: "300 440 380 470", pts: [[448, 596], [510, 636]] as Px[], up: [510, 520] as Px },
};
function HlPhoto({ part, tone }: { part: "shoulders" | "head"; tone: "success" | "warning" }) {
  const p = HL_PHOTO[part], c = tone === "success" ? "#34d399" : "#fbbf24";
  const d = "M" + p.pts.map(([x, y]) => `${x} ${y}`).join(" L");
  return (
    <div aria-hidden className="relative w-[104px] shrink-0 self-stretch overflow-hidden sm:w-[124px]">
      {/* the photo melts into the card on its right edge */}
      <svg viewBox={p.view} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full [mask-image:linear-gradient(to_right,black_72%,transparent)]">
        <image href={p.src} x="0" y="0" width="941" height="1672" />
        {p.up && <line x1={p.up[0]} y1={p.up[1]} x2={p.pts[1][0]} y2={p.pts[1][1]} stroke="white" strokeOpacity=".7" strokeWidth="4" strokeDasharray="10 9" strokeLinecap="round" />}
        <path d={d} fill="none" stroke={c} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${c})` }} />
        {p.pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="11" fill="#0b1222" stroke={c} strokeWidth="6" />)}
      </svg>
      <span className={cn("absolute bottom-2 left-2 grid h-6 w-6 place-items-center rounded-full ring-2 ring-[#0e1422]", tone === "success" ? "bg-success text-[#052e1c]" : "bg-warning text-[#3a2600]")}>
        {tone === "success" ? <CircleCheck className="h-4 w-4" strokeWidth={2.6} /> : <TriangleAlert className="h-3.5 w-3.5" strokeWidth={2.6} />}
      </span>
    </div>
  );
}
function HighlightsC() {
  const tiles = [
    { tone: "success", part: "shoulders", Icon: TrendingUp, label: "Improvement",
      lead: <>Your shoulders &amp; upper back are back to <span className="text-success">Balanced</span>,</>,
      rest: <>better than usual. Keep those habits going.</> },
    { tone: "warning", part: "head", Icon: TriangleAlert, label: "Needs care",
      lead: <>Your head &amp; neck need the most care in your latest check.</>,
      rest: <>You logged head &amp; neck pain at <span className="font-semibold text-destructive">7/10</span>.</>, pain: 7 },
  ] as const;
  return (
    <Card title="Posture Highlights" icon={Activity}>
      <div className="grid gap-3">
        {tiles.map((t, i) => {
          const ok = t.tone === "success";
          return (
            <div key={t.label} className={cn("ps-rise relative flex overflow-hidden rounded-2xl bg-[#0e1422] ring-1 ring-inset", ok ? "ring-success/25" : "ring-warning/25")}
              style={{ animationDelay: `${100 + i * 90}ms` }}>
              <span aria-hidden className={cn("pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full blur-3xl", ok ? "bg-success/[0.12]" : "bg-warning/[0.12]")} />
              <HlPhoto part={t.part} tone={t.tone} />
              <div className="relative min-w-0 flex-1 py-3.5 pl-2 pr-3.5">
                <span className={cn("inline-flex items-center gap-1 text-[11.5px] font-semibold uppercase tracking-[0.06em]", ok ? "text-success" : "text-warning")}>
                  <t.Icon className="h-3.5 w-3.5" />{t.label}
                </span>
                <p className="mt-1 text-[14.5px] font-semibold leading-snug text-foreground">{t.lead}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{t.rest}</p>
                {"pain" in t && (
                  <div aria-hidden className="mt-2.5 flex gap-[3px]">
                    {Array.from({ length: 10 }, (_, k) => (
                      <i key={k} className={cn("h-1.5 flex-1 rounded-full", k < t.pain ? "bg-destructive" : "bg-white/[0.08]")}
                        style={k < t.pain ? { opacity: 0.45 + (k / t.pain) * 0.55 } : undefined} />
                    ))}
                  </div>
                )}
              </div>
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
              <span className="h-1 w-24 shrink-0 overflow-hidden rounded-full bg-white/[0.08]"><span className={cn("ps-grow block h-full rounded-full", hi ? "bg-destructive" : "bg-primary")} style={{ width: `${l.v * 10}%` }} /></span>
              <span className={cn("w-10 shrink-0 text-right text-[14px] font-semibold tabular-nums", hi ? "text-destructive" : "text-primary")}>{l.v}/10</span>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={() => setLogsOpen(true)} className={cn(linkCls, "mt-3 text-[13.5px]")}>See all logs<ChevronRight className="h-4 w-4" /></button>
      <div className="mt-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3.5">
        <span className="text-[12px] text-muted-foreground">Pain you logged · today 08:50</span>
        <p className="mt-1 text-[13.5px] leading-relaxed text-foreground/90">Run a check to see how your posture affects your head &amp; neck.</p>
        <button onClick={() => navigate({ to: "/posture-monitor" })} className={cn(gradBtn, "mt-3 h-10 px-5 text-[14px]")}>Start monitoring</button>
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
    <Card title="Suggested workout" icon={Sparkles}>
      <PlanHead meta={SUGGESTED_META}>
        <Link to="/workout" search={{ exercises: "preview" }} className={cn(linkCls, "mt-3 text-[13.5px]")}>Exercise details<ChevronRight className="h-4 w-4" /></Link>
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
const STAGE = {
  today: { done: 172, pct: 32 },
  mid: { done: 254, pct: 47 },
  final: { done: 488, pct: 89 },
} as const;
const FINAL_TILES = [
  { k: "Pain", v: "7", u: " / 10", t: "Better" },
  { k: "Bad posture", v: "2 min", u: "", t: "Better" },
  { k: "Posture score", v: "65", u: " / 100", t: "Better" },
] as const;

function Assessment({ stage }: { stage: "today" | "mid" | "final" }) {
  const navigate = useNavigate();
  const g = STAGE[stage];
  return (
    <Card title="Workout Assessment" icon={ListChecks}>
      <p className="-mt-1.5 mb-3 text-[13.5px] text-muted-foreground">{PLAN.name}</p>
      <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[11.5px]">
        <span className="whitespace-nowrap font-semibold uppercase tracking-[0.12em] text-muted-foreground">Workout progress</span>
        <span className="whitespace-nowrap text-muted-foreground/80">Started Nov 03, 2026</span>
      </div>
      <ProgressRow done={g.done} total={546} pct={g.pct} />
      <div className="mt-4 border-t border-white/[0.06] pt-4">
        <div className="mb-2.5 flex items-start justify-between gap-2">
          <span className="text-[11.5px] font-semibold uppercase leading-snug tracking-[0.12em] text-muted-foreground">Posture improvement · Head &amp; Neck</span>
          {stage === "final" && <button onClick={() => navigate({ to: "/workout", search: { results: "current" } })} className={cn(linkCls, "shrink-0 text-[13px]")}>See result<ChevronRight className="h-3.5 w-3.5" /></button>}
        </div>
        {stage === "today" && <Takeaway>Good progress: 172 sessions done. Keep going, and your mid re-check in week 3 shows the first change.</Takeaway>}
        {stage === "mid" && <Takeaway>Your workouts are already working on your head &amp; neck.</Takeaway>}
        {stage === "final" && (<>
          <Takeaway>Less time in bad posture and less pain than at the start.</Takeaway>
          <ImprovementStrip />
        </>)}
        {stage !== "today" && <RecheckDue text={stage === "mid" ? "Halfway! See what's changed." : "Almost done! See how far you've come."} />}
      </div>
    </Card>
  );
}

/* progress: two figures on one row, split by a hairline (no boxes inside the card) */
function ProgressRow({ done, total, pct, accuracy = 82 }: { done: number; total: number; pct: number; accuracy?: number }) {
  const cell = (ring: React.ReactNode, Icon: typeof Dumbbell, label: string, v: number, of: number) => (
    <div className="flex min-w-0 flex-col items-start gap-2 @[360px]:flex-row @[360px]:items-center @[360px]:gap-3">
      {ring}
      <div className="min-w-0">
        <div className="flex items-center gap-1 whitespace-nowrap text-[11.5px] text-muted-foreground"><Icon className="h-3 w-3 shrink-0" />{label}</div>
        <div className="mt-0.5 whitespace-nowrap text-[20px] font-semibold leading-tight tabular-nums">{v}<span className="text-[12px] font-normal text-muted-foreground"> / {of}</span></div>
      </div>
    </div>
  );
  return (
    <div className="@container"><div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl bg-white/[0.025] px-4 py-3.5 ring-1 ring-inset ring-white/[0.05] @[360px]:gap-4">
      {cell(<Ring pct={pct} label={`${pct}%`} size={44} />, Dumbbell, "Sessions", done, total)}
      <span aria-hidden className="h-full min-h-9 w-px bg-white/[0.08]" />
      {cell(<Ring pct={accuracy} label={String(accuracy)} tone="success" size={44} />, Target, "Avg accuracy", accuracy, 100)}
    </div></div>
  );
}

/* one-line takeaway, no box */
function Takeaway({ children }: { children: React.ReactNode }) {
  return <p className="flex gap-2 text-[13.5px] leading-relaxed text-foreground/90"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-success" /><span>{children}</span></p>;
}

/* end-of-plan figures: one panel, three columns split by hairlines, a small green arrow instead of a "Better" chip each */
function ImprovementStrip() {
  return (
    <div className="mt-3 grid grid-cols-3 divide-x divide-white/[0.06] rounded-2xl bg-success/[0.05] py-3 ring-1 ring-inset ring-success/15">
      {FINAL_TILES.map((t) => (
        <div key={t.k} className="flex min-w-0 flex-col justify-between px-2.5">
          <div className="flex items-start justify-between gap-1 text-[11.5px] leading-tight text-muted-foreground">
            <span>{t.k}</span>
            <TrendingUp className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden /><span className="sr-only">{t.t}</span>
          </div>
          <div className="mt-1.5 whitespace-nowrap leading-none">
            <span className="text-[17px] font-semibold tabular-nums">{t.v}</span>
            {t.u && <span className="text-[11px] text-muted-foreground tabular-nums">{t.u.replace(" / ", "/")}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

/* re-check reminder: mid-program and end-of-program */
function RecheckDue({ text }: { text: string }) {
  return <RecheckCard className="ps-rise mt-4" title={text} />;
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
      <span className="h-1 w-16 shrink-0 overflow-hidden rounded-full bg-white/[0.08]"><span className={cn("block h-full rounded-full", hi ? "bg-destructive" : "bg-primary")} style={{ width: `${v * 10}%` }} /></span>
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
