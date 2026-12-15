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
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity, ArrowRight, CalendarCheck, ChevronRight, CircleCheck, PersonStanding, Play, RotateCw, Target, Clock, Dumbbell, History, ListChecks, Leaf, MoreHorizontal, RefreshCw, Share2, Video, X, CalendarClock, Sparkles,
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
const FRESH_PLAN = [
  { n: "Neck Relief", m: "10 min • 4 exercises", Icon: PersonStanding, c: "from-[#3b9dff] to-[#1f5fe6]" },
  { n: "Chin Tucks", m: "10 min • 3 sets", Icon: Dumbbell, c: "from-[#8b6bff] to-[#5b35e0]" },
  { n: "Neck Rotation", m: "8 min • 3 sets", Icon: RotateCw, c: "from-[#ff5b86] to-[#d42a5c]" },
  { n: "Squeeze Blades", m: "10 min • 3 sets", Icon: Activity, c: "from-[#3fd6a0] to-[#159e72]" },
];
const freshCard = "relative overflow-hidden rounded-[22px] border border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-white/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]";

function Fresh() {
  const navigate = useNavigate();
  return (
    <section className="ps-rise -mt-2 space-y-4 land:col-span-2 land:grid land:grid-cols-2 land:items-center land:gap-x-6 land:space-y-0 hinge-split">
      {/* the workout preview (video, plan, equipment, short sessions), then the intro and the button.
          open foldables / desktop: the preview on the left pane, the intro and the button on the right */}
      <p className="text-[14px] text-muted-foreground land:col-span-2 land:-mt-3 land:pb-4">Your personal fitness journey</p>
      <div className="@container space-y-3">
        {/* the workout video, with the exercise goal on glass */}
        <div aria-hidden className="relative aspect-[724/380] overflow-hidden rounded-[24px] border border-white/[0.1] shadow-[0_24px_50px_-28px_rgba(0,0,0,0.9)]">
          <img src={workoutHero} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" />
          <div className="absolute right-2.5 top-2.5 flex items-center gap-2.5 rounded-2xl border border-white/[0.14] bg-[#0b1220]/55 py-2 pl-2.5 pr-2 backdrop-blur-md">
            <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#34d399]/80"><Target className="h-4 w-4 text-[#34d399]" /></span>
            <div className="leading-tight">
              <div className="text-[13px] font-semibold text-white">Exercise goal</div>
              <div className="mt-0.5 text-[11px] text-white/65">Focus on flexibility</div>
            </div>
            <ChevronRight className="h-4 w-4 text-white/50" />
          </div>
        </div>
        <div className="grid gap-3 @[380px]:grid-cols-[1.3fr_1fr]">
          {/* the plan */}
          <div className={cn(freshCard, "p-3")}>
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h3 className="text-[14.5px] font-semibold">Your Workout Plan</h3>
              <button onClick={() => navigate({ to: "/workout", search: { exercises: "true" } })} className="flex shrink-0 items-center gap-1 text-[11.5px] text-muted-foreground hover:text-foreground">See all<ArrowRight className="h-3 w-3" /></button>
            </div>
            <div className="mt-2.5 space-y-1.5">
              {FRESH_PLAN.map(({ n, m, Icon, c }) => (
                <div key={n} className="flex items-center gap-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-2">
                  <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]", c)}><Icon className="h-[18px] w-[18px] text-white" /></span>
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="truncate text-[13px] font-medium">{n}</div>
                    <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{m}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-white/40" />
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 @[380px]:flex @[380px]:flex-col">
            {/* equipment */}
            <div className={cn(freshCard, "flex flex-1 flex-col p-3")}>
              <h3 className="text-[15px] font-bold leading-tight">Necessary Equipment</h3>
              <img src={workoutEquipment} alt="" aria-hidden draggable={false} className="mx-auto my-auto w-full max-w-[200px] select-none" />
              <span className="mx-auto mt-1 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-[10.5px] text-white/80"><CircleCheck className="h-3.5 w-3.5 text-[#34d399]" />Mat • Dumbbells</span>
            </div>
            {/* short sessions */}
            <div className={cn(freshCard, "p-3")}>
              <div aria-hidden className="pointer-events-none absolute -right-8 -top-10 h-24 w-32 rotate-[-20deg] rounded-full bg-primary/25 blur-2xl" />
              <Clock className="relative h-6 w-6 text-primary" />
              <div className="relative mt-2 text-[13px] font-semibold leading-tight">Short daily sessions</div>
              <div className="relative mt-0.5 text-[11px] text-muted-foreground">Just 10–15 min a day</div>
            </div>
          </div>
        </div>
      </div>
      <div className="pt-2 land:pt-0">
        <span className="border-l-2 border-primary pl-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">Your workout plan</span>
        <h2 className="mt-2.5 text-[24px] font-bold leading-tight tracking-tight land:text-[30px]">It starts with one check</h2>
        <p className="mt-2 max-w-[420px] text-[14px] leading-relaxed text-muted-foreground land:text-[15px]">Poscura builds your plan from how you actually sit, so the exercises fit you, not everyone.</p>
        <button onClick={() => navigate({ to: "/posture-monitor" })} className={cn(gradBtn, "mt-5 h-12 w-full text-[15px] land:mt-6 land:max-w-[420px]")}><Play className="h-4 w-4" />Start your first check</button>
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
