/* Workout page, as in the approved revamp:
 *   fresh → no check, no plan yet
 *   none  → check done, plan suggested, no schedule
 *   today → plan running, sessions today
 *   rest  → plan running, rest day (halfway re-check due)
 *   mid   → halfway: mid re-check
 *   final → last week: final re-check
 * Copy is verbatim from the revamp. */
import workoutHero from "@/assets/workout-hero.webp";
import workoutEquipment from "@/assets/workout-equipment.webp";
import crossBodyStretch from "@/assets/workout-cross-body-stretch.webp";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity, ArrowRight, CalendarCheck, ChevronRight, CircleCheck, PersonStanding, Play, RotateCw, Target, Clock, Dumbbell, History, ListChecks, Leaf, MoreHorizontal, RefreshCw, Share2, Video, X, CalendarClock, Sparkles, Lightbulb, CalendarDays,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NoHistory } from "@/components/NoHistory";
import { Card, StartPlanDialog } from "@/components/PostureSummary";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  Bar, FocusNote, HISTORY, HistoryList, PLAN, PlanHead, ReadyBar, RecheckCard, RecheckRow, SessionList, StatTiles, UP_NEXT, UpNext, WHY, WeekGrid, WhyPlan, gradBtn, ghostBtn, linkCls,
} from "@/components/PlanBits";

export type WorkoutState = "fresh" | "none" | "today" | "rest" | "mid" | "final";

type Running = {
  sub: string; week: number; done: number; pct: number;
  /** results so far: only once a re-check has been done (none while the plan runs toward the mid check) */ focus?: string;
  recheck?: { title: string; text?: string; cta: string }; next?: string; rest?: boolean;
};
const RUN: Record<Exclude<WorkoutState, "fresh" | "none">, Running> = {
  today: { sub: "Week 2 of 6 · about 28 days to go", week: 2, done: 172, pct: 32, next: "Next re-check: mid, week 3" },
  rest: { sub: "Week 3 of 6 · about 21 days to go", week: 3, done: 237, pct: 43, rest: true,
    recheck: { title: "Halfway! See what's changed.", cta: "Start monitoring" } },
  mid: { sub: "Week 3 of 6 · about 21 days to go", week: 3, done: 254, pct: 47,
    recheck: { title: "Halfway! See what's changed.", cta: "Start monitoring" } },
  final: { sub: "Week 6 of 6 · final week", week: 6, done: 488, pct: 89, focus: "Less time in bad posture and less pain than at the start.",
    recheck: { title: "Almost done! See how far you've come.", cta: "Start monitoring" } },
};

export function WorkoutRevamp({ state: initial = "today", noHistory: noHistoryProp = false, hasHistory = false }: { state?: WorkoutState; noHistory?: boolean; hasHistory?: boolean }) {
  const [state, setState] = useState<WorkoutState>(initial);
  // the Workout History list shows in every state, the suggested plan (state "none") included; ?history=none empties it
  // (a suggested plan then has no history card; on wide landscape a picture of the plan fills the right pane). ?history=some on "none" opens on "Get your next plan" instead of a suggested plan.
  // Taken from the opening state, so cancelling a plan here doesn't wipe the list.
  const noHistory = noHistoryProp;
  const [askTime, setAskTime] = useState(false);
  const title = <h1 className="text-[24px] font-bold tracking-tight land:col-span-2">Workout</h1>;
  const wrap = "mx-auto w-full max-w-md space-y-4 fold:max-w-none land:grid land:grid-cols-2 hinge-split land:items-start land:gap-x-6 land:gap-y-4 land:space-y-0";

  if (state === "fresh") return <div className={wrap}>{title}<Fresh /></div>;

  return (
    <div className={wrap}>
      {title}
      {/* left pane: the plan card, the same single column as every other Workout state */}
      <div className="space-y-4">
        {state === "none" ? (initial === "none" && hasHistory ? <NextPlan /> : <Suggested onStart={() => setAskTime(true)} />) : <Current r={RUN[state]} onReschedule={() => setAskTime(true)} onCancel={() => setState("none")} />}
      </div>
      {state === "none" && noHistory ? (
        /* suggested plan, no history: there is no Workout History card (as in the real app). On wide landscape the
           right pane shows a picture of the plan instead of staying bare: what hurts easing, the 4 exercises, 4 weeks */
        <div className="hidden land:block land:sticky land:top-[76px] land:self-start">
          <PlanArt />
        </div>
      ) : (
        <div className="space-y-4">
          {state !== "none" && <Sessions r={RUN[state]} onChange={() => setAskTime(true)} />}
          <Card title="Workout History" icon={History} aside={noHistory ? undefined : <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11.5px] font-semibold tabular-nums text-muted-foreground">{HISTORY.length}</span>}>
            {noHistory ? <NoHistory /> : <HistoryList />}
          </Card>
        </div>
      )}
      <StartPlanDialog open={askTime} onOpenChange={setAskTime} planName={PLAN.name} onStart={() => state === "none" && setState("today")} />
    </div>
  );
}

/* ---------- no current plan, with history: a fresh check for the next plan, and the last plan ---------- */
/* also on Dashboard 03f, as in the revamp (?demo=home-nofinal), without the picture */
/* art: the full picture (Workout); "strip": a short horizontal version of the same story for the Dashboard card */
export function NextPlan({ art = true }: { art?: boolean | "strip" } = {}) {
  const navigate = useNavigate();
  return (
    <section className="ps-rise glass-card relative overflow-hidden p-5">
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-primary/[0.16] blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-secondary/[0.08] blur-3xl" />
      <div className="relative">
        {art === "strip" && <div className="relative -mx-1 -mt-1 mb-4"><NextStrip /></div>}
        {art === true && (
          <div className="relative -mx-2 -mt-2 mb-3">
            <Backdrop />
            <Nets />
            <NextArt />
          </div>
        )}
        <h2 className="text-[19px] font-semibold leading-tight tracking-tight">Get your next plan</h2>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">Your posture may have changed. Run a quick check for a plan that fits you now.</p>
        <button onClick={() => navigate({ to: "/posture-monitor" })} className={cn(gradBtn, "mt-4 h-12 w-full text-[15px]")}><Video className="h-4 w-4" />Start monitoring</button>
        <div className="mt-5 border-t border-white/[0.07] pt-4">
          <div className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Last Workout</div>
          <div className="mt-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <div className="flex items-center gap-3.5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] bg-gradient-to-br from-primary to-secondary text-white shadow-[0_10px_22px_-12px] shadow-primary"><Dumbbell className="h-5 w-5" /></span>
              <div className="min-w-0">
                <b className="block truncate text-[16px] font-semibold">Neck Relief</b>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-muted-foreground tabular-nums">Ended 2 days ago · 317 sessions (87%)</span>
              </div>
            </div>
            <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px]">
              <span className="text-foreground/90">Head &amp; Neck</span>
              <span className="rounded-full bg-success/15 px-2.5 py-0.5 text-[12px] font-semibold text-success">Better</span>
              <span className="text-muted-foreground">at the mid re-check</span>
            </div>
            <button onClick={() => navigate({ to: "/workout", search: { results: "current" } })} className={cn(linkCls, "mt-3 text-[13.5px]")}>See workout's result<ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* the banner tells the step: the last plan done (its completion ring), a fresh posture check (her workout photo being scanned,
   her photo alone, no dots or lines on it), and the next plan still to be made (a ghost card) — joined by a moving dashed path */
const NW = 440, NH = 236;
const nu = (n: number) => `${(n * 100) / NW}cqw`;
const nat = (x: number, y: number, w: number, h: number) => ({ left: `${(x * 100) / NW}%`, top: `${(y * 100) / NH}%`, width: `${(w * 100) / NW}%`, height: `${(h * 100) / NH}%` });
function NextArt() {
  const ring = 2 * Math.PI * 26;
  return (
    <div aria-hidden className="relative mx-auto aspect-[440/236] w-full max-w-[360px] select-none [container-type:inline-size]">
      {/* the path: last plan → check → next plan */}
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${NW} ${NH}`} fill="none">
        <defs><linearGradient id="np-path" x1="0" x2="1"><stop offset="0" stopColor="#34d399" /><stop offset=".5" stopColor="#38bdf8" /><stop offset="1" stopColor="#a78bfa" /></linearGradient></defs>
        <path d="M70 196 C 120 236, 170 232, 214 214 S 330 196, 372 200" stroke="url(#np-path)" strokeOpacity=".55" strokeWidth="1.6" strokeDasharray="5 7" strokeLinecap="round" className="np-dash" />
      </svg>
      {/* last plan: done ring */}
      <div className="absolute grid place-items-center border border-white/[0.12] bg-[#0f1726]/75 backdrop-blur-md shadow-[0_18px_34px_-20px_rgba(0,0,0,0.95)]" style={{ ...nat(14, 92, 112, 104), borderRadius: nu(20), transform: "perspective(900px) rotateY(10deg) rotate(-4deg)" }}>
        <div className="relative" style={{ width: nu(64), height: nu(64) }}>
          <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full -rotate-90">
            <circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,0.08)" strokeWidth="5" fill="none" />
            <circle cx="32" cy="32" r="26" stroke="#34d399" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray={`${ring * 0.87} ${ring}`} />
          </svg>
          <span className="absolute inset-[18%] grid place-items-center rounded-full bg-gradient-to-br from-primary to-secondary text-white"><Dumbbell style={{ width: nu(18), height: nu(18) }} /></span>
          <span className="absolute grid place-items-center rounded-full bg-[#34d399] text-[#06261a] ring-2 ring-[#0f1726]" style={{ right: nu(-2), bottom: nu(-2), width: nu(20), height: nu(20) }}><CircleCheck style={{ width: nu(14), height: nu(14) }} strokeWidth={2.6} /></span>
        </div>
      </div>
      {/* the check: her photo, scanned */}
      <div className="absolute overflow-hidden border border-white/[0.14] shadow-[0_26px_50px_-24px_rgba(0,0,0,0.95),0_0_40px_-18px_rgba(56,189,248,0.6)]" style={{ ...nat(140, 6, 168, 186), borderRadius: nu(22), transform: "perspective(900px) rotate(-1.5deg)" }}>
        <svg viewBox="270 0 608 673" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <image href={workoutHero} x="0" y="0" width="1200" height="673" />
          <rect x="270" y="0" width="608" height="673" fill="url(#np-shade)" />
          <defs><linearGradient id="np-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#06101d" stopOpacity="0" /><stop offset="1" stopColor="#06101d" stopOpacity=".55" /></linearGradient></defs>
        </svg>
        <span className="absolute left-1/2 flex -translate-x-1/2 items-center rounded-full bg-black/45 backdrop-blur-md" style={{ bottom: nu(10), gap: nu(4), padding: `${nu(4)} ${nu(7)}` }}>
          <i className="np-pulse rounded-full bg-[#ef4444]" style={{ width: nu(6), height: nu(6) }} /><Video className="text-white/90" style={{ width: nu(12), height: nu(12) }} />
        </span>
      </div>
      {/* next plan: still to be made */}
      <div className="absolute overflow-hidden border border-dashed border-white/[0.2] bg-[#0f1726]/60 backdrop-blur-md shadow-[0_18px_34px_-20px_rgba(0,0,0,0.95)]" style={{ ...nat(316, 74, 112, 122), borderRadius: nu(20), transform: "perspective(900px) rotateY(-10deg) rotate(4deg)", padding: nu(12) }}>
        <span className="grid place-items-center rounded-[28%] bg-gradient-to-br from-[#a78bfa]/90 to-primary/90 text-white shadow-[0_8px_18px_-8px_rgba(167,139,250,0.8)]" style={{ width: nu(34), height: nu(34) }}><Sparkles style={{ width: nu(17), height: nu(17) }} /></span>
        {[86, 64, 74].map((w, i) => (
          <i key={i} className="block rounded-full bg-white/[0.10]" style={{ width: `${w}%`, height: nu(i ? 6 : 8), marginTop: nu(i ? 7 : 12) }} />
        ))}
        <span className="np-ghost absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />
      </div>
    </div>
  );
}

/* the same three steps as NextArt, laid out in one short row for the Dashboard card:
   last plan done (ring + check) → a fresh check (her photo, scanned) → the next plan still to come (ghost card) */
const SW = 440, SH = 132;
const su = (n: number) => `${(n * 100) / SW}cqw`;
const sat = (x: number, y: number, w: number, h: number) => ({ left: `${(x * 100) / SW}%`, top: `${(y * 100) / SH}%`, width: `${(w * 100) / SW}%`, height: `${(h * 100) / SH}%` });
function NextStrip() {
  const ring = 2 * Math.PI * 26;
  return (
    <div aria-hidden className="relative w-full select-none [container-type:inline-size]" style={{ aspectRatio: `${SW} / ${SH}` }}>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[140%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.16] blur-3xl" />
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${SW} ${SH}`} fill="none">
        <defs><linearGradient id="ns-path" x1="0" x2="1"><stop offset="0" stopColor="#34d399" /><stop offset=".5" stopColor="#38bdf8" /><stop offset="1" stopColor="#a78bfa" /></linearGradient></defs>
        <path d="M70 92 C 104 128, 140 126, 170 104 M270 104 C 300 126, 336 128, 370 92" stroke="url(#ns-path)" strokeOpacity=".6" strokeWidth="1.6" strokeDasharray="5 7" strokeLinecap="round" className="np-dash" />
      </svg>
      {/* last plan: done */}
      <div className="absolute grid place-items-center border border-white/[0.12] bg-[#0f1726]/80 backdrop-blur-md shadow-[0_16px_30px_-18px_rgba(0,0,0,0.95)]" style={{ ...sat(18, 26, 96, 84), borderRadius: su(20), transform: "rotate(-5deg)" }}>
        <div className="relative" style={{ width: su(54), height: su(54) }}>
          <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full -rotate-90">
            <circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,0.08)" strokeWidth="5" fill="none" />
            <circle cx="32" cy="32" r="26" stroke="#34d399" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray={`${ring * 0.87} ${ring}`} />
          </svg>
          <span className="absolute inset-[18%] grid place-items-center rounded-full bg-gradient-to-br from-primary to-secondary text-white"><Dumbbell style={{ width: su(15), height: su(15) }} /></span>
          <span className="absolute grid place-items-center rounded-full bg-[#34d399] text-[#06261a] ring-2 ring-[#0f1726]" style={{ right: su(-3), bottom: su(-3), width: su(18), height: su(18) }}><CircleCheck style={{ width: su(12), height: su(12) }} strokeWidth={2.6} /></span>
        </div>
      </div>
      {/* the check: her photo, scanned */}
      <div className="absolute overflow-hidden border border-white/[0.14] shadow-[0_22px_44px_-22px_rgba(0,0,0,0.95),0_0_40px_-16px_rgba(56,189,248,0.65)]" style={{ ...sat(150, 4, 140, 124), borderRadius: su(20) }}>
        <img src={workoutHero} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "48% 30%" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#06101d]/60" />
        <span className="ns-scan absolute inset-x-0 h-[30%] bg-gradient-to-b from-transparent via-[#38bdf8]/25 to-transparent" />
        <span className="absolute left-1/2 flex -translate-x-1/2 items-center rounded-full bg-black/45 backdrop-blur-md" style={{ bottom: su(8), gap: su(4), padding: `${su(3)} ${su(7)}` }}>
          <i className="np-pulse rounded-full bg-[#ef4444]" style={{ width: su(6), height: su(6) }} /><Video className="text-white/90" style={{ width: su(11), height: su(11) }} />
        </span>
      </div>
      {/* next plan: still to come */}
      <div className="absolute overflow-hidden border border-dashed border-white/[0.22] bg-[#0f1726]/65 backdrop-blur-md shadow-[0_16px_30px_-18px_rgba(0,0,0,0.95)]" style={{ ...sat(326, 26, 96, 84), borderRadius: su(20), transform: "rotate(5deg)", padding: su(11) }}>
        <span className="grid place-items-center rounded-[28%] bg-gradient-to-br from-[#a78bfa]/90 to-primary/90 text-white shadow-[0_8px_18px_-8px_rgba(167,139,250,0.8)]" style={{ width: su(28), height: su(28) }}><Sparkles style={{ width: su(14), height: su(14) }} /></span>
        {[86, 62].map((w, i) => <i key={i} className="block rounded-full bg-white/[0.10]" style={{ width: `${w}%`, height: su(i ? 6 : 7), marginTop: su(i ? 6 : 10) }} />)}
        <span className="np-ghost absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />
      </div>
    </div>
  );
}

/* ---------- no check yet ---------- */
const FRESH_PLAN = [
  { n: "Neck Relief", m: "10 min • 4 exercises", Icon: PersonStanding, c: "from-[#3b9dff] to-[#1f5fe6]" },
  { n: "Chin Tucks", m: "10 min • 3 sets", Icon: Dumbbell, c: "from-[#8b6bff] to-[#5b35e0]" },
  { n: "Neck Rotation", m: "8 min • 3 sets", Icon: RotateCw, c: "from-[#ff5b86] to-[#d42a5c]" },
  { n: "Squeeze Blades", m: "10 min • 3 sets", Icon: Activity, c: "from-[#3fd6a0] to-[#159e72]" },
];
const freshCard = "absolute overflow-hidden border border-white/[0.09] bg-gradient-to-b from-[#161d2b] to-[#0e1420] shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_22px_44px_-26px_rgba(0,0,0,0.95)]";

/* stacked: one column at every size (used beside Workout History), so the open-foldable split never squeezes it */
function Fresh({ stacked = false }: { stacked?: boolean }) {
  const L = (c: string) => (stacked ? "" : c);
  const navigate = useNavigate();
  return (
    <section className={cn("ps-rise relative overflow-hidden rounded-[28px] p-5 [@media(max-height:760px)]:px-4 [@media(max-height:760px)]:py-3", L("land:col-span-2 land:grid land:min-h-[calc(100dvh-230px)] land:grid-cols-2 land:items-center land:gap-x-6 land:overflow-visible land:rounded-none land:p-0 hinge-split"))}>
      <Backdrop className={cn("", L("land:hidden"))} />
      {/* the workout preview over constellation lines on a borderless backdrop, then the intro and the button.
          open foldables / desktop: the preview on the left pane, intro and button on the right */}
      <div className={cn("relative -mx-1", L("land:mx-0 land:flex land:items-center land:overflow-hidden land:rounded-[28px] land:px-5 land:py-4"))}>
        <Backdrop className={cn("hidden", L("land:block"))} />
        <Nets />
        <FreshArt onSeeAll={() => navigate({ to: "/workout", search: { exercises: "true" } })} />
      </div>
      <div className={cn("relative mt-5 [@media(max-height:760px)]:mt-3", L("land:mt-0 land:self-center"))}>
        <h2 className={cn("text-[24px] font-bold leading-tight tracking-tight [@media(max-height:760px)]:text-[21px]", L("land:text-[30px]"))}>Personalized Workouts <span className="block w-fit bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(90deg, var(--primary), var(--secondary))" }}>Built Just For You</span></h2>
        <p className={cn("mt-2 max-w-[420px] text-[14px] leading-relaxed text-muted-foreground [@media(max-height:760px)]:mt-1.5 [@media(max-height:760px)]:text-[13px] [@media(max-height:760px)]:leading-snug", L("land:text-[15px]"))}>Poscura builds custom mobility, stretching, and strength plans tailored to your posture results, discomfort history, and goals.</p>
        <button onClick={() => navigate({ to: "/posture-monitor" })} className={cn(gradBtn, "mt-5 h-12 w-full text-[15px] [@media(max-height:760px)]:mt-3.5", L("land:mt-6 land:max-w-[420px]"))}><Video className="h-4 w-4" />Start monitoring</button>
      </div>
    </section>
  );
}

/* the preview's backdrop: no border, no hard corners — a deep graphite glow with a cool light from the top that
   melts into the page on every side (an elliptical vignette), plus a soft light sweep and faint cyan glows */
const SOFT_EDGE = "radial-gradient(ellipse 66% 62% at 50% 50%, black 46%, rgba(0,0,0,0.5) 72%, transparent 96%)";
function Backdrop({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute -inset-x-3 -inset-y-4", className)} style={{ maskImage: SOFT_EDGE, WebkitMaskImage: SOFT_EDGE }}>
      <div className="absolute inset-0" style={{ background: "radial-gradient(90% 60% at 50% 0%, rgba(125,211,252,0.16), transparent 65%), radial-gradient(70% 55% at 85% 90%, rgba(56,189,248,0.08), transparent 70%), linear-gradient(180deg, #172133 0%, #111a28 55%, #0c131e 100%)" }} />
      <div className="absolute -left-1/4 top-0 h-[140%] w-[55%] rotate-[24deg] bg-gradient-to-r from-transparent via-white/[0.035] to-transparent blur-xl" />
      <div className="absolute right-[6%] top-[4%] h-56 w-56 rounded-full bg-[#38bdf8]/[0.10] blur-3xl" />
      <div className="absolute bottom-[6%] left-[6%] h-56 w-56 rounded-full bg-[#22d3ee]/[0.06] blur-3xl" />
    </div>
  );
}

/* constellation lines with glowing nodes, as on the hero's left and right, behind the preview */
type Pt = [number, number];
function Net({ w, h, pts, edges, bright, className }: { w: number; h: number; pts: Pt[]; edges: Pt[]; bright: number[]; className: string }) {
  const hi = (i: number) => bright.includes(i);
  return (
    <svg aria-hidden className={cn("pointer-events-none absolute", className)} viewBox={`0 0 ${w} ${h}`} style={{ aspectRatio: `${w} / ${h}` }}>
      <defs>
        <radialGradient id="wf-node-glow"><stop offset="0" stopColor="#8fe3ff" stopOpacity="0.7" /><stop offset="1" stopColor="#8fe3ff" stopOpacity="0" /></radialGradient>
      </defs>
      {edges.map(([a, b], i) => (
        <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={hi(a) || hi(b) ? "#7fdcff" : "#5f9fbd"} strokeOpacity={hi(a) && hi(b) ? 0.75 : hi(a) || hi(b) ? 0.5 : 0.28} strokeWidth={hi(a) || hi(b) ? 1.1 : 0.8} />
      ))}
      {pts.map(([x, y], i) => (
        <g key={i}>
          {hi(i) && <circle cx={x} cy={y} r={10} fill="url(#wf-node-glow)" />}
          <circle cx={x} cy={y} r={hi(i) ? 3.4 : 2.3} fill={hi(i) ? "#a5eaff" : "#5a93b0"} />
        </g>
      ))}
    </svg>
  );
}
const NET_L = { w: 170, h: 400, pts: [[8, 24], [70, 70], [20, 150], [104, 178], [6, 250], [62, 236], [150, 300], [30, 352], [96, 384]] as Pt[], edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [2, 5], [3, 5], [4, 5], [5, 6], [5, 7], [4, 7], [7, 8], [5, 8], [6, 8]] as Pt[], bright: [2, 5] };
const NET_R = { w: 180, h: 230, pts: [[40, 8], [120, 30], [172, 10], [92, 96], [176, 112], [140, 170], [60, 150], [170, 222]] as Pt[], edges: [[0, 1], [1, 2], [0, 3], [1, 3], [2, 4], [3, 4], [3, 5], [4, 5], [3, 6], [6, 5], [5, 7], [4, 7]] as Pt[], bright: [3, 5] };
/* the lines melt into the backdrop at the left and right edges */
const NET_FADE = "radial-gradient(ellipse 75% 70% at 50% 48%, black 55%, transparent 100%)";
function Nets() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0" style={{ maskImage: NET_FADE, WebkitMaskImage: NET_FADE }}>
      <Net {...NET_L} className="left-[-2%] top-[6%] h-[90%]" />
      <Net {...NET_R} className="right-[-2%] top-[-4%] h-[58%]" />
    </div>
  );
}

/* the workout preview as a layered cluster: the video on top with the goal on glass, the plan overlapping its lower left,
   equipment its lower right, short sessions below; drawn on a 440 × 446 canvas that scales with its width */
const AW = 440, AH = 456;
const u = (n: number) => `${(n * 100) / AW}cqw`;
const at = (x: number, y: number, w: number, h?: number) => ({ left: `${(x * 100) / AW}%`, top: `${(y * 100) / AH}%`, width: `${(w * 100) / AW}%`, ...(h ? { height: `${(h * 100) / AH}%` } : {}) });
function FreshArt({ onSeeAll }: { onSeeAll: () => void }) {
  return (
    <div className="relative mx-auto aspect-[440/456] w-full max-w-[min(480px,calc((100dvh-486px)*0.965))] [@media(max-height:760px)]:max-w-[calc((100dvh-432px)*0.965)] select-none [container-type:inline-size] land:!max-w-[340px]">
      {/* video */}
      <div aria-hidden className="absolute overflow-hidden border border-white/[0.12] shadow-[0_26px_50px_-26px_rgba(0,0,0,0.95)]" style={{ ...at(44, 4, 352, 185), borderRadius: u(22), transform: "perspective(1000px) rotateY(-7deg) rotate(-2deg)" }}>
        <img src={workoutHero} alt="" draggable={false} className="h-full w-full object-cover object-[50%_30%]" />
        <span className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/35 backdrop-blur-md" style={{ width: u(40), height: u(40) }}><Play className="fill-white text-white" style={{ width: u(15), height: u(15), marginLeft: u(2) }} /></span>
        <span className="absolute flex items-center" style={{ left: u(14), bottom: u(12), gap: u(5) }}><i className="rounded-full bg-primary" style={{ width: u(16), height: u(5) }} /><i className="rounded-full bg-white/60" style={{ width: u(5), height: u(5) }} /><i className="rounded-full bg-white/60" style={{ width: u(5), height: u(5) }} /></span>
      </div>
      {/* exercise goal, on glass, sitting over the video's top-right edge */}
      <div aria-hidden className="absolute flex items-center border border-white/[0.16] bg-[#0b1220]/60 backdrop-blur-md shadow-[0_16px_30px_-18px_rgba(0,0,0,0.9)]" style={{ ...at(266, 10, 172), transform: "rotate(3deg)", gap: u(9), padding: `${u(8)} ${u(8)} ${u(8)} ${u(9)}`, borderRadius: u(16) }}>
        <span className="grid shrink-0 place-items-center rounded-full border-2 border-[#34d399]/80" style={{ width: u(30), height: u(30) }}><Target className="text-[#34d399]" style={{ width: u(15), height: u(15) }} /></span>
        <div className="min-w-0 flex-1 whitespace-nowrap leading-tight">
          <div className="font-semibold text-white" style={{ fontSize: u(13.5) }}>Exercise goal</div>
          <div className="text-white/65" style={{ fontSize: u(11), marginTop: u(2) }}>Focus on flexibility</div>
        </div>
        <ChevronRight className="shrink-0 text-white/50" style={{ width: u(14), height: u(14) }} />
      </div>
      {/* the plan */}
      <div className={freshCard.replace("overflow-hidden ", "")} style={{ ...at(4, 160, 230), padding: u(12), paddingBottom: u(20), borderRadius: u(20), transform: "perspective(1000px) rotateY(9deg) rotate(-3deg)" }}>
        <div className="flex items-center justify-between whitespace-nowrap" style={{ gap: u(6), paddingInline: u(2) }}>
          <span className="font-semibold text-white" style={{ fontSize: u(15) }}>Your Workout Plan</span>
          <button onClick={onSeeAll} className="flex items-center text-white/55 hover:text-white" style={{ gap: u(3), fontSize: u(11) }}>See all<ArrowRight style={{ width: u(11), height: u(11) }} /></button>
        </div>
        <div style={{ marginTop: u(10) }}>
          {FRESH_PLAN.map(({ n, m, Icon, c }) => (
            <div key={n} className="flex items-center border border-white/[0.06] bg-white/[0.035]" style={{ gap: u(9), padding: u(7), borderRadius: u(14), marginTop: u(6) }}>
              <span className={cn("grid shrink-0 place-items-center bg-gradient-to-br shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]", c)} style={{ width: u(32), height: u(32), borderRadius: u(10) }}><Icon className="text-white" style={{ width: u(16), height: u(16) }} /></span>
              <div className="min-w-0 flex-1 whitespace-nowrap leading-tight">
                <div className="font-medium text-white" style={{ fontSize: u(13.5) }}>{n}</div>
                <div className="text-white/55" style={{ fontSize: u(10.5), marginTop: u(2) }}>{m}</div>
              </div>
              <ChevronRight className="shrink-0 text-white/40" style={{ width: u(13), height: u(13) }} />
            </div>
          ))}
        </div>
        <span className="absolute flex items-center whitespace-nowrap rounded-full border border-white/[0.1] bg-[#0d131d] font-semibold uppercase text-white/80" style={{ left: u(14), bottom: u(-12), gap: u(6), padding: `${u(5)} ${u(11)}`, fontSize: u(10), letterSpacing: "0.16em" }}><i className="rounded-full bg-[#34d399]" style={{ width: u(6), height: u(6) }} />Your plan</span>
      </div>
      {/* equipment */}
      <div aria-hidden className={cn(freshCard, "flex flex-col")} style={{ ...at(240, 170, 176, 160), padding: u(12), borderRadius: u(20), transform: "perspective(1000px) rotateY(-9deg) rotate(4deg)" }}>
        <span className="font-bold leading-tight text-white" style={{ fontSize: u(14.5) }}>Necessary Equipment</span>
        <img src={workoutEquipment} alt="" draggable={false} className="mx-auto w-[86%] flex-1 object-contain" style={{ marginTop: u(2) }} />
        <span className="mx-auto flex items-center whitespace-nowrap rounded-full border border-white/[0.1] bg-white/[0.04] text-white/80" style={{ gap: u(5), padding: `${u(3)} ${u(9)}`, fontSize: u(10) }}><CircleCheck className="text-[#34d399]" style={{ width: u(12), height: u(12) }} />Mat • Dumbbells</span>
      </div>
      {/* short sessions */}
      <div aria-hidden className={freshCard} style={{ ...at(210, 350, 184, 96), padding: u(13), borderRadius: u(20), transform: "perspective(1000px) rotateY(-6deg) rotate(-3.5deg)" }}>
        <div className="pointer-events-none absolute rotate-[-20deg] rounded-full bg-primary/25 blur-2xl" style={{ right: u(-30), top: u(-34), width: u(120), height: u(80) }} />
        <Clock className="relative text-primary" style={{ width: u(22), height: u(22) }} />
        <div className="relative whitespace-nowrap font-semibold text-white" style={{ fontSize: u(13.5), marginTop: u(8) }}>Short daily sessions</div>
        <div className="relative whitespace-nowrap text-white/55" style={{ fontSize: u(10.5), marginTop: u(2) }}>Just 10–15 min a day</div>
      </div>
    </div>
  );
}

/* ---------- suggested plan, no history: the right pane's picture of the plan (no words) ----------
   built from what the Workout screens show once the plan runs: the Sessions and Avg accuracy rings (Current workout card),
   the exercise video playing (her cross-body shoulder stretch, a play button, a pager of four exercises) and the week strip
   of Today's sessions (status dots: done, today part-way, planned) — joined by a dashed path */
const PW = 440, PH = 470;
const pu = (n: number) => `${(n * 100) / PW}cqw`;
const pat = (x: number, y: number, w: number, h: number) => ({ left: `${(x * 100) / PW}%`, top: `${(y * 100) / PH}%`, width: `${(w * 100) / PW}%`, height: `${(h * 100) / PH}%` });
const PLAN_SHOTS = [0, 1, 2, 3]; // the plan's four exercises (pager)
function PlanArt() {
  return (
    <section aria-hidden className="ps-rise relative flex w-full justify-center px-2 pb-4 pt-1">
      <div className="relative w-full max-w-[440px] select-none [container-type:inline-size]" style={{ aspectRatio: `${PW} / ${PH}` }}>
        <Nets />
        <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${PW} ${PH}`} fill="none">
          <defs><linearGradient id="pa-path" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#f87171" /><stop offset=".5" stopColor="#38bdf8" /><stop offset="1" stopColor="#34d399" /></linearGradient></defs>
          <path d="M92 150 C 70 250, 120 330, 196 372 S 330 420, 356 352" stroke="url(#pa-path)" strokeOpacity=".5" strokeWidth="1.6" strokeDasharray="5 7" strokeLinecap="round" className="np-dash" />
        </svg>

        {/* the four exercises, playing in turn */}
        <div className="absolute overflow-hidden border border-white/[0.14] bg-[#0b1220] shadow-[0_28px_56px_-26px_rgba(0,0,0,0.95),0_0_46px_-20px_rgba(56,189,248,0.55)]" style={{ ...pat(118, 40, 204, 320), borderRadius: pu(26), transform: "perspective(900px) rotate(1.5deg)" }}>
          <img src={crossBodyStretch} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "52% 30%" }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[#06101d]/10 via-transparent to-[#06101d]/75" />
          {/* pager: four exercises */}
          <div className="absolute left-1/2 flex -translate-x-1/2" style={{ top: pu(14), gap: pu(5) }}>
            {PLAN_SHOTS.map((i) => <i key={i} className="pa-pip block rounded-full bg-white/30" style={{ width: pu(16), height: pu(4), animationDelay: `${i * 3}s` }} />)}
          </div>
          <span className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)]" style={{ width: pu(54), height: pu(54) }}>
            <Play className="translate-x-[6%] fill-white" style={{ width: pu(20), height: pu(20) }} />
          </span>
          <span className="absolute inset-x-[10%] overflow-hidden rounded-full bg-white/20" style={{ bottom: pu(16), height: pu(4) }}>
            <i className="pa-prog block h-full rounded-full bg-gradient-to-r from-primary to-secondary" />
          </span>
        </div>

        {/* progress, as on the Current workout card: the Sessions ring (blue) and the Avg accuracy ring (green), filling */}
        <div className="absolute border border-white/[0.12] bg-[#0f1726]/75 backdrop-blur-md shadow-[0_18px_34px_-20px_rgba(0,0,0,0.95)]" style={{ ...pat(10, 66, 146, 118), borderRadius: pu(20), transform: "perspective(900px) rotateY(12deg) rotate(-5deg)", padding: pu(12), display: "grid", gap: pu(10), alignContent: "center" }}>
          {([["#38bdf8", 0.64, 0], ["#34d399", 0.82, 0.35]] as const).map(([c, to, delay]) => (
            <div key={c} className="flex items-center" style={{ gap: pu(9) }}>
              <svg viewBox="0 0 40 40" className="shrink-0 -rotate-90" style={{ width: pu(38), height: pu(38) }}>
                <circle cx="20" cy="20" r="15" stroke="rgba(255,255,255,0.08)" strokeWidth="4.5" fill="none" />
                <circle cx="20" cy="20" r="15" stroke={c} strokeWidth="4.5" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1"
                  className="pa-ring" style={{ ["--pa-to" as string]: 1 - to, animationDelay: `${delay}s` }} />
              </svg>
              <div className="min-w-0 flex-1">
                <i className="block rounded-full bg-white/[0.12]" style={{ width: "62%", height: pu(5) }} />
                <i className="block rounded-full bg-white/[0.22]" style={{ width: "86%", height: pu(8), marginTop: pu(6) }} />
              </div>
            </div>
          ))}
        </div>

        {/* the week, as on Today's sessions: a day tile each with its status dot — done, done, today part-way (ringed), then planned */}
        <div className="absolute border border-white/[0.12] bg-[#0f1726]/75 backdrop-blur-md shadow-[0_18px_34px_-20px_rgba(0,0,0,0.95)]" style={{ ...pat(250, 312, 182, 92), borderRadius: pu(20), transform: "perspective(900px) rotateY(-12deg) rotate(4deg)", padding: pu(11) }}>
          <div className="flex items-center" style={{ gap: pu(6), marginBottom: pu(9) }}>
            <span className="grid shrink-0 place-items-center rounded-[30%] bg-gradient-to-br from-primary to-secondary text-white shadow-[0_8px_18px_-8px] shadow-primary" style={{ width: pu(20), height: pu(20) }}><CalendarDays style={{ width: pu(11), height: pu(11) }} /></span>
            <i className="block rounded-full bg-white/[0.14]" style={{ width: "46%", height: pu(5) }} />
          </div>
          <div className="grid grid-cols-7" style={{ gap: pu(4) }}>
            {(["all", "all", "today", "planned", "planned", "planned", "planned"] as const).map((st, i) => (
              <span key={i} className={cn("flex flex-col items-center rounded-[28%] border", st === "today" ? "border-primary/80 bg-primary/[0.12] pa-today" : "border-white/[0.08] bg-white/[0.03]")} style={{ padding: `${pu(5)} 0 ${pu(4)}`, gap: pu(4) }}>
                <i className={cn("block rounded-full", st === "today" ? "bg-primary/70" : "bg-white/[0.16]")} style={{ width: "48%", height: pu(4) }} />
                <i className={cn("block rounded-full", st === "all" ? "bg-[#34d399]" : st === "today" ? "bg-[#fbbf24] np-pulse" : "border border-white/30")} style={{ width: pu(5), height: pu(5) }} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- suggested plan, no schedule ---------- */
function Suggested({ onStart }: { onStart: () => void }) {
  const navigate = useNavigate();
  return (
    <Card title="Suggested workout" icon={Sparkles}>
      <PlanHead meta="4 weeks · 4 exercises" desc={PLAN.desc} />
      <div className="mt-3"><WhyPlan collapsible defaultOpen bullets={[WHY.pain, WHY.check, WHY.moves]} from="Today's check, 11:00" /></div>
      <button onClick={() => navigate({ to: "/workout", search: { exercises: "preview" } })} className={cn(ghostBtn, "group mt-3 h-11 w-full text-[14px]")}>Exercise details<ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></button>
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
      <div className="mt-3"><WhyPlan collapsible bullets={[WHY.pain, WHY.moves]} from="Check on Nov 3" /></div>
      <div className="mt-3"><StatTiles done={r.done} total={546} pct={r.pct} /></div>
      {r.focus && <FocusNote className="mt-3" title="Focus: Head & Neck"
        action={<button onClick={() => navigate({ to: "/workout", search: { results: "current" } })} className={cn(linkCls, "shrink-0 text-[12.5px]")}>See results<ChevronRight className="h-3.5 w-3.5" /></button>}>
        {r.focus}
      </FocusNote>}
      {r.recheck ? (
        <RecheckCard className="mt-3" title={r.recheck.title} text={r.recheck.text} cta={r.recheck.cta} />
      ) : r.next && <div className="mt-3"><RecheckRow>{r.next}</RecheckRow></div>}
    </Card>
  );
}

/* ---------- today / week ---------- */
function Sessions({ r, onChange }: { r: Running; onChange: () => void }) {
  // set while another day is shown: a Today button in the header jumps back
  const [back, setBack] = useState<(() => void) | null>(null);
  // today by default; pick any other day in the strip to see it
  const today = r.rest ? (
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
  );
  return (
    <Card title="Today's sessions" icon={CalendarCheck}
      aside={back ? <button onClick={back} className="ps-rise h-6 rounded-full bg-primary/[0.10] px-2.5 text-[11px] font-semibold leading-none text-primary ring-1 ring-inset ring-primary/25 transition hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">Today</button> : undefined}>
      <WeekGrid week={r.week} today={today} todayRest={!!r.rest} />
      {/* the schedule, as a quiet footer: set once, changed rarely */}
      <p className="mt-4 flex items-center justify-center gap-1.5 border-t border-white/[0.06] pt-3.5 text-[12.5px] text-muted-foreground">
        <Clock className="h-3.5 w-3.5" aria-hidden />Every day from 08:00 · <button onClick={onChange} className="font-semibold text-primary transition hover:text-primary/80">Change</button>
      </p>
    </Card>
  );
}
