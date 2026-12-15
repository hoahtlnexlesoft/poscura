/* Workout page, as in the approved revamp:
 *   fresh → no check, no plan yet
 *   none  → check done, plan suggested, no schedule
 *   today → plan running, sessions today
 *   rest  → plan running, rest day (halfway re-check due)
 *   mid   → halfway: mid re-check
 *   final → last week: final re-check
 * Copy is verbatim from the revamp. */
import workoutVideo from "@/assets/workout-video.webp";
import workoutEquipment from "@/assets/workout-equipment.webp";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CalendarCheck, ChevronRight, Play, Target, Clock, Dumbbell, History, ListChecks, Leaf, MoreHorizontal, RefreshCw, Share2, Video, X, CalendarClock, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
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
        <Card title="Workout History" icon={History} aside={<span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11.5px] font-semibold tabular-nums text-muted-foreground">{HISTORY.length}</span>}>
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
  return (
    <section className="ps-rise relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-gradient-to-br from-primary/[0.16] via-[#0b1322] to-secondary/[0.10] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] land:col-span-2 land:grid land:min-h-[calc(100dvh-230px)] land:grid-cols-2 land:items-stretch land:gap-x-6 land:overflow-visible land:rounded-none land:border-0 land:bg-none land:p-0 land:shadow-none hinge-split">
      {/* phones: one framed card (as Dashboard first login) — the picture, then the intro and the button.
          open foldables / desktop: the picture in its own framed panel on the left, intro and button on the right */}
      <Glow className="land:hidden" />
      <div className="relative -mx-2 mt-1 land:mx-0 land:mt-0 land:flex land:items-center land:overflow-hidden land:rounded-[28px] land:border land:border-white/[0.08] land:bg-gradient-to-br land:from-primary/[0.16] land:via-[#0b1322] land:to-secondary/[0.10] land:px-4 land:py-6 land:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
        <Glow className="hidden land:block" />
        <FreshArt />
      </div>
      <div className="relative mt-4 land:mt-0 land:self-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">Your workout plan</span>
        <h2 className="mt-2 text-[24px] font-bold leading-tight tracking-tight land:text-[30px]">It starts with one check</h2>
        <p className="mt-2 max-w-[420px] text-[14px] leading-relaxed text-muted-foreground land:text-[15px]">Poscura builds your plan from how you actually sit, so the exercises fit you, not everyone.</p>
        <button onClick={() => navigate({ to: "/posture-monitor" })} className={cn(gradBtn, "mt-5 h-12 w-full text-[15px] land:mt-6 land:max-w-[420px]")}><Video className="h-4 w-4" />Start your first check</button>
      </div>
    </section>
  );
}

/* the soft top highlight and colour glows of the Dashboard first-login card */
function Glow({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]", className)}>
      <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-secondary/[0.10] blur-3xl" />
    </div>
  );
}

/* the workout video on top; goal and equipment to its right, plan card and short sessions below; laid out on a 430 × 462 canvas that scales with its width */
const ART_W = 430, ART_H = 462, ART_X = 0, ART_Y = 0; // a compact, tall cluster so every piece is drawn large
const cu = (n: number) => `${(n * 130) / ART_W}cqw`; // card sizes are drawn at 1.3× on the canvas
const box = (x: number, y: number, w: number, h?: number) => ({ left: `${((x - ART_X) * 100) / ART_W}%`, top: `${((y - ART_Y) * 100) / ART_H}%`, width: `${(w * 100) / ART_W}%`, ...(h ? { height: `${(h * 100) / ART_H}%` } : {}) });
const ART_ROWS = [
  { n: "Chin Tucks", k: "Mobility", c: "from-[#2f7bff] to-[#1d4fd8]" },
  { n: "Neck Rotation", k: "Stretch", c: "from-[#e0456f] to-[#9b1d48]" },
  { n: "Squeeze Blades", k: "Strength", c: "from-[#8a5cff] to-[#5a2fd6]" },
];
const artCard = "absolute rounded-[1.9cqw] border border-white/[0.09] bg-[#0d1424]/95 shadow-[0_18px_40px_-22px_rgba(0,0,0,0.9)]";
function FreshArt() {
  return (
    <div aria-hidden inert className="relative mx-auto aspect-[430/462] w-full max-w-[460px] select-none [container-type:inline-size] land:max-w-none">
      <img src={workoutVideo} alt="" draggable={false} className="absolute rounded-[3cqw] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.9)]" style={box(64, 0, 200)} />
      <img src={workoutEquipment} alt="" draggable={false} className="absolute" style={box(300, 150, 128)} />
      <div className={artCard} style={{ ...box(0, 234, 207), padding: cu(9), paddingBottom: cu(16) }}>
        <div className="flex items-center" style={{ gap: cu(8) }}>
          <span className="grid shrink-0 place-items-center bg-gradient-to-br from-[#38a8ff] to-[#1d5fe0]" style={{ width: cu(28), height: cu(28), borderRadius: cu(8) }}><Dumbbell className="text-white" style={{ width: cu(14), height: cu(14) }} /></span>
          <div className="min-w-0 leading-tight">
            <div className="font-bold text-white" style={{ fontSize: cu(12.5) }}>Neck Relief</div>
            <div className="whitespace-nowrap text-white/55" style={{ fontSize: cu(8.5), marginTop: cu(1) }}>Week 1 of 4 · 5 exercises</div>
          </div>
        </div>
        <div style={{ marginTop: cu(7) }}>
          {ART_ROWS.map((r) => (
            <div key={r.n} className="flex items-center bg-white/[0.05]" style={{ gap: cu(7), padding: cu(5), borderRadius: cu(8), marginTop: cu(4) }}>
              <span className={cn("grid shrink-0 place-items-center bg-gradient-to-br", r.c)} style={{ width: cu(22), height: cu(22), borderRadius: cu(6) }}><Play className="fill-white text-white" style={{ width: cu(8), height: cu(8) }} /></span>
              <div className="min-w-0 whitespace-nowrap leading-tight">
                <div className="font-semibold text-white" style={{ fontSize: cu(10.5) }}>{r.n}</div>
                <div className="text-white/50" style={{ fontSize: cu(8), marginTop: cu(1) }}>{r.k} · 3 a day</div>
              </div>
            </div>
          ))}
        </div>
        <span className="absolute flex items-center whitespace-nowrap rounded-full border border-white/[0.1] bg-[#0b1220] font-semibold uppercase text-white/80" style={{ left: cu(16), bottom: cu(-10), gap: cu(5), padding: `${cu(4)} ${cu(9)}`, fontSize: cu(8), letterSpacing: "0.16em" }}><i className="rounded-full bg-[#34d399]" style={{ width: cu(5), height: cu(5) }} />Your plan</span>
      </div>
      <div className={cn(artCard, "flex flex-col items-center justify-center whitespace-nowrap text-center")} style={box(252, 30, 116, 94)}>
        <span className="grid place-items-center rounded-full border-2 border-[#34d399]/80" style={{ width: cu(24), height: cu(24) }}><Target className="text-[#34d399]" style={{ width: cu(13), height: cu(13) }} /></span>
        <div className="font-semibold text-white" style={{ fontSize: cu(10.5), marginTop: cu(6) }}>Exercise goal</div>
        <div className="text-white/50" style={{ fontSize: cu(8), marginTop: cu(1) }}>Ease your neck</div>
      </div>
      <div className={cn(artCard, "flex flex-col items-center justify-center whitespace-nowrap text-center")} style={box(232, 302, 152, 96)}>
        <Clock className="text-[#4f8dff]" style={{ width: cu(20), height: cu(20) }} />
        <div className="font-semibold text-white" style={{ fontSize: cu(10.5), marginTop: cu(6) }}>Short daily sessions</div>
        <div className="text-white/50" style={{ fontSize: cu(8), marginTop: cu(1) }}>A few min each</div>
      </div>
    </div>
  );
}

/* ---------- suggested plan, no schedule ---------- */
function Suggested({ onStart }: { onStart: () => void }) {
  const navigate = useNavigate();
  return (
    <Card title="Suggested workout" icon={Sparkles}>
      <PlanHead meta="4 weeks · 4 exercises" desc={PLAN.desc} />
      <div className="mt-3"><WhyPlan collapsible bullets={[WHY.pain, WHY.check, WHY.moves]} from="Today's check, 11:00" /></div>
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
