/* Pieces shared by the revamped Home and Workout pages: today's sessions, plan stats, the suggested plan,
 * the week grid and the workout history. All copy comes from the approved revamp screens. */
import { useEffect, useId, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ChevronDown, Check, ChevronLeft, ChevronRight, Dumbbell, HeartPulse, Leaf, Lightbulb, Play, RefreshCw, Sparkles, Tag, Target, Timer, TrendingDown, TrendingUp,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const gradBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary font-semibold text-white shadow-[0_12px_28px_-14px] shadow-primary transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60";
export const ghostBtn =
  "inline-flex items-center justify-center gap-2 rounded-full border border-white/[0.10] bg-white/[0.02] font-semibold text-foreground/90 transition hover:border-white/20 hover:bg-white/[0.05] hover:text-foreground active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60";
export const linkCls = "inline-flex items-center gap-1 rounded-md font-semibold text-primary transition hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 [&_svg]:transition-transform hover:[&_svg]:translate-x-0.5";

export function Disclaimer({ className, quiet }: { className?: string; quiet?: boolean }) {
  return (
    <p className={cn(quiet ? "px-1 text-[11.5px] leading-relaxed text-muted-foreground/80" : "rounded-xl border border-dashed border-white/20 px-4 py-2.5 text-center text-xs leading-relaxed text-muted-foreground", className)}>
      For wellness and habit awareness only. Based on{" "}
      <a href="https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline-offset-2 hover:underline">MediaPipe Pose</a> and{" "}
      <a href="https://en.wikipedia.org/wiki/Photogrammetry" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline-offset-2 hover:underline">Digital Photogrammetry</a> research.
    </p>
  );
}

/* ---------- today's sessions ---------- */
export type SessionStatus = "In progress" | "Not started" | "Done" | "Missed";
export type SessionRow = { name: string; time?: string; status: SessionStatus; done: number; total: number };
export const TODAY_SESSIONS: SessionRow[] = [
  { name: "Isometric Neck Flexion", time: "15:00", status: "In progress", done: 2, total: 3 },
  { name: "Neck Rotation", time: "18:00", status: "In progress", done: 1, total: 2 },
  { name: "Chin Tucks", time: "08:00", status: "Not started", done: 0, total: 3 },
  { name: "Squeeze Blades", status: "Done", done: 3, total: 3 },
  { name: "Chest Stretch", status: "Done", done: 2, total: 2 },
];
export const UP_NEXT = { name: "Chin Tucks", time: "08:00" };
const dot: Record<SessionStatus, string> = { "In progress": "bg-primary", "Not started": "bg-warning", Done: "bg-success", Missed: "bg-destructive" };

export function UpNext({ name, time }: { name: string; time: string }) {
  const navigate = useNavigate();
  return (
    <div className="relative flex items-center gap-2.5 overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/[0.14] via-primary/[0.06] to-secondary/[0.06] py-2 pl-3.5 pr-2">
      <div aria-hidden className="pointer-events-none absolute -left-10 -top-10 h-24 w-24 rounded-full bg-primary/20 blur-2xl" />
      {/* compact: small label over exercise · time, Continue on the right */}
      <div className="relative min-w-0 flex-1 leading-tight">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-primary/90">Up next</span>
        <div className="truncate text-[14px] font-semibold">{name}<span className="font-normal text-muted-foreground"> · {time}</span></div>
      </div>
      <button onClick={() => navigate({ to: "/workout", search: { session: name } })} className={cn(gradBtn, "relative h-9 shrink-0 px-3.5 text-[13.5px]")}>
        <Play className="h-3 w-3 fill-current" />Continue
      </button>
    </div>
  );
}

export function SessionList({ rows = TODAY_SESSIONS, readOnly = false }: { rows?: SessionRow[]; readOnly?: boolean }) {
  const navigate = useNavigate();
  return (
    <ul className="grid gap-2">
      {rows.map((r, i) => {
        const done = r.status === "Done";
        return (
          <li key={r.name} className="ps-rise" style={{ animationDelay: `${80 + i * 50}ms` }}>
            <div className={cn("group flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-2.5 pr-3 transition hover:border-white/[0.14] hover:bg-white/[0.04]", done && "opacity-80 hover:opacity-100")}>
              <span className={cn("flex h-11 w-14 shrink-0 items-center justify-center rounded-xl text-[14px] font-semibold tabular-nums",
                done ? "bg-success/[0.10] text-success" : r.status === "Missed" ? "bg-destructive/[0.10] text-destructive" : "bg-primary/[0.10] text-primary")}>
                {done ? <span className="flex h-5 w-5 items-center justify-center rounded-full ring-[1.5px] ring-current"><Check className="h-3 w-3" strokeWidth={3} /></span> : r.time}
              </span>
              <button onClick={() => navigate({ to: "/workout", search: { exercise: r.name } })} className="min-w-0 flex-1 text-left focus-visible:outline-none">
                <span className="block truncate text-[14px] font-semibold transition-colors group-hover:text-foreground">{r.name}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-muted-foreground"><span className={cn("h-1.5 w-1.5 rounded-full", dot[r.status])} />{r.status} · Session {r.done}/{r.total}</span>
              </button>
              {!done && !readOnly && (
                <button onClick={() => navigate({ to: "/workout", search: { session: r.name } })} aria-label={`Start ${r.name}`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-[1.5px] border-primary/70 text-primary transition hover:bg-primary hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- plan stats ---------- */
export function StatTiles({ done, total, pct, accuracy = 82 }: { done: number; total: number; pct: number; accuracy?: number }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <div className="@container min-w-0 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
        {/* side by side when the tile has room, ring above the figures when it is narrow (folded phones, split panes) */}
        <div className="flex flex-col items-start gap-2 @[150px]:flex-row @[150px]:items-center @[150px]:gap-2">
        <Ring pct={pct} label={`${pct}%`} size={40} />
        <div className="min-w-0">
          <div className="flex items-center gap-1 whitespace-nowrap text-[11.5px] text-muted-foreground">Sessions</div>
          <div className="mt-0.5 text-[19px] font-semibold leading-tight tabular-nums">{done}<span className="text-[12px] font-normal text-muted-foreground"> / {total}</span></div>
        </div>
        </div>
      </div>
      <div className="@container min-w-0 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3">
        {/* side by side when the tile has room, ring above the figures when it is narrow (folded phones, split panes) */}
        <div className="flex flex-col items-start gap-2 @[150px]:flex-row @[150px]:items-center @[150px]:gap-2">
        <Ring pct={accuracy} label={String(accuracy)} tone="success" size={40} />
        <div className="min-w-0">
          <div className="flex items-center gap-1 whitespace-nowrap text-[11.5px] text-muted-foreground">Avg accuracy</div>
          <div className="mt-0.5 text-[19px] font-semibold leading-tight tabular-nums">{accuracy}<span className="text-[12px] font-normal text-muted-foreground"> / 100</span></div>
        </div>
        </div>
      </div>
    </div>
  );
}
/* small progress ring with the figure in the middle */
export function Ring({ pct, label, tone = "primary", size = 48 }: { pct: number; label: string; tone?: "primary" | "success"; size?: number }) {
  const r = 19, c = 2 * Math.PI * r;
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="24" cy="24" r={r} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="5" />
        <circle cx="24" cy="24" r={r} fill="none" stroke={`var(--color-${tone})`} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${(pct / 100) * c} ${c}`} className="ps-line" />
      </svg>
      <span className="text-[11px] font-semibold tabular-nums">{label}</span>
    </span>
  );
}
export function Bar({ pct, className }: { pct: number; className?: string }) {
  return (
    <div className={cn("h-1 overflow-hidden rounded-full bg-white/[0.08]", className)}>
      <div className="ps-grow h-full rounded-full bg-gradient-to-r from-primary to-secondary" style={{ width: `${pct}%` }} />
    </div>
  );
}

/* pain / bad posture / score, each with its trend */
type Tile = { k: string; v: string; u: string; t: "Better" | "Worse" };
const DEFAULT_TILES: Tile[] = [
  { k: "Pain", v: "7", u: " / 10", t: "Better" },
  { k: "Bad posture", v: "32 min", u: "", t: "Worse" },
  { k: "Posture score", v: "73", u: " / 100", t: "Better" },
];
export function ImprovementTiles({ tiles = DEFAULT_TILES }: { tiles?: Tile[] }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {tiles.map((x) => {
        const good = x.t === "Better";
        return (
          <div key={x.k} className={cn("rounded-2xl border p-2.5", good ? "border-success/25 bg-success/[0.05]" : "border-warning/30 bg-warning/[0.06]")}>
            <div className="truncate text-[11.5px] text-muted-foreground">{x.k}</div>
            <div className="mt-1 text-[18px] font-semibold leading-tight tabular-nums">{x.v}<span className="text-[12px] font-normal text-muted-foreground">{x.u}</span></div>
            <span className={cn("mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold", good ? "bg-success/15 text-success" : "bg-warning/15 text-warning")}>
              {good ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}{x.t}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* "… (32 min)." → the figure as a small chip; the words stay exactly as written */
function emphMin(c: React.ReactNode) {
  if (typeof c !== "string") return c;
  const m = c.match(/^(.*)\((\d+\s*min)\)(.*)$/s);
  return m ? <>{m[1]}<span className="inline-flex items-center rounded-md bg-warning/[0.12] px-1 py-px text-[12.5px] font-semibold tabular-nums text-warning">({m[2]})</span>{m[3]}</> : c;
}
export function FocusNote({ title, action, children, className }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  if (!title) return (
    <div className={cn("flex items-start gap-2.5 rounded-2xl border border-success/25 bg-success/[0.06] p-3 text-[13.5px] leading-relaxed text-foreground/90", className)}>
      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-success" />{children}
    </div>
  );
  return (
    <div className={cn("rounded-2xl border border-success/25 bg-success/[0.06] p-3 text-[13.5px] leading-relaxed text-foreground/90", className)}>
      <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 shrink-0 text-success" /><b className="min-w-0 flex-1 font-semibold text-success">{title}</b>{action}</div>
      <p className="mt-1">{emphMin(children)}</p>
    </div>
  );
}

/* ---------- the suggested / current plan ---------- */
export const PLAN = { name: "Neck Relief", tag: "Neck posture issues", desc: "Short daily moves to ease neck strain." };
export const WHY = {
  pain: "Head & neck pain 7/10, so we start there.",
  check: "Longest at serious angles: head & neck (1 h 5 min).",
  moves: "Eases neck bend, plus head tilt and head forward.",
};

/* plan identity: gradient tile, name and a meta line, with an optional description and footer inside the same panel */
export function PlanHead({ meta, desc, children }: { meta: string; desc?: string; children?: React.ReactNode }) {
  // "Week 2 of 6 · …" → a strip of week segments (done, current, ahead)
  const m = meta.match(/Week (\d+) of (\d+)/);
  const week = m ? [Number(m[1]), Number(m[2])] as const : null;
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-primary/[0.10] via-white/[0.03] to-secondary/[0.06] p-3.5">
      <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-primary/20 blur-2xl" />
      <Dumbbell aria-hidden className="pointer-events-none absolute -bottom-5 -right-3 h-24 w-24 rotate-[-18deg] text-white/[0.04]" />
      <div className="relative flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-[0_10px_24px_-10px] shadow-primary" aria-hidden>
          <Dumbbell className="h-[22px] w-[22px]" />
        </span>
        <span className="min-w-0">
          <h3 className="truncate text-[17px] font-semibold leading-tight">{PLAN.name}</h3>
          <span className="mt-0.5 block text-[12.5px] text-muted-foreground">{meta}</span>
        </span>
      </div>
      {week && (
        <div className="relative mt-3 flex gap-1" aria-hidden>
          {Array.from({ length: week[1] }, (_, i) => (
            <span key={i} className={cn("ps-bar h-1 flex-1 rounded-full", i < week[0] - 1 ? "bg-gradient-to-r from-primary to-secondary" : i === week[0] - 1 ? "bg-primary/45 ring-1 ring-inset ring-primary/70" : "bg-white/[0.08]")} style={{ animationDelay: `${120 + i * 60}ms` }} />
          ))}
        </div>
      )}
      {desc && <p className="relative mt-3 text-[13.5px] leading-relaxed text-foreground/80">{desc}</p>}
      <div className="relative">{children}</div>
    </div>
  );
}
export const SUGGESTED_META = "Suggested today · 4 weeks · 4 exercises";

export function PlanTag() {
  return <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-[11.5px] text-muted-foreground"><Tag className="h-3 w-3" />{PLAN.tag}</span>;
}

/* reason kind → its mark: pain, time at serious angles, or the exercises */
const whyMark = (b: string) => /pain|hurt/i.test(b) ? [HeartPulse, "bg-destructive/[0.12] text-destructive", "ring-destructive/30"] as const
  : /serious angles/i.test(b) ? [Timer, "bg-warning/[0.12] text-warning", "ring-warning/30"] as const
  : [Dumbbell, "bg-primary/[0.12] text-primary", "ring-primary/30"] as const;
/* collapsible: starts folded to one row (title + the reasons' marks), tap to read — same copy, less to scan */
export function WhyPlan({ bullets, from, collapsible = false, defaultOpen = false, bare = false }: { bullets: string[]; from?: string; collapsible?: boolean; defaultOpen?: boolean; bare?: boolean }) {
  const [open, setOpen] = useState(!collapsible || defaultOpen);
  const id = useId();
  // bare: just the reasons and the link, for a card that already carries the "Why this plan" title
  if (bare) return (
    <div>
      <ul className="grid gap-3">
        {bullets.map((b, i) => {
          const [Icon, tone] = whyMark(b);
          return (
            <li key={b} className="ps-rise flex gap-3 text-[14px] leading-relaxed text-foreground/85" style={{ animationDelay: `${80 + i * 70}ms` }}>
              <span className={cn("mt-px flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", tone)} aria-hidden><Icon className="h-4 w-4" /></span>
              <span className="pt-1">{b}</span>
            </li>
          );
        })}
      </ul>
      {from && <Link to="/posture-monitor" search={{ report: "painsharp" }} className={cn(linkCls, "mt-3.5 text-[13.5px]")}>{from}<ChevronRight className="h-3.5 w-3.5" /></Link>}
    </div>
  );
  const head = (
    <>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/[0.12] text-primary" aria-hidden><Lightbulb className="h-3.5 w-3.5" /></span>
      <span className="min-w-0 flex-1 text-[13.5px] font-semibold">Why this plan</span>
    </>
  );
  return (
    <div className={cn("rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.035] to-transparent transition-colors", collapsible ? "p-1.5" : "p-3.5", collapsible && open && "border-white/[0.12]")}>
      {collapsible ? (
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
          {head}
          {/* the reasons' marks, stacked — fade out when the list itself is showing */}
          <span className={cn("flex -space-x-1.5 transition-opacity", open && "opacity-0")} aria-hidden>
            {bullets.map((b) => { const [Icon, tone, ring] = whyMark(b); return <span key={b} className={cn("grid h-6 w-6 place-items-center rounded-full bg-[#121a2b] ring-2", ring)}><span className={cn("grid h-full w-full place-items-center rounded-full", tone)}><Icon className="h-3 w-3" /></span></span>; })}
          </span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300", open && "rotate-180")} aria-hidden />
        </button>
      ) : <div className="flex items-center gap-2 text-[13.5px] font-semibold"><Lightbulb className="h-4 w-4 text-primary" />Why this plan</div>}
      <div id={id} className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")} inert={!open || undefined}>
        <div className="overflow-hidden">
          <div className={collapsible ? "px-2 pb-2" : undefined}>
            <ul className="mt-2.5 grid gap-2.5">
              {bullets.map((b, i) => {
                const [Icon, tone] = whyMark(b);
                return (
                  <li key={b} className="ps-rise flex gap-2.5 text-[13px] leading-relaxed text-foreground/85" style={{ animationDelay: `${80 + i * 70}ms` }}>
                    <span className={cn("mt-px flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", tone)} aria-hidden><Icon className="h-3.5 w-3.5" /></span>
                    <span className="pt-0.5">{b}</span>
                  </li>
                );
              })}
            </ul>
            {from && <Link to="/posture-monitor" search={{ report: "painsharp" }} className={cn(linkCls, "mt-2.5 text-[13px]")}>{from}<ChevronRight className="h-3.5 w-3.5" /></Link>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* READY WHEN YOU ARE · See the change in 2 weeks · Start plan */
export function ReadyBar({ onStart, className }: { onStart: () => void; className?: string }) {
  return (
    <div className={cn("-mx-4 -mb-4 mt-4", className)}><div className="flex items-center gap-3 border-t border-white/[0.07] bg-gradient-to-r from-primary/[0.07] to-secondary/[0.05] px-4 py-3.5">
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Ready when you are</div>
        <div className="mt-0.5 text-[15px] font-semibold">See the change in 2 weeks</div>
      </div>
      <button onClick={onStart} className={cn(gradBtn, "h-11 shrink-0 px-5 text-[14px]")}><Play className="h-3.5 w-3.5 fill-current" />Start plan</button>
    </div></div>
  );
}

/** Re-check due (mid / final): one line + Start monitoring, in a soft blue card. Same on Dashboard and Workout. */
export function RecheckCard({ title, text, cta = "Start monitoring", className }: { title: string; text?: string; cta?: string; className?: string }) {
  const navigate = useNavigate();
  return (
    <div className={cn("relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/[0.12] to-secondary/[0.06] p-3.5", className)}>
      <div aria-hidden className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-primary/20 blur-2xl" />
      <b className="relative flex items-start gap-2 text-[14px] font-semibold leading-snug text-primary"><RefreshCw className="mt-0.5 h-4 w-4 shrink-0" />{title}</b>
      {text && <p className="relative mt-1 text-[13.5px] text-foreground/85">{text}</p>}
      <button onClick={() => navigate({ to: "/posture-monitor" })} className={cn(gradBtn, "relative mt-3 h-11 w-full text-[14px]")}><Video className="h-4 w-4" />{cta}</button>
    </div>
  );
}
export function RecheckRow({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-2 px-1 text-[13px] text-muted-foreground"><RefreshCw className="h-3.5 w-3.5 text-primary" />{children}</div>;
}

/* ---------- week grid ---------- */
type Slot = "done" | "progress" | "missed" | "upcoming";
const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// sessions per day vary (demo: Mon–Sun); today has 13, as in "Today · 8 of 13 sessions". Hourly from 08:00
const PER_DAY = [6, 13, 3, 8, 4, 0, 5];
const DAY_EXERCISES = ["Chin Tucks", "Isometric Neck Flexion", "Neck Rotation", "Squeeze Blades", "Chest Stretch"]; // Sat: rest day, no sessions
const timesOfN = (n: number) => Array.from({ length: n }, (_, i) => `${String(8 + i).padStart(2, "0")}:00`);
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** current week n of 6, today = Monday 7 Dec (as in the revamp) */
/** Day picker for the sessions card: today by default (shows `today`, the full Today view); tap any other day, past or ahead, to see its sessions. */
const navBtn = "flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground ring-1 ring-inset ring-white/[0.08] transition hover:bg-white/[0.06] hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent";
export function WeekGrid({ week, today: todayView, todayRest = false, onAway }: { week: number; today?: React.ReactNode; todayRest?: boolean; onAway?: (backToToday: (() => void) | null) => void }) {
  const [w, setW] = useState(week);
  const start = new Date(2026, 11, 7 + (w - week) * 7);
  const day = (i: number) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
  const end = day(6);
  // demo data shows every state: earlier days done with the odd miss, today part-way through, later days upcoming
  const TODAY = 1; // Tue 8 Dec
  const slot = (d: number, t: number): Slot => {
    if (w > week || (w === week && d > TODAY)) return "upcoming";
    if (w === week && d === TODAY) return t === 5 ? "missed" : t < 8 ? "done" : t === 8 ? "progress" : "upcoming";
    return (d * 5 + t * 3 + w) % 7 === 0 ? "missed" : "done";
  };
  const perDay = (d: number) => (todayRest && w === week && d === TODAY ? 0 : PER_DAY[d]);
  const [sel, setSel] = useState(TODAY);
  const isToday = w === week && sel === TODAY;
  // tell the card when we are away from today, with a way back (it shows a Today button in its header)
  useEffect(() => { onAway?.(isToday ? null : () => { setW(week); setSel(TODAY); }); }, [isToday]); // eslint-disable-line react-hooks/exhaustive-deps
  const TIMES = timesOfN(perDay(sel));
  const count = (k: Slot) => TIMES.filter((_, j) => slot(sel, j) === k).length;
  return (
    <div className="grid gap-3.5">
      {/* nav: prev / next + which week on the left, Today on the right */}
      <div className="flex items-center gap-1.5">
        <button onClick={() => { const nw = Math.max(1, w - 1); setW(nw); setSel(nw === week ? TODAY : 0); }} disabled={w <= 1} aria-label="Previous week" className={navBtn}><ChevronLeft className="h-4 w-4" /></button>
        <button onClick={() => { const nw = Math.min(6, w + 1); setW(nw); setSel(nw === week ? TODAY : 0); }} disabled={w >= 6} aria-label="Next week" className={navBtn}><ChevronRight className="h-4 w-4" /></button>
        <span className="ml-1.5 min-w-0 truncate text-[12.5px] text-muted-foreground"><b className="font-semibold text-foreground/90">Week {w} of 6</b> · {start.getDate()}–{end.getDate()} {MON[end.getMonth()]}</span>
        <button onClick={() => { setW(week); setSel(TODAY); }} disabled={isToday}
          className="ml-auto h-7 shrink-0 rounded-full px-3 text-[12px] font-semibold text-primary ring-1 ring-inset ring-primary/40 transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-50 disabled:hover:bg-transparent">Today</button>
      </div>

      {/* days: one tile each — day, date, and a status dot (all done / some done / planned); rest days show a leaf */}
      <div>
        <div role="tablist" aria-label="Days" className="grid grid-cols-7 gap-1.5">
          {WEEK_DAYS.map((d, i) => {
            const today = w === week && i === TODAY, on = sel === i;
            const n = perDay(i);
            const sl = Array.from({ length: n }, (_, j) => slot(i, j));
            const st = n === 0 ? "rest" : sl.every((x) => x === "upcoming") ? "planned" : sl.every((x) => x === "done") ? "all" : "some";
            return (
              <button key={d} role="tab" aria-selected={on} onClick={() => setSel(i)}
                aria-label={`${d} ${day(i).getDate()}, ${st === "rest" ? "rest day" : st === "all" ? "all done" : st === "some" ? "some done" : "planned"}`}
                className={cn("grid justify-items-center gap-1.5 rounded-xl py-2.5 leading-none ring-1 ring-inset transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                  on ? "bg-primary/[0.14] ring-primary/70 shadow-[0_6px_18px_-10px_var(--color-primary)]" : "bg-white/[0.02] ring-white/[0.07] hover:bg-white/[0.05]")}>
                <span className={cn("text-[11px] font-medium", on ? "text-primary" : today ? "text-primary/80" : "text-muted-foreground")}>{d}</span>
                <span className={cn("text-[15px] font-semibold tabular-nums", on ? "text-foreground" : "text-foreground/85")}>{day(i).getDate()}</span>
                <span className="flex h-2.5 items-center justify-center" aria-hidden>
                  {st === "rest" ? <Leaf className="h-2.5 w-2.5 text-success/80" />
                    : <span className={cn("h-1.5 w-1.5 rounded-full", st === "all" ? "bg-success" : st === "some" ? "bg-warning" : "ring-1 ring-inset ring-muted-foreground/70")} />}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] text-muted-foreground" aria-hidden>
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-success" />All done</span>
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-warning" />Some done</span>
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full ring-1 ring-inset ring-muted-foreground/70" />Planned</span>
        </div>
      </div>

      {isToday && todayView ? <div key="today" className="ps-rise">{todayView}</div> : (<>
      {/* any other day, past or ahead: laid out exactly like Today (summary + bar + the exercise list), without start buttons */}
      {TIMES.length === 0 ? (
        <div key={`${w}-${sel}`} className="ps-rise flex items-center justify-center gap-3 rounded-2xl bg-[radial-gradient(50%_120%_at_50%_50%,color-mix(in_oklab,var(--color-success)_9%,transparent),transparent_75%)] py-3.5">
          {/* calm and compact: a leaf in a soft ring beside the label */}
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-success/[0.12] ring-1 ring-inset ring-success/25" aria-hidden>
            <Leaf className="h-[18px] w-[18px] text-success" />
          </span>
          <b className="text-[15px] font-semibold tracking-tight">Rest day</b>
        </div>
      ) : (() => {
        // the day's sessions go round the plan's exercises in order; each exercise's state comes from its sessions
        const rows: SessionRow[] = DAY_EXERCISES.map((name, k) => {
          const mine = TIMES.map((t, j) => ({ t, st: slot(sel, j) })).filter((_, j) => j % DAY_EXERCISES.length === k);
          const done = mine.filter((x) => x.st === "done").length, total = mine.length;
          const past = w < week || (w === week && sel < TODAY);
          const status: SessionStatus = total && done === total ? "Done" : past ? "Missed" : done || mine.some((x) => x.st === "progress") ? "In progress" : "Not started";
          return { name, time: mine[0]?.t, status, done, total };
        }).filter((r) => r.total > 0);
        const exDone = rows.filter((r) => r.status === "Done").length;
        return (
          <div key={`${w}-${sel}`} className="ps-rise grid gap-2.5">
            <div>
              <div className="text-[13px]"><b className="font-semibold">{WEEK_DAYS[sel]} {day(sel).getDate()} {MON[day(sel).getMonth()]} · {count("done")} of {TIMES.length} sessions</b><span className="text-muted-foreground"> · {exDone} of {rows.length} exercises done</span></div>
              <Bar pct={(count("done") / TIMES.length) * 100} className="mt-2" />
            </div>
            <SessionList rows={rows} readOnly />
          </div>
        );
      })()}
      </>)}
    </div>
  );
}

/* ---------- history ---------- */
export const HISTORY = [
  { name: "Back Basics", points: 13, pain: "6 → 3", dates: "Sep 14 – Oct 12", pct: 91 },
  { name: "Desk Reset", points: 7, pain: "5 → 4", dates: "Aug 16 – Aug 30", pct: 100 },
  { name: "Shoulder Reset", points: 3, pain: "5 → 4", dates: "Jul 20 – Aug 2", pct: 43 },
  { name: "Neck Mobility", points: null, pain: null, dates: "Jun 27 – Jul 8", pct: 43 },
  { name: "Posture Starter", points: 9, pain: "4 → 2", dates: "May 18 – Jun 14", pct: 86 },
  { name: "Lower Back Care", points: 5, pain: "6 → 5", dates: "Apr 6 – Apr 26", pct: 64 },
  { name: "Desk Reset", points: 11, pain: "5 → 3", dates: "Feb 23 – Mar 22", pct: 96 },
  { name: "Neck Relief", points: null, pain: null, dates: "Jan 12 – Jan 20", pct: 21 },
  { name: "Shoulder Reset", points: 6, pain: "7 → 5", dates: "Nov 3 – Nov 30, 2025", pct: 82 },
];
const HISTORY_FIRST = 3, HISTORY_STEP = 5;
/* long histories: the latest 3, then "Show 5 more" until all are open, then "Show less" */
export function HistoryList() {
  const navigate = useNavigate();
  const [shown, setShown] = useState(HISTORY_FIRST);
  const left = HISTORY.length - shown;
  return (
    <>
    <ul className="grid gap-2">
      {HISTORY.slice(0, shown).map((h, i) => {
        const ok = h.pct >= 80;
        return (
          <li key={h.name + h.dates} className={i >= HISTORY_FIRST ? "ps-rise" : undefined}>
            <button onClick={() => navigate({ to: "/workout", search: { results: "back-basics" } })}
              aria-label={`${h.name}, ${h.pct}% completed${h.points != null ? `, +${h.points} points, pain ${h.pain}` : ", no final re-check"}, ${h.dates}`}
              className="group flex w-full items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3 pl-3 text-left transition hover:border-white/[0.14] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
              {/* completion ring with the % inside */}
              <span className="relative grid h-11 w-11 shrink-0 place-items-center" aria-hidden>
                <svg viewBox="0 0 44 44" className="absolute inset-0 h-full w-full -rotate-90">
                  <circle cx="22" cy="22" r="19" fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="3" />
                  <circle cx="22" cy="22" r="19" fill="none" stroke={`var(--color-${ok ? "success" : "warning"})`} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(h.pct / 100) * 119.4} 119.4`} />
                </svg>
                <span className={cn("text-[11px] font-semibold tabular-nums", ok ? "text-success" : "text-warning")}>{h.pct}%</span>
              </span>
              <span className="min-w-0 flex-1" aria-hidden>
                <span className="block truncate text-[14.5px] font-semibold">{h.name}</span>
                <span className="block truncate text-[12px] text-muted-foreground">{h.dates}</span>
              </span>
              {/* result: points gained + pain change, or a dash when there was no final re-check */}
              <span className="shrink-0 text-right" aria-hidden>
                {h.points != null ? (
                  <>
                    <span className="block text-[15px] font-semibold tabular-nums text-success">+{h.points}<span className="ml-0.5 text-[11px] font-medium text-success/70">pts</span></span>
                    <span className="block text-[11px] tabular-nums text-muted-foreground">pain {h.pain}</span>
                  </>
                ) : (
                  <>
                    <span className="block text-[15px] font-semibold text-muted-foreground">—</span>
                    <span className="block text-[11px] text-muted-foreground">No re-check</span>
                  </>
                )}
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </button>
          </li>
        );
      })}
    </ul>
    {HISTORY.length > HISTORY_FIRST && (
      <button onClick={() => setShown(left > 0 ? shown + Math.min(HISTORY_STEP, left) : HISTORY_FIRST)}
        className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-[13.5px] font-semibold text-primary transition hover:bg-primary/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
        {left > 0 ? <>Show {Math.min(HISTORY_STEP, left)} more<ChevronDown className="h-4 w-4" /></> : <>Show less<ChevronDown className="h-4 w-4 rotate-180" /></>}
      </button>
    )}
    </>
  );
}
