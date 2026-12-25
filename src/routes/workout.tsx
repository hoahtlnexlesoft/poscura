import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { useDesk } from "@/desktop/useDesk";
import { DeskWorkoutHome } from "@/desktop/DeskWorkout";
import { useEffect, useState } from "react";
import { demoStage, rememberStage } from "@/lib/demoStage";
import { Play, Calendar, Dumbbell, Clock, CheckCircle2, XCircle, AlertTriangle, Eye, ChevronRight } from "lucide-react";
import { WorkoutSession } from "@/components/WorkoutSession";
import { ExerciseIntro } from "@/components/ExerciseIntro";
import { WorkoutAssessment } from "@/components/WorkoutAssessment";
import { SessionResult } from "@/components/SessionResult";
import { SessionEvaluation } from "@/components/SessionEvaluation";
import { NoWorkoutsToday } from "@/components/NoWorkoutsToday";
import { NoWorkoutPlan } from "@/components/NoWorkoutPlan";
import { NoHistory } from "@/components/NoHistory";
import { Page, PageHead } from "@/desktop/ui";
import { WorkoutProgramDetail, exerciseList } from "@/components/WorkoutProgramDetail";
import { ExerciseDetail } from "@/components/ExerciseDetail";
import { WorkoutRevamp } from "@/components/WorkoutRevamp";
import { WorkoutExercises, WorkoutResult } from "@/components/WorkoutDetails";
import { NEXT_WORKOUT, TODAYS_WORKOUTS, TODAY_TIME } from "@/lib/todays-workouts";

export const Route = createFileRoute("/workout")({
  validateSearch: z.object({ session: z.string().optional(), exercise: z.string().optional(), schedule: z.enum(["none"]).optional(), evaluate: z.string().optional(), score: z.coerce.number().optional(), empty: z.coerce.string().optional(), new: z.coerce.string().optional(), history: z.enum(["none", "some"]).optional(), view: z.enum(["program"]).optional(), point: z.coerce.number().optional(), demo: z.enum(["fresh", "none", "today", "rest", "mid", "final"]).optional().catch(undefined), results: z.string().optional(), exercises: z.coerce.string().optional() }),
  component: WorkoutPage,
});

type TodayWorkout = {
  name: string; time: string;
  status: "Completed" | "Incompleted";
  tone: "success" | "warning" | "danger";
  message: string;
};

const today: TodayWorkout[] = [
  { name: "Squeeze Blades", time: "05:00AM", status: "Completed", tone: "success", message: "Great job! 1/1 done" },
  { name: "Chest Stretch", time: "05:00AM", status: "Incompleted", tone: "danger", message: "Try your best! 0/1" },
  { name: "Cat Cow", time: "05:00AM", status: "Incompleted", tone: "warning", message: "Nice work! 1/5" },
  { name: "Neck Rotation", time: "05:00AM", status: "Incompleted", tone: "danger", message: "Try your best! 0/1" },
];

type View =
  | { kind: "list" }
  | { kind: "intro"; name: string }
  | { kind: "session"; name: string }
  | { kind: "result"; name: string; score: number; recordedUrl: string | null }
  | { kind: "assessment"; name: string; score: number; recordedUrl: string | null }
  | { kind: "evaluation"; name: string; score: number; recordedUrl: string | null; when: string; from?: "result" }
  | { kind: "exercise"; name: string }
  | { kind: "program" };

function WorkoutPage() {
  const { session, exercise, schedule, evaluate, score, empty, new: fresh, history, view: inner, point, demo, results, exercises } = Route.useSearch();
  const program = inner === "program";
  const desk = useDesk();
  const [view, setView] = useState<View>(program ? { kind: "program" } : evaluate ? { kind: "evaluation", name: evaluate, score: score ?? 88, recordedUrl: null, when: "Today, 16:45" } : session ? { kind: "intro", name: session } : exercise ? { kind: "exercise", name: exercise } : { kind: "list" });
  // deep links (?exercise= / ?session=) also work when the page is already open
  useEffect(() => {
    setView(program ? { kind: "program" } : evaluate ? { kind: "evaluation", name: evaluate, score: score ?? 88, recordedUrl: null, when: "Today, 16:45" } : session ? { kind: "intro", name: session } : exercise ? { kind: "exercise", name: exercise } : { kind: "list" });
  }, [session, exercise, evaluate, score, program]);
  const navigate = useNavigate();
  // inner pages get their own address: exercise, intro, evaluation and program are written to the URL as you open them
  const keep = { ...(empty ? { empty } : {}), ...(history ? { history } : {}), ...(demo ? { demo } : {}) };
  const urlFor = (v: View): Record<string, string | number> | null =>
    v.kind === "list" ? {} : v.kind === "exercise" ? { exercise: v.name } : v.kind === "intro" ? { session: v.name }
    : v.kind === "program" ? { view: "program" } : v.kind === "evaluation" && v.from !== "result" ? { evaluate: v.name, score: v.score } : null;
  const go = (v: View) => {
    setView(v);
    const q = urlFor(v);
    if (q) navigate({ to: "/workout", search: { ...(v.kind === "list" ? keep : {}), ...q } as never });
  };
  // leaving a deep-linked screen also clears the ?exercise= / ?session= from the URL
  const toList = () => go({ kind: "list" });

  if (view.kind === "intro") {
    const w = TODAYS_WORKOUTS.find((x) => x.name === view.name);
    return <ExerciseIntro name={view.name} session={(w?.done ?? 0) + 1} sessions={w?.sessions ?? 1} onBack={toList} onStart={() => go({ kind: "session", name: view.name })} />;
  }
  if (view.kind === "session") {
    const idx = TODAYS_WORKOUTS.findIndex((x) => x.name === view.name);
    const w = TODAYS_WORKOUTS[idx];
    const next = idx >= 0 ? TODAYS_WORKOUTS[idx + 1] : undefined;
    return (
      <WorkoutSession
        workoutName={view.name}
        session={(w?.done ?? 0) + 1}
        sessions={w?.sessions ?? 1}
        onClose={() => go({ kind: "list" })}
        // form tracking is simulated in the prototype: a plausible accuracy score for the finished session
        onFinish={(url) => go({ kind: "result", name: view.name, score: 58 + Math.floor(Math.random() * 40), recordedUrl: url })}
        onNext={next ? () => go({ kind: "intro", name: next.name }) : undefined}
      />
    );
  }
  if (view.kind === "result") {
    const idx = TODAYS_WORKOUTS.findIndex((x) => x.name === view.name);
    const w = TODAYS_WORKOUTS[idx];
    const nw = idx >= 0 ? TODAYS_WORKOUTS[idx + 1] : undefined;
    return (
      <SessionResult
        workoutName={view.name}
        session={(w?.done ?? 0) + 1}
        sessions={w?.sessions ?? 1}
        score={view.score}
        next={nw ? { name: nw.name, session: nw.done + 1, sessions: nw.sessions } : undefined}
        onEvaluation={() => go({ kind: "evaluation", name: view.name, score: view.score, recordedUrl: view.recordedUrl, when: `Today, ${new Date().toTimeString().slice(0, 5)}`, from: "result" })}
        onContinue={nw ? () => go({ kind: "intro", name: nw.name }) : undefined}
        onDone={() => go({ kind: "list" })}
      />
    );
  }
  if (view.kind === "evaluation") {
    const back = view.from === "result" ? () => go({ kind: "result", name: view.name, score: view.score, recordedUrl: view.recordedUrl }) : toList;
    return <SessionEvaluation exerciseName={view.name} score={view.score} when={view.when} videoUrl={view.recordedUrl} onBack={back} />;
  }
  if (view.kind === "assessment") return <WorkoutAssessment workoutName={view.name} recordedVideoUrl={view.recordedUrl} onClose={() => go({ kind: "result", name: view.name, score: view.score, recordedUrl: view.recordedUrl })} />;
  if (view.kind === "exercise") {
    const wi = TODAYS_WORKOUTS.findIndex((x) => x.name === view.name);
    const w = TODAYS_WORKOUTS[wi];
    const done = w ? w.done >= w.sessions : true;
    // move through today's sessions; an exercise that isn't on today's list moves through the program's exercises
    const order = wi >= 0 ? TODAYS_WORKOUTS.map((x) => x.name) : exerciseList.map((x) => x.name);
    const oi = order.indexOf(view.name);
    const pn = oi > 0 ? order[oi - 1] : undefined, nn = oi >= 0 ? order[oi + 1] : order[0];
    const pw = pn ? { name: pn } : undefined, nw = nn && nn !== view.name ? { name: nn } : undefined;
    return <ExerciseDetail key={`${view.name}|${schedule ?? ""}`} exerciseName={view.name} badge={done ? "Completed" : "Main"} sessionLabel={w ? `${w.done}/${w.sessions}` : "2/2"} onClose={toList} onStart={() => go({ kind: "intro", name: view.name })} scheduled={schedule !== "none"}
      onPrev={pw ? () => go({ kind: "exercise", name: pw.name }) : undefined} onNext={nw ? () => go({ kind: "exercise", name: nw.name }) : undefined} prevName={pw?.name} nextName={nw?.name}
      point={point} onPoint={(i) => navigate({ to: "/workout", search: { exercise: view.name, ...(i != null ? { point: i } : {}) } as never })} />;
  }
  if (view.kind === "program") return <WorkoutProgramDetail exercise={exercise} point={point} onPoint={(i) => navigate({ to: "/workout", search: { view: "program", exercise: exercise!, ...(i != null ? { point: i } : {}) } as never })} onExercise={(name) => navigate({ to: "/workout", search: { view: "program", ...(name ? { exercise: name } : {}) } as never })} onClose={() => go({ kind: "list" })} onStartSession={(name) => go({ kind: "intro", name })} />;
  // detail pages: workout's result (current or past) and the plan's exercises
  if (view.kind === "list" && results) return <WorkoutResult id={results} onBack={() => window.history.length > 1 ? window.history.back() : navigate({ to: "/workout" })} />;
  if (view.kind === "list" && exercises) return <WorkoutExercises notStarted={exercises === "preview"} onBack={() => window.history.length > 1 ? window.history.back() : navigate({ to: "/workout" })} />;
  // revamped workout home: no check / suggested / today / rest day / mid re-check / final re-check
  const stage = demo ?? (fresh ? "fresh" : empty ? "none" : demoStage("workout", true) ?? "today");
  // Dashboard 03f (Get your next plan) opens Workout 05b1: no current plan, with history
  const fromNext = stage === "next";
  const wstate = fromNext ? "none" : stage;
  if (!fromNext) rememberStage(wstate);
  if (view.kind === "list") return <WorkoutRevamp key={`${wstate}|${history ?? ""}`} state={wstate} noHistory={history === "none"} hasHistory={history === "some" || (fromNext && history === undefined)} />;
  // never scanned: no plan yet, monitoring creates it
  if (fresh) return desk ? <Page><PageHead title="Workout" subtitle="Personalized workout plans" /><NoWorkoutPlan /></Page> : (
    <div className="space-y-4">
      <div><h1 className="text-xl font-bold">Workout</h1><p className="mt-0.5 text-xs text-muted-foreground">Personalized routines from your posture data.</p></div>
      <NoWorkoutPlan />
    </div>
  );
  if (desk) return <DeskWorkoutHome empty={!!empty} noHistory={history === "none" || (history !== "some" && (!!empty || demo === "none"))} onProgram={() => go({ kind: "program" })} onExercise={(name) => go({ kind: "exercise", name })} onStart={(name) => go({ kind: "intro", name })} />;

  return (
    <div className="space-y-4 fold:grid fold:grid-cols-2 fold:gap-4 land:gap-x-6 hinge-split fold:space-y-0 fold:items-start">
      <div className="fold:col-span-2">
        <h1 className="text-xl font-bold">Workout</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Personalized routines from your posture data.</p>
      </div>

      {empty ? <NoWorkoutsToday className="fold:col-start-1 fold:row-start-2 fold:min-h-[340px]" /> : (
      <section className="glass-card p-4 space-y-3 fold:col-start-1 fold:row-start-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <div className="flex items-center gap-2">
            <Dumbbell className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Today's Sessions</h2>
          </div>
          <div className="flex min-w-0 flex-1 basis-full items-center gap-2 rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 text-[11px] text-primary min-[520px]:basis-auto">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Next: <span className="font-semibold">{NEXT_WORKOUT}</span> at <span className="font-semibold">{TODAY_TIME}</span></span>
          </div>
        </div>
        <div className="space-y-2">
          {TODAYS_WORKOUTS.map((w) => {
            const completed = w.done >= w.sessions;
            return (
              <div key={w.name} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                <div className="min-w-0 flex-1">
                  <button onClick={() => go({ kind: "exercise", name: w.name })} className="text-left text-sm font-semibold leading-snug transition hover:text-primary">{w.name}</button>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">Scheduled at {TODAY_TIME}</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${completed ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
                      {completed ? "Completed" : "Incompleted"}
                    </span>
                    <span className={`inline-flex items-center gap-1 text-[11px] font-medium ${completed ? "text-success" : "text-destructive"}`}>
                      {completed ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                      {completed ? "Great job!" : "Try your best!"} {w.done}/{w.sessions}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => (completed ? go({ kind: "exercise", name: w.name }) : go({ kind: "intro", name: w.name }))}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-semibold transition hover:border-primary/50 hover:text-primary"
                >
                  {completed ? <Eye className="h-3.5 w-3.5" /> : <Play className="h-3 w-3 fill-current" />}
                  {completed ? "View" : "Start"}
                </button>
              </div>
            );
          })}
        </div>
      </section>
      )}

      <div className="space-y-4 fold:col-start-2 fold:row-start-2">
      <section className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Current Program</h2>
          </div>
          <button onClick={() => go({ kind: "program" })} className="text-xs text-primary font-medium flex items-center gap-1">
            Details <ChevronRight className="h-3 w-3" />
          </button>
        </div>
        <button onClick={() => go({ kind: "program" })}
          className="w-full text-left rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">Shoulder &amp; Neck Relief</h3>
          <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-lg border border-border bg-background p-2">
              <div className="text-muted-foreground">Sessions</div>
              <div className="text-base font-bold mt-0.5">39</div>
            </div>
            <div className="rounded-lg border border-border bg-background p-2">
              <div className="text-muted-foreground">Exercises</div>
              <div className="text-base font-bold mt-0.5">4</div>
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1 text-[11px]">
              <span className="font-semibold">40% complete</span>
              <span className="text-muted-foreground">25/50</span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-secondary" style={{ width: "40%" }} />
            </div>
          </div>
        </button>
      </section>

      <section className="glass-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <Dumbbell className="h-4 w-4 text-secondary" />
          <h2 className="text-sm font-semibold">History</h2>
        </div>
        {history === "none" ? <NoHistory /> : <div className="space-y-2">
          {[1, 2].map((i) => (
            <button key={i} onClick={() => go({ kind: "program" })}
              className="w-full rounded-xl border border-border bg-card p-3 text-left flex items-center justify-between">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold truncate">Neck Mobility</h3>
                <div className="text-[11px] text-muted-foreground">Ended Sep 5, 2025 · 50%</div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
            </button>
          ))}
        </div>}
      </section>
      </div>
    </div>
  );
}
