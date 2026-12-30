import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  AlarmClock, ArrowRight, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Dumbbell, Facebook, Twitter, Linkedin, MessageCircle, Send, Users, Eye, Info, Minus, Share2, Sparkles, FlaskConical, TrendingDown, TrendingUp, TriangleAlert, X,
  CalendarDays, Coffee, Armchair, Timer, Check, ScanLine, ChartColumnIncreasing, Lightbulb,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { primaryBtn, outlineBtn } from "@/components/CheckoutBits";

/* ============================================================================================
 * Posture Summary — the report after a monitoring session (ported from the revamp prototype).
 * Sections: score card · Posture Assessment (body map + joints) · Progress Overview · Smart Guidance
 * with the plan card, whose action depends on the plan state:
 *   none     → "Start this plan now"  (asks for a daily time, then the plan is running)
 *   running  → "Continue your plan"   (opens today's routine)
 *   started  → "Start today's routine" (right after starting a plan)
 *   done     → "Open plan"            (today's routine is finished: view the plan)
 * ========================================================================================== */

/* one body part in a before → now comparison (report Progress Overview, workout results) */
export type ProgressRow = {
  part: PartId; name: string; trend: Trend; text: string; care?: boolean; level?: [Level, Level];
  pains?: { name: string; from: string; to: string; level?: Level; trend: Trend }[];
  time?: { from: string; to: string; trend: Trend }; // single "Time in bad posture" line
  joints?: { name: string; from: string; to: string; trend: Trend }[];
};
export type Level = "Balanced" | "Slight" | "Moderate" | "Significant";
export type PartId = "head" | "shoulders" | "spine";
type Trend = "Better" | "Worse" | "Same";
type PlanState = "none" | "running" | "started" | "done";

type Scenario = {
  score: number;
  delta: number | null; // null = first session
  duration: string;
  focus: { title: string; pattern?: string; note?: string } | null;
  parts: Record<PartId, Level>;
  joints: { name: string; time: string; label: "Poor" | "Adjust"; part: PartId }[];
  progress?: {
    headline: string;
    checks?: number;
    rows: ProgressRow[];
  };
  aiTips: string[];
  habits: { k: string; v: string }[];
  advice: string[];
  plan: { state: PlanState; name: string; message: string; meta: string };
  /** plan card once "Start plan" is confirmed (text as in the revamp) */
  started?: { message: string; meta: string };
};

const NECK_ADVICE = ["Pain spreading to your elbow or hand", "Numbness in your hand or arm that stays"];

/* the three cases the client reviews */
export const SCENARIOS: Record<string, Scenario> = {
  /* 1 · first scan, all good */
  firstgood: {
    score: 91, delta: null, duration: "30 min", focus: null,
    parts: { head: "Balanced", shoulders: "Balanced", spine: "Balanced" }, joints: [],
    aiTips: [],
    habits: [{ k: "Posture", v: "Screen at eye level, feet flat." }, { k: "Sitting limit", v: "Stand up and move every 30–35 min." }],
    advice: ["Pain spreading down an arm or leg", "Numbness that stays"],
    plan: { state: "none", name: "Posture Care", message: "Your posture is on track. A light daily plan helps you keep it that way.", meta: "4 weeks · 4 exercises" },
    started: { message: "Keep going with Posture Care to keep your posture on track.", meta: "Week 1 of 4 · 4 exercises · 0 of 6 today" },
  },
  /* 2 · first scan, pain in one area and a sharp angle in another */
  painsharp: {
    score: 62, delta: null, duration: "30 min",
    focus: {
      title: "Your head & neck need the most care",
      pattern: "This may come from looking down at your screen or desk.",
      note: "You logged the most pain in your head & neck in the last 7 days (6/10). This check found no serious angles there, so keep an eye on how it feels. Your spine & torso did have some serious angles, see the details below.",
    },
    parts: { head: "Balanced", shoulders: "Balanced", spine: "Significant" },
    joints: [{ name: "Spine lean", time: "2 min 30 s", label: "Poor", part: "spine" }],
    aiTips: ["Keep your head back over your shoulders to ease your neck.", "Sit tall with weight on both hips to rest your lower back."],
    habits: [{ k: "Rest when in pain", v: "Rest 15–30 min." }, { k: "Posture", v: "Screen at eye level." }, { k: "Sitting limit", v: "Stand up and move every 30–35 min." }],
    advice: NECK_ADVICE,
    plan: { state: "none", name: "Neck Relief", message: "Short daily moves that ease neck strain and bring your head back over your shoulders.", meta: "4 weeks · 4 exercises" },
    started: { message: "Keep going with Neck Relief. It's built for your head & neck.", meta: "Week 1 of 4 · 4 exercises · 0 of 10 today" },
  },
  /* 3 · many moments: every area at a serious angle, with a plan running */
  manymoments: {
    score: 58, delta: -15, duration: "120 min",
    focus: { title: "Your head & neck need the most care", pattern: "This pattern may point to looking down at your screen or desk.", note: "Serious angles lasted 37 min here, longer than anywhere else." },
    parts: { head: "Significant", shoulders: "Significant", spine: "Significant" },
    joints: [
      { name: "Neck bend", time: "34 min 20 s", label: "Poor", part: "head" },
      { name: "Head forward", time: "2 min 40 s", label: "Poor", part: "head" },
      { name: "Spine lean", time: "1 min 30 s", label: "Poor", part: "spine" },
      { name: "Shoulder alignment", time: "30 s", label: "Poor", part: "shoulders" },
    ],
    progress: {
      headline: "All body parts harder than usual",
      rows: [
        { part: "head", name: "Head & neck", trend: "Worse", care: true, text: "Now Significant, with more time in bad posture (37 min). Keep an eye on it.", level: ["Moderate", "Significant"],
          joints: [{ name: "Head forward", from: "0 min", to: "2 min 40 s", trend: "Worse" }, { name: "Neck bend", from: "10 min 7 s", to: "34 min 20 s", trend: "Worse" }] },
        { part: "shoulders", name: "Shoulders & upper back", trend: "Worse", text: "Now Significant, with 30 s of shoulder alignment. Keep an eye on it.", level: ["Slight", "Significant"],
          joints: [{ name: "Shoulder alignment", from: "0 min", to: "30 s", trend: "Worse" }, { name: "Rounded shoulders", from: "39 s", to: "0 min", trend: "Better" }] },
        { part: "spine", name: "Spine & torso", trend: "Worse", text: "Now Significant, with more time in bad posture (1 min 30 s). Keep an eye on it.", level: ["Balanced", "Significant"],
          joints: [{ name: "Spine lean", from: "0 min", to: "1 min 30 s", trend: "Worse" }] },
      ],
    },
    aiTips: ["Keep your head back over your shoulders to ease your neck.", "Let your shoulders drop and stay level to relax your upper back.", "Sit tall with weight on both hips to rest your lower back."],
    habits: [{ k: "Rest when in pain", v: "Rest 15–30 min." }, { k: "Posture", v: "Screen at eye level." }, { k: "Sitting limit", v: "Stand up and move every 30–35 min." }],
    advice: NECK_ADVICE,
    plan: { state: "running", name: "Neck Relief", message: "Your head & neck had the most bad moments. Today's Neck Relief moves work right on that.", meta: "Week 3 of 6 · 5 exercises · 8 of 13 today" },
  },
  /* 4 · many moments, mostly better than usual (pain went up in one area) */
  manybetter: {
    score: 64, delta: 13, duration: "60 min",
    focus: { title: "Your spine & torso need the most care", pattern: "This pattern may point to leaning to one side as you sit.", note: "You logged the most pain in your lower back in the last 7 days (7/10), and this check found serious angles there for 31 min 40 s." },
    parts: { head: "Moderate", shoulders: "Moderate", spine: "Moderate" },
    joints: [
      { name: "Spine lean", time: "31 min 40 s", label: "Adjust", part: "spine" },
      { name: "Shoulder alignment", time: "31 min 40 s", label: "Adjust", part: "shoulders" },
      { name: "Head forward", time: "3 min", label: "Adjust", part: "head" },
    ],
    progress: {
      headline: "2 of 3 body parts better than usual", checks: 3,
      rows: [
        { part: "spine", name: "Spine & torso", trend: "Worse", care: true, text: "Better posture overall, but your lower back pain went up to 7/10. Go gently.", level: ["Significant", "Moderate"],
          pains: [{ name: "Lower back pain", from: "3/10", to: "7/10", level: "Significant", trend: "Worse" }],
          joints: [{ name: "Spine lean", from: "50 min", to: "31 min 40 s", trend: "Better" }] },
        { part: "head", name: "Head & neck", trend: "Better", text: "Now Moderate, with less time in bad posture and less pain. Great work.", level: ["Significant", "Moderate"],
          pains: [{ name: "Head & Neck pain", from: "7/10", to: "3/10", level: "Slight", trend: "Better" }],
          joints: [{ name: "Head forward", from: "15 min", to: "3 min", trend: "Better" }, { name: "Neck bend", from: "25 min", to: "0 min", trend: "Better" }] },
        { part: "shoulders", name: "Shoulders & upper back", trend: "Better", text: "Now Moderate, with less time in bad posture and less pain. Great work.", level: ["Significant", "Moderate"],
          pains: [{ name: "Right shoulder pain", from: "6/10", to: "2/10", level: "Slight", trend: "Better" }],
          joints: [{ name: "Shoulder alignment", from: "40 min", to: "31 min 40 s", trend: "Better" }, { name: "Rounded shoulders", from: "25 min", to: "0 min", trend: "Better" }] },
      ],
    },
    aiTips: ["Sit tall with weight on both hips to rest your lower back.", "Keep your head back over your shoulders to ease your neck.", "Let your shoulders drop and stay level to relax your upper back."],
    habits: [{ k: "Rest when in pain", v: "Rest 15–30 min." }, { k: "Posture", v: "Back against the chair, feet flat on the floor." }, { k: "Sitting limit", v: "Stand up and move every 30–35 min." }],
    advice: ["Pain spreading down your leg", "Numbness or weakness in your leg or foot"],
    plan: { state: "running", name: "Neck Relief", message: "Neck Relief is working: your head & neck are better. Your lower back pain is noted for your next plan.", meta: "Week 3 of 6 · 5 exercises · 8 of 13 today" },
  },
};

/* where each label sits and where its pointer lands on the 100×183 figure (container 320×190, figure at x 110) */
const POINTERS: { p: PartId; side: "left" | "right"; top: number; line: string; dot: [number, number] }[] = [
  { p: "head", side: "left", top: 6, line: "100,14 140,14 158,28", dot: [158, 28] },
  { p: "shoulders", side: "right", top: 58, line: "222,66 212,66 196,78", dot: [196, 78] },
  { p: "spine", side: "left", top: 108, line: "100,116 140,116 158,110", dot: [158, 110] },
];

export const PART_LABEL: Record<PartId, string> = { head: "Head & Neck", shoulders: "Shoulders & Upper Back", spine: "Spine & Torso" };

/* score bands, same scale as the body-part pages */
export function band(score: number): { label: Level; tone: string; Icon: typeof Eye } {
  if (score >= 90) return { label: "Balanced", tone: "success", Icon: CircleCheck };
  if (score >= 75) return { label: "Slight", tone: "primary", Icon: Info };
  if (score >= 50) return { label: "Moderate", tone: "warning", Icon: Eye };
  return { label: "Significant", tone: "destructive", Icon: TriangleAlert };
}
export const toneCls: Record<string, string> = {
  success: "bg-success/15 border-success/30 text-success",
  primary: "bg-primary/15 border-primary/30 text-primary",
  warning: "bg-warning/15 border-warning/30 text-warning",
  destructive: "bg-destructive/15 border-destructive/30 text-destructive",
};
export const levelTone: Record<Level, string> = { Balanced: "success", Slight: "primary", Moderate: "warning", Significant: "destructive" };

/* ---------- segmented score gauge: 20 rounded bars over a half circle (slimmer than the revamp's) ---------- */
export function Gauge({ score, tone, unit = "/100", caption = "Average Score", width = 180 }: { score: number; tone: string; unit?: string; caption?: React.ReactNode; width?: number }) {
  const n = 20, lit = Math.round((score / 100) * n);
  return (
    <div className="relative mx-auto" role="img" aria-label={`Average Score ${score} of 100`} style={{ width, maxWidth: "100%" }}>
      <svg viewBox="0 0 240 134" className="block h-auto w-full" aria-hidden>
        {Array.from({ length: n }, (_, i) => {
          const a = -90 + (i * 180) / (n - 1), r = (a * Math.PI) / 180;
          const cx = 120 + 98 * Math.sin(r), cy = 122 - 98 * Math.cos(r);
          return <rect key={i} x={cx - 4} y={cy - 13} width={8} height={26} rx={4} transform={`rotate(${a} ${cx} ${cy})`}
            className={i < lit ? "ps-bar" : undefined} style={i < lit ? { animationDelay: `${120 + i * 35}ms` } : undefined}
            fill={i < lit ? `var(--color-${tone})` : "rgb(255 255 255 / 0.13)"} />;
        })}
      </svg>
      <div className="ps-rise absolute inset-x-0 bottom-0 text-center leading-none" style={{ animationDelay: "150ms" }} aria-hidden>
        <div className="font-light tracking-tight tabular-nums" style={{ fontSize: 44 }}><CountUp to={score} />{unit && <span className="text-white/55" style={{ fontSize: 18 }}>{unit}</span>}</div>
        {caption && <div className="mt-1 font-semibold text-white/75" style={{ fontSize: 11 }}>{caption}</div>}
      </div>
    </div>
  );
}

/* number that counts up from 0 (shown at once when motion is reduced) */
export function CountUp({ to, ms = 900 }: { to: number; ms?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(to); return; }
    let raf = 0; const t0 = performance.now();
    const step = (t: number) => { const k = Math.min(1, (t - t0) / ms); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return <>{v}</>;
}

/* ---------- body silhouette with the three monitored areas coloured by level ---------- */
export const BODY = "M165.067 359.723C135.577 359.723 102.059 355.274 100.504 353.663L100.074 353.22V352.57C100.889 327 105.658 307.121 108.22 296.435C108.783 294.07 109.242 292.193 109.479 290.951C110.753 284.152 112.131 266.653 112.93 252.331C113.479 242.354 110.427 227.456 107.48 213.045C106.813 209.779 106.147 206.572 105.554 203.483C105.495 203.187 105.436 202.906 105.391 202.611C105.08 203.157 104.68 203.675 104.192 204.177C103.846 204.522 97.0624 204.704 83.8407 204.724C79.1454 204.724 74.7168 204.724 72.0359 204.754C70.9546 204.754 69.9623 204.281 69.2809 203.453C68.6144 202.625 68.3478 201.561 68.57 200.527C69.9178 194.171 71.7989 183.736 71.7248 181.844C71.4879 176.494 71.7248 160.325 71.7248 159.645C73.0727 130.424 89.7505 125.089 104.473 120.374C120.396 115.275 139.517 105.564 142.035 103.347C144.375 101.293 144.435 97.5682 144.538 91.4049V90.9172C144.627 86.0693 142.983 80.7485 141.235 75.1025C140.732 73.4619 140.213 71.7769 139.71 70.0624C135.237 68.8357 133.059 61.2831 132.467 58.8443C132.067 57.2185 130.26 49.0156 133.459 47.2567C134.052 46.9316 134.629 46.7099 135.192 46.6064C135.059 44.9362 134.985 43.3104 134.97 41.7142L134.822 41.4481V41.0639C134.703 32.314 136.229 24.9979 139.369 19.2928C147.056 5.23686 160.89 3.64061 164.949 3.49281C165.26 3.49281 165.511 3.47803 165.674 3.47803C165.852 3.47803 167.526 3.47803 167.526 3.47803C169.377 3.47803 185.448 3.92143 193.875 19.2632C195.105 21.495 196.097 24.0519 196.853 26.8602C198.423 32.4471 198.926 39.0981 198.349 46.6212C198.808 46.7394 199.296 46.9316 199.785 47.2124C202.333 48.6165 201.74 54.0112 201.148 57.1003C200.156 62.3177 197.697 68.5105 193.875 69.8999C193.372 71.6735 192.839 73.388 192.32 75.0729C190.573 80.7041 188.928 86.0397 189.017 90.8876V91.3754C189.136 97.5535 189.195 101.278 191.52 103.318C194.038 105.535 213.16 115.245 229.082 120.344C243.805 125.059 260.483 130.41 261.831 159.571C261.831 160.31 262.068 176.479 261.831 181.83C261.757 183.396 262.497 187.017 263.416 191.614L264.171 195.398C264.289 196.004 264.482 196.831 264.689 197.689C265.593 201.458 265.785 202.374 265.149 203.157L264.704 203.719L263.934 203.749C263.815 203.749 263.045 203.763 261.846 203.793C256.721 203.911 244.709 204.162 236.992 204.162C229.823 204.162 229.082 204.162 228.845 202.655C228.742 201.975 228.623 201.339 228.49 200.748C228.342 201.679 228.164 202.581 228.001 203.483C227.394 206.572 226.742 209.779 226.076 213.045C223.113 227.456 220.062 242.354 220.625 252.331C221.425 266.653 222.802 284.152 224.076 290.951C224.313 292.193 224.757 294.055 225.32 296.405C227.868 307.017 232.622 326.763 233.407 352.437V353.057L232.978 353.53C231.245 355.319 194.024 359.708 165.245 359.723H165.097H165.067Z";
const HIPS = "M124.557 287.98C120.01 289.695 109.924 293.848 108.991 298.844C107.717 305.628 102.533 321.265 101.555 352.599C101.54 353.249 132.615 358.245 165.215 358.23C197.815 358.216 231.926 353.19 231.897 352.451C230.949 320.999 225.735 306.19 224.461 299.376C223.558 294.587 214.567 290.478 209.442 288.246C189.328 279.452 145.782 279.999 124.572 287.966L124.557 287.98Z";
export const PART_PATH: Record<PartId, string> = {
  head: "M214.122 115.984C203.458 111.402 192.468 106.111 190.528 104.426C187.639 101.884 187.639 97.7308 187.521 90.9172C187.402 84.1479 190.365 76.9352 192.675 68.6879C198.615 67.9193 202.051 50.1684 199.059 48.513C198.082 47.9809 197.326 47.8775 196.734 48.0105C197.385 41.2116 197.282 33.8659 195.416 27.2444C194.734 24.7023 193.816 22.2488 192.572 19.9726C184.544 5.35508 169.392 4.94124 167.525 4.95602C167.407 4.95602 167.333 4.95602 167.333 4.95602H165.867C165.867 4.95602 165.541 4.95602 164.993 4.95602C161.453 5.08904 148.033 6.49315 140.643 19.9578C137.251 26.1507 136.184 33.659 136.273 40.9899C136.318 41.0786 136.377 41.1525 136.421 41.2264C136.436 43.5469 136.569 45.8378 136.792 48.0844C136.169 47.8331 135.31 47.8479 134.155 48.4835C131.119 50.1536 134.718 68.5253 140.85 68.6879C143.16 76.9056 146.108 84.1183 145.989 90.8728C145.871 97.6865 145.871 101.84 142.983 104.382C141.161 105.978 129.756 111.609 119.862 115.94C118.04 116.738 128.053 117.3 141.22 118.97C149.115 119.975 154.284 119.192 163.408 122.547C166.029 123.507 170.043 123.847 173.05 122.266C177.064 120.152 182.604 118.674 190.128 118.822C201.088 119.044 215.544 116.561 214.108 115.94L214.122 115.984Z",
  shoulders: "M260.335 181.756C259.372 176.465 260.335 159.63 260.335 159.63C259.061 132.139 244.472 126.818 228.623 121.749C223.143 119.99 217.263 117.684 211.782 115.319C201.385 110.826 133.163 110.294 123.521 114.551C122.262 115.097 120.988 115.659 119.684 116.206C114.811 118.26 109.701 120.211 104.917 121.749C89.0542 126.833 74.4797 132.139 73.2059 159.63C73.2059 159.63 73.7391 176.405 73.2059 181.756C72.1691 192.22 104.74 190.816 106.117 184.594L114.589 188.584C126.246 192.294 138.599 193.373 150.715 191.732L167.007 189.545L183.33 192.235C195.623 194.26 208.213 193.491 220.166 189.974L227.083 184.86C230.489 194.127 261.964 190.58 260.335 181.756Z",
  spine: "M152.122 119.561C152.122 119.561 158.639 221.544 158.224 246.286C157.943 263.386 154.877 276.762 153.01 283.399C152.359 285.704 154.092 287.98 156.506 287.98H176.886C179.241 287.98 180.974 285.793 180.412 283.502C178.708 276.688 175.79 262.692 175.509 245.872C175.094 221.943 184.189 119.857 184.189 119.857C184.189 119.857 181.745 119.768 178.545 120.448C175.346 121.128 171.273 122.946 167.111 122.99C163.349 123.034 159.912 121.349 156.98 120.522C155.054 119.975 153.307 119.886 152.151 119.561H152.122Z",
};
const GRAD: Record<Level, [string, string, string]> = {
  Balanced: ["good", "#4FDB7B", "#16A34A"], Slight: ["mild", "#8FD0FF", "#3B9CF0"], Moderate: ["moderate", "#FFDA75", "#FFAE18"], Significant: ["severe", "#FF7575", "#DC2626"],
};

function BodyFigure({ parts, onPart, hot, onHot }: { parts: Record<PartId, Level>; onPart: (p: PartId) => void; hot?: PartId | null; onHot?: (p: PartId | null) => void }) {
  const id = useId().replace(/:/g, "");
  const order: PartId[] = ["shoulders", "head", "spine"]; // shoulders first so head and spine sit on top
  return (
    <svg viewBox="67 2 200 366" width={120} height={220} aria-hidden className="block overflow-visible">
      <defs>
        {Object.values(GRAD).map(([k, a, b]) => (
          <linearGradient key={k} id={`${id}-g-${k}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        ))}
        <linearGradient id={`${id}-g-none`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#EDEDED" /><stop offset="1" stopColor="#CDCDCD" /></linearGradient>
        <pattern id={`${id}-p-moderate`} width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.2" fill="rgb(0 0 0 / 0.28)" /></pattern>
        <pattern id={`${id}-p-severe`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="6" fill="rgb(0 0 0 / 0.22)" /></pattern>
      </defs>
      <path d={BODY} fill="#EFF6FF" stroke="#DBDBDB" strokeWidth={2.4} />
      <path d={HIPS} fill={`url(#${id}-g-none)`} />
      {order.map((p) => {
        const lv = parts[p], k = GRAD[lv][0];
        return (
          <g key={p} className="ps-fill cursor-pointer" style={{ animationDelay: `${250 + order.indexOf(p) * 120}ms` }} onClick={() => onPart(p)}
            onMouseEnter={() => onHot?.(p)} onMouseLeave={() => onHot?.(null)}>
            <path d={PART_PATH[p]} fill={`url(#${id}-g-${k})`} stroke={hot === p ? "white" : "transparent"} strokeWidth={3} className="transition-[stroke] duration-200" style={{ filter: hot === p ? "brightness(1.12)" : undefined }} />
            {(lv === "Moderate" || lv === "Significant") && <path d={PART_PATH[p]} fill={`url(#${id}-p-${lv === "Moderate" ? "moderate" : "severe"})`} />}
          </g>
        );
      })}
    </svg>
  );
}

export function LevelTag({ level, flip }: { level: Level; flip?: boolean }) {
  const Icon = level === "Balanced" ? CircleCheck : level === "Slight" ? Info : level === "Moderate" ? Eye : TriangleAlert;
  return <span className={cn("inline-flex items-center gap-1 text-xs font-bold", `text-${levelTone[level]}`, flip && "flex-row-reverse")}><Icon className="h-3.5 w-3.5" />{level}</span>;
}
export function TrendTag({ t, vs }: { t: Trend; vs?: string }) {
  const Icon = t === "Better" ? TrendingUp : t === "Worse" ? TrendingDown : Minus;
  return <span className={cn("inline-flex items-center justify-end gap-1 whitespace-nowrap text-xs font-bold", t === "Better" ? "text-success" : t === "Worse" ? "text-warning" : "text-muted-foreground")}><Icon className="h-3.5 w-3.5 shrink-0" />{t}{vs && t !== "Same" ? ` ${vs}` : vs && t === "Same" ? " as usual" : ""}</span>;
}

export const Card = ({ title, icon: Icon, aside, children, className }: { title?: string; icon?: LucideIcon; aside?: React.ReactNode; children: React.ReactNode; className?: string }) => (
  <section className={cn("ps-rise glass-card relative overflow-hidden px-4 pb-4 pt-3", className)}>
    {/* faint corner glow ties the card to its icon */}
    <div aria-hidden className="pointer-events-none absolute -left-16 -top-16 h-36 w-36 rounded-full bg-primary/[0.10] blur-3xl" />
    {title && (
      <h2 className="relative -mx-4 mb-3.5 flex items-center gap-2.5 border-b border-border px-4 pb-2.5 text-[15px] font-semibold text-foreground/90">
        {Icon && <Icon className="h-[17px] w-[17px] shrink-0 text-primary" strokeWidth={2.2} aria-hidden />}
        <span className="min-w-0 flex-1 truncate">{title}</span>
        {aside && <span className="shrink-0 text-[12px] font-normal">{aside}</span>}
      </h2>
    )}
    <div className="relative">{children}</div>
  </section>
);

/* small icon tile used beside labels and list items */
export const Tile = ({ icon: Icon, tone = "primary", className }: { icon: LucideIcon; tone?: string; className?: string }) => (
  <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", tone === "secondary" ? "bg-secondary/[0.13] text-secondary" : "bg-primary/[0.13] text-primary", className)}><Icon className="h-3.5 w-3.5" /></span>
);

export const HABIT_ICON: Record<string, LucideIcon> = { "Rest when in pain": Coffee, Posture: Armchair, "Sitting limit": Timer };
const trendBar = (t: Trend) => (t === "Better" ? "bg-success" : t === "Worse" ? "bg-warning" : "bg-white/20");

const SHARE = [
  { label: "Facebook", Icon: Facebook, tone: "text-[#4C8DFF]" },
  { label: "X", Icon: Twitter, tone: "text-[#5AB3FF]" },
  { label: "LinkedIn", Icon: Linkedin, tone: "text-[#3B9CF0]" },
  { label: "WhatsApp", Icon: MessageCircle, tone: "text-success" },
  { label: "Telegram", Icon: Send, tone: "text-[#5AB3FF]" },
  { label: "Community", Icon: Users, tone: "text-primary" },
];

const DAYS = [["M", "Monday", "Mon"], ["T", "Tuesday", "Tue"], ["W", "Wednesday", "Wed"], ["T", "Thursday", "Thu"], ["F", "Friday", "Fri"], ["S", "Saturday", "Sat"], ["S", "Sunday", "Sun"]] as const;
type Repeat = "daily" | "weekdays" | "custom";
const REPEATS: [Repeat, string][] = [["daily", "Every day"], ["weekdays", "Weekdays"], ["custom", "Custom"]];
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const fmtDate = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/* "Every day" · "Weekdays" · "Weekends" · "Mon, Wed, Fri" · "4 days a week" */
function daysLabel(on: boolean[]) {
  const n = on.filter(Boolean).length, key = on.map(Number).join("");
  if (n === 7) return "Every day";
  if (key === "1111100") return "Weekdays";
  if (key === "0000011") return "Weekends";
  if (n === 0) return "No days";
  return n <= 3 ? DAYS.filter((_, i) => on[i]).map((d) => d[2]).join(", ") : `${n} days a week`;
}

export function PostureSummary({ scenario = "painsharp", onClose }: { scenario?: string; onClose: () => void }) {
  const s = SCENARIOS[scenario] ?? SCENARIOS.painsharp;
  const navigate = useNavigate();
  const b = band(s.score);
  const [plan, setPlan] = useState(s.plan);
  const [askTime, setAskTime] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  // only the AI-written parts (workplace tips, the plan's one-line reason) wait for the AI answer (demo: ~2.2s);
  // everything that comes from data — plan name, week, progress, the button — shows at once
  const [aiReady, setAiReady] = useState(false);
  useEffect(() => { setAiReady(false); const t = setTimeout(() => setAiReady(true), 2200); return () => clearTimeout(t); }, [scenario]);

  const startPlan = () => setPlan({ state: "started", name: plan.name, message: s.started?.message ?? plan.message, meta: s.started?.meta ?? plan.meta });
  const cta = {
    none: { label: "Start this plan now", run: () => setAskTime(true) },
    started: { label: "Start today's routine", run: () => navigate({ to: "/workout", search: { session: "Chin Tucks" } }) },
    running: { label: "Continue your plan", run: () => navigate({ to: "/workout", search: { session: "Chin Tucks" } }) },
    done: { label: "Open plan", run: () => navigate({ to: "/workout", search: { view: "program" } }) },
  }[plan.state];


  return (
    <div className="mx-auto w-full max-w-md space-y-4 fold:max-w-none land:grid land:grid-cols-2 hinge-split land:items-start land:gap-x-6 land:gap-y-4 land:space-y-0">
      {/* header */}
      <div className="space-y-3 land:col-span-2">
        <div className="page-head !border-b-0 relative grid grid-cols-[40px_1fr_40px] items-center gap-2 pb-0 pt-2 desk:flex desk:gap-4 desk:py-4">
          <button aria-label="Back" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card transition hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"><ChevronLeft className="h-4 w-4" /></button>
          {/* who it's shared with sits under the title, as part of the header */}
          <div className="min-w-0 text-center desk:flex desk:flex-1 desk:items-center desk:gap-3 desk:text-left">
            <h1 className="truncate text-[19px] font-bold leading-tight tracking-tight desk:text-[22px] desk:font-semibold desk:tracking-[-0.01em]">Posture Summary</h1>
            <p className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-[11.5px] text-muted-foreground desk:mt-0 desk:shrink-0 desk:gap-1.5 desk:rounded-full desk:border desk:border-white/[0.08] desk:bg-white/[0.03] desk:px-2.5 desk:py-1 desk:text-[12px]"><Info className="h-3 w-3 shrink-0" /><span className="truncate">Shared with <b className="font-semibold text-foreground/90">Acme Corp</b></span></p>
          </div>
          {s.progress && <PrototypeOption className="absolute right-14 top-1/2 hidden -translate-y-1/2 land:inline-flex desk:static desk:translate-y-0" />}
          <button aria-label="Share" onClick={() => setShareOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card transition hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"><Share2 className="h-4 w-4" /></button>
        </div>
        {s.progress && <div className="flex justify-center land:hidden"><PrototypeOption /></div>}
      </div>

      <div className="space-y-4">
        {/* score */}
        <section className="glass-card relative grid gap-3 overflow-hidden px-4 pb-4 pt-3" aria-label="Posture score">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5"><div className="grid gap-0.5"><b className="text-base font-semibold leading-tight">Dec 04, 2026</b><span className="text-xs text-muted-foreground">16:30</span></div></div>
            <div className="flex shrink-0 items-center gap-2.5"><div className="grid justify-items-end gap-0.5 text-right"><b className="text-base font-semibold leading-tight tabular-nums">{s.duration}</b><span className="text-xs text-muted-foreground">Duration</span></div></div>
          </div>
          <div className="relative grid justify-items-center gap-2 border-t border-border pt-3">
            <div aria-hidden className="pointer-events-none absolute left-1/2 top-6 h-28 w-48 -translate-x-1/2 rounded-full opacity-[0.22] blur-3xl" style={{ background: `var(--color-${b.tone})` }} />
            <Gauge score={s.score} tone={b.tone} />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className={cn("inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 text-[11px] font-semibold", toneCls[b.tone])}><b.Icon className="h-3 w-3" />{b.label}</span>
              {s.delta === null
                ? <span className="inline-flex h-6 items-center gap-1 rounded-full bg-primary/15 px-2 text-[11px] font-semibold text-primary"><Sparkles className="h-3 w-3" />Your first session</span>
                : <span className={cn("inline-flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-semibold", s.delta < 0 ? "bg-destructive/15 text-destructive" : "bg-success/15 text-success")}>
                    {s.delta < 0 ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}{s.delta < 0 ? "−" : "+"}{Math.abs(s.delta)} vs your last session
                  </span>}
            </div>
          </div>
          <p className="rounded-xl border border-dashed border-white/25 px-4 py-2.5 text-center text-xs leading-relaxed text-muted-foreground">
            For wellness and habit awareness only. Based on{" "}
            <a href="https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline-offset-2 hover:underline">MediaPipe Pose</a> and{" "}
            <a href="https://en.wikipedia.org/wiki/Photogrammetry" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline-offset-2 hover:underline">Digital Photogrammetry</a> research.
          </p>
        </section>

        {/* assessment */}
        <Card title="Posture Assessment" icon={ScanLine}>
          {/* summary */}
          <div className="grid gap-1">
            {s.focus ? (<>
              <b className="flex items-start gap-2 text-[14px] font-medium leading-snug text-foreground/90"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />{s.focus.title}</b>
              {s.focus.pattern && <p className="text-[13px] leading-relaxed text-muted-foreground">{s.focus.pattern}</p>}
              {s.focus.note && <p className="text-[13px] leading-relaxed text-foreground/85">{s.focus.note}</p>}
            </>) : (
              <span className="flex items-center gap-2 text-[14px] font-medium text-foreground/90"><CircleCheck className="h-4 w-4 shrink-0 text-success" />No body part needs care this time. Nice work!</span>
            )}
          </div>

          <BodyMap parts={s.parts} className="mt-3" from="session" />

          {s.joints.length ? (
            <div className="mt-4 grid gap-1 border-t border-border pt-3">
              <b className="flex items-center gap-1.5 text-sm font-semibold">Joints at serious angles</b>
              <ul className="divide-y divide-border">
                {s.joints.map((j) => (
                  <li key={j.name} className="flex min-h-11 items-center gap-2.5 py-1.5 text-sm">
                      <span className="min-w-0 flex-1">{j.name}</span>
                      <span className="shrink-0 text-[13px] tabular-nums text-muted-foreground">{j.time}</span>
                      {/* small status chip: tinted, no outline — same family as the score badges */}
                      <span className={cn("inline-flex h-[22px] w-[62px] shrink-0 items-center justify-center gap-1 rounded-full text-[11px] font-semibold",
                        j.label === "Poor" ? "bg-destructive/[0.14] text-destructive" : "bg-warning/[0.14] text-warning")}>
                        {j.label === "Poor" ? <TriangleAlert className="h-3 w-3" /> : <Eye className="h-3 w-3" />}{j.label}
                      </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : <p className="mt-4 border-t border-border pt-3 text-[13px] text-muted-foreground">No joint lowered your score this time.</p>}
        </Card>
      </div>

      <div className="space-y-4">
        {/* progress (only once there is history) */}
        {s.progress && (
          <Card title="Progress Overview" icon={ChartColumnIncreasing}>
            <div className="grid gap-3">
              <div className="grid gap-2">
                <div className="grid gap-0.5"><b className="text-base font-semibold">{s.progress.headline}</b><span className="text-sm text-muted-foreground">Compared with your last 30 days ({s.progress.checks ?? 7} checks).</span></div>
                <TrendStrip rows={s.progress.rows} />
              </div>
              <ProgressRows rows={s.progress.rows} levels={s.parts} vs="than usual" />
            </div>
          </Card>
        )}

        {/* guidance + plan */}
        <Card title="Smart Guidance" icon={Lightbulb}>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">Daily habits</span>
              <ul className="grid gap-2.5 text-[13.5px]">{s.habits.map((h) => <li key={h.k} className="flex items-start gap-2.5"><Tile icon={HABIT_ICON[h.k] ?? Check} tone="secondary" /><span className="flex-1 pt-[3px] leading-relaxed"><span className="font-semibold">{h.k}:</span> <span className="text-foreground/75">{h.v}</span></span></li>)}</ul>
            </div>
            <details className="group rounded-xl border border-destructive/25 bg-destructive/[0.08]">
              <summary className="flex h-9 cursor-pointer list-none items-center gap-1.5 rounded-xl px-3 text-[12.5px] font-semibold text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/50 [&::-webkit-details-marker]:hidden">
                <TriangleAlert className="h-3.5 w-3.5 shrink-0" /><span className="min-w-0 flex-1 truncate">When to seek professional advice</span><ChevronDown className="h-3.5 w-3.5 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <ul className="-mt-1 grid gap-0 px-3 pb-2 text-[12.5px] leading-[1.45] text-foreground/85">{s.advice.map((a) => <li key={a}>• {a}</li>)}</ul>
            </details>
            {s.aiTips.length > 0 && (
              <div className="grid gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">Workplace{!aiReady && <AiStatus />}</span>
                {!aiReady ? <AiLoading lines={s.aiTips.length} boxed /> :
                <ul className="grid gap-2 rounded-xl border border-primary/15 bg-gradient-to-br from-primary/[0.08] to-transparent p-3 text-[13.5px]">{s.aiTips.map((t, i) => <li key={t} className="ps-rise flex items-start gap-2.5" style={{ animationDelay: `${i * 260}ms` }}><span className="ps-pop mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary" style={{ animationDelay: `${i * 260 + 120}ms` }} aria-hidden><Check className="h-3 w-3" strokeWidth={3} /></span><span className="flex-1 leading-relaxed text-foreground/85">{t}</span></li>)}</ul>}
              </div>
            )}
            <div className="grid gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">Workout Plan</span>
              {/* plan card: what the plan is, how far today, the one action — all from data, shown at once; only the reason line waits for the AI */}
              <div className="ps-rise relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/[0.12] via-white/[0.02] to-secondary/[0.08] p-3.5">
                <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-primary/20 blur-3xl" />
                <div className="relative flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white shadow-[0_8px_20px_-10px] shadow-primary"><Dumbbell className="h-[18px] w-[18px]" /></span>
                  <div className="min-w-0 flex-1">
                    <b className="block truncate text-[15px] font-semibold">{plan.name}</b>
                    <span className="block text-[12px] leading-snug text-muted-foreground">{plan.meta}</span>
                  </div>
                </div>
                {(() => {
                  const m = plan.meta.match(/(\d+) of (\d+) today/);
                  if (!m) return null;
                  const pct = Math.round((+m[1] / +m[2]) * 100);
                  return (
                    <div className="relative mt-3 h-1 overflow-hidden rounded-full bg-white/[0.08]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-[width] duration-700" style={{ width: `${pct}%` }} />
                    </div>
                  );
                })()}
                {aiReady ? <p className="ps-rise relative mt-3 text-[13px] leading-relaxed text-foreground/85">{plan.message}</p> : <AiLoading lines={2} className="mt-3 min-h-[42.5px] content-center gap-2.5" />}
                <button onClick={cta.run} className={cn(primaryBtn, "relative mt-3 flex h-11 w-full flex-none items-center justify-center gap-1.5 rounded-full text-sm")}>
                  {cta.label}<ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <StartPlanDialog open={askTime} onOpenChange={setAskTime} planName={plan.name} onStart={startPlan} />

      {/* share — same targets as the revamp */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="max-w-[420px] rounded-[24px] border-white/[0.08] bg-[#0e1524]">
          <DialogTitle>Share posture summary</DialogTitle>
          <DialogDescription>Choose where you'd like to share.</DialogDescription>
          <div className="mt-2 grid grid-cols-3 gap-2.5">
            {SHARE.map(({ label, Icon, tone }) => (
              <button key={label} onClick={() => { setShareOpen(false); if (label === "Community") navigate({ to: "/community" }); }}
                className="flex flex-col items-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.02] py-4 text-[12.5px] font-medium transition hover:border-white/20 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
                <Icon className={cn("h-5 w-5", tone)} />{label}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* "10 min 7 s" / "30 s" / "0 min" → seconds */

/* level + joint time, before → now */
function Compare({ r }: { r: NonNullable<Scenario["progress"]>["rows"][number] }) {
  if (!r.level) return null;
  const [from, to] = r.level;
  return (
    <div className="grid gap-2.5 border-t border-white/[0.08] pt-3">
      {/* level: before chip → now chip (tinted by level) */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-[12.5px] text-muted-foreground">Level</span>
        <span className="flex items-center gap-1.5 text-[12px] font-semibold">
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-muted-foreground">{from}</span>
          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/60" aria-label="to" />
          <span className={cn("rounded-full border px-2.5 py-0.5", toneCls[levelTone[to]])}>{to}</span>
        </span>
      </div>
      {/* logged pain, laid out like the time rows below: a small section label, then area · before → now, level chip, trend */}
      {r.pains && r.pains.length > 0 && (
        <div className="grid gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground/70">Pain you logged</span>
          {r.pains.map((pn) => {
            const Icon = pn.trend === "Better" ? TrendingUp : pn.trend === "Worse" ? TrendingDown : Minus;
            const tone = pn.trend === "Better" ? "text-success" : pn.trend === "Worse" ? "text-warning" : "text-muted-foreground";
            return (
              <div key={pn.name} className="flex items-center justify-between gap-3 text-[13px]">
                <span className="min-w-0 truncate text-foreground/85">{pn.name.replace(/\s+pain$/i, "")}</span>
                <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap tabular-nums">
                  <span className="text-muted-foreground/70">{pn.from}</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground/50" aria-label="to" />
                  <b className="font-semibold text-foreground">{pn.to}</b>
                  {pn.level && <span className={cn("rounded-full border px-1.5 py-px text-[10.5px] font-semibold leading-tight", toneCls[levelTone[pn.level]])}>{pn.level}</span>}
                  <Icon className={cn("h-3.5 w-3.5", tone)} aria-hidden />
                  <span className="sr-only">{pn.trend}</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
      {/* time in bad posture for the whole area */}
      {r.time && (() => {
        const t = r.time; const Icon = t.trend === "Better" ? TrendingUp : t.trend === "Worse" ? TrendingDown : Minus;
        const tone = t.trend === "Better" ? "text-success" : t.trend === "Worse" ? "text-warning" : "text-muted-foreground";
        return (
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[13px]">
            <span className="whitespace-nowrap text-[12.5px] text-muted-foreground">Time in bad posture</span>
            <span className="ml-auto flex items-center gap-1.5 whitespace-nowrap tabular-nums">
              <span className="text-muted-foreground/70">{t.from}</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground/50" aria-label="to" />
              <b className="font-semibold text-foreground">{t.to}</b>
              <Icon className={cn("ml-0.5 h-3.5 w-3.5 self-center", tone)} aria-hidden />
              <span className="sr-only">{t.trend}</span>
            </span>
          </div>
        );
      })()}
      {/* joints: one shared caption, then name + before → now */}
      {r.joints && r.joints.length > 0 && (
        <div className="grid gap-2.5 pt-0.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground/70">Time in bad posture</span>
          <ul className="grid gap-2">
            {r.joints.map((jt) => {
              const Icon = jt.trend === "Better" ? TrendingUp : jt.trend === "Worse" ? TrendingDown : Minus;
              const tone = jt.trend === "Better" ? "text-success" : jt.trend === "Worse" ? "text-warning" : "text-muted-foreground";
              return (
                <li key={jt.name} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[13px]">
                  <span className="whitespace-nowrap font-medium text-foreground/85">{jt.name}</span>
                  <span className="ml-auto flex items-center gap-1.5 whitespace-nowrap tabular-nums">
                    <span className="text-muted-foreground/70">{jt.from}</span>
                    <ArrowRight className="h-3 w-3 text-muted-foreground/50" aria-label="to" />
                    <b className="font-semibold text-foreground">{jt.to}</b>
                    <Icon className={cn("ml-0.5 h-3.5 w-3.5 self-center", tone)} aria-hidden />
                    <span className="sr-only">{jt.trend}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

/* hour : minute wheel in the app's own style (the browser's time popup can't be themed).
   Neighbouring values sit faded above/below the current one and step it when tapped; arrow keys work too. Hours ±1, minutes ±5. */
function TimeSpinner({ value, onChange, custom, labelledBy }: { value: string; onChange: (v: string) => void; custom: boolean; labelledBy: string }) {
  const [h, m] = value.split(":").map(Number);
  const pad = (n: number) => String(n).padStart(2, "0");
  const set = (nh: number, nm: number) => onChange(`${pad((nh + 24) % 24)}:${pad((nm + 60) % 60)}`);
  const m5 = Math.round(m / 5) * 5;
  return (
    <div role="group" aria-labelledby={labelledBy}
      className="relative mt-2 flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-b from-white/[0.05] to-white/[0.015] py-1 shadow-[inset_0_1px_0_rgba(255,255,255,.06)] ring-1 ring-inset ring-white/[0.06]">
      {/* selection band across both columns */}
      <div aria-hidden className={cn("pointer-events-none absolute inset-x-4 top-1/2 h-14 -translate-y-1/2 rounded-xl transition-colors",
        custom ? "bg-primary/[0.12] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--color-primary)_35%,transparent)]" : "bg-white/[0.05]")} />
      <TimeSeg custom={custom} label="Hour" v={h} prev={(h + 23) % 24} next={(h + 1) % 24} step={(d) => set(h + d, m)} />
      <span className={cn("relative pb-1 text-[28px] font-semibold transition-colors", custom ? "text-primary/70" : "text-muted-foreground/50")} aria-hidden>:</span>
      <TimeSeg custom={custom} label="Minute" v={m} prev={(m5 + 55) % 60} next={(m5 + 5) % 60} step={(d) => set(h, m5 + d * 5)} />
    </div>
  );
}

function TimeSeg({ label, v, prev, next, step, custom }: { label: string; v: number; prev: number; next: number; step: (d: number) => void; custom: boolean }) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const ghost = "flex h-11 w-[84px] items-center justify-center rounded-lg text-[18px] font-medium tabular-nums text-muted-foreground/45 transition hover:bg-white/[0.04] hover:text-foreground/80 active:scale-95";
  return (
    <div className="relative grid justify-items-center [mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_70%,transparent)]">
      <button type="button" tabIndex={-1} aria-hidden onClick={() => step(-1)} className={ghost}>{pad(prev)}</button>
      <div role="spinbutton" tabIndex={0} aria-label={label} aria-valuenow={v} aria-valuetext={pad(v)}
        onKeyDown={(e) => { if (e.key === "ArrowUp") { e.preventDefault(); step(1); } if (e.key === "ArrowDown") { e.preventDefault(); step(-1); } }}
        className={cn("flex h-14 w-[84px] items-center justify-center rounded-xl text-[34px] font-semibold tabular-nums tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
          custom ? "text-primary" : "text-foreground")}>{pad(v)}</div>
      <button type="button" tabIndex={-1} aria-hidden onClick={() => step(1)} className={ghost}>{pad(next)}</button>
    </div>
  );
}

/* month calendar in the app's style: Monday first, past days disabled, today ringed */
function MiniCalendar({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
  const t = today0();
  const [view, setView] = useState(() => new Date(value.getFullYear(), value.getMonth(), 1));
  const first = (view.getDay() + 6) % 7, count = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1))];
  const atMin = view.getFullYear() === t.getFullYear() && view.getMonth() === t.getMonth();
  const nav = "grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition hover:bg-white/[0.06] hover:text-foreground disabled:pointer-events-none disabled:opacity-30";
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Previous month" disabled={atMin} onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))} className={nav}><ChevronLeft className="h-4 w-4" /></button>
        <span className="text-[14px] font-semibold" aria-live="polite">{view.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
        <button type="button" aria-label="Next month" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))} className={nav}><ChevronRight className="h-4 w-4" /></button>
      </div>
      <div className="grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground/70">{DAYS.map(([sh, full]) => <span key={full} className="py-1">{sh}</span>)}</div>
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((d, i) => {
          if (!d) return <span key={`x${i}`} />;
          const past = d < t, sel = sameDay(d, value), isToday = sameDay(d, t);
          return (
            <button key={d.getDate()} type="button" disabled={past} onClick={() => onChange(d)} aria-label={d.toDateString()} aria-pressed={sel}
              className={cn("mx-auto grid h-9 w-9 place-items-center rounded-full text-[13px] tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                sel ? "bg-gradient-to-b from-[color-mix(in_oklab,var(--color-primary)_75%,white)] to-primary font-semibold text-white shadow-[0_6px_16px_-8px_var(--color-primary)]"
                  : past ? "text-muted-foreground/30" : cn("text-foreground/85 hover:bg-white/[0.06]", isToday && "text-primary ring-1 ring-inset ring-primary/40"))}>{d.getDate()}</button>
          );
        })}
      </div>
    </div>
  );
}

/* body map: small figure in the middle, each area labelled on the side with a pointer line to it */
export function BodyMap({ parts, className, from = "overview" }: { parts: Record<PartId, Level>; className?: string; from?: "session" | "overview" }) {
  const navigate = useNavigate();
  const [hot, setHot] = useState<PartId | null>(null); // area under the pointer: label, line, dot and body part light up together
  const openPart = (p: PartId) => navigate({ to: "/body-part/$part", params: { part: p }, search: { from } });
  return (
    <div className={cn("relative mx-auto h-[190px] w-[320px] max-w-full", className)}>
      <div className="absolute left-1/2 top-0 -translate-x-1/2 [&_svg]:h-[183px] [&_svg]:w-[100px]"><BodyFigure parts={parts} onPart={openPart} hot={hot} onHot={setHot} /></div>
      <svg viewBox="0 0 320 190" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <defs>
          {POINTERS.map((pt, k) => (
            <mask key={pt.p} id={`ps-m-${k}`} maskUnits="userSpaceOnUse"><polyline points={pt.line} fill="none" stroke="white" strokeWidth={4} className="ps-line ps-line-mask" style={{ animationDelay: `${450 + k * 160}ms` }} /></mask>
          ))}
        </defs>
        {POINTERS.map((pt, k) => {
          const c = `var(--color-${levelTone[parts[pt.p]]})`, d = 450 + k * 160;
          return (
            <g key={pt.p}>
              <polyline points={pt.line} fill="none" stroke={hot === pt.p ? "white" : "rgb(255 255 255 / 0.5)"} strokeWidth={hot === pt.p ? 1.5 : 1.1} strokeDasharray={hot === pt.p ? "none" : "2 2"} mask={`url(#ps-m-${k})`} className="transition-all duration-200" />
              {/* a soft ring keeps breathing on areas that need care */}
              {parts[pt.p] !== "Balanced" && <circle cx={pt.dot[0]} cy={pt.dot[1]} r={4} fill={c} className="ps-pulse" style={{ animationDelay: `${d + 700}ms` }} />}
              <g className="ps-pop" style={{ animationDelay: `${d + 550}ms` }}>
                <circle cx={pt.dot[0]} cy={pt.dot[1]} r={hot === pt.p ? 5 : 4} fill="#0b1220" stroke="white" strokeWidth={1.5} className="transition-all duration-200" />
                <circle cx={pt.dot[0]} cy={pt.dot[1]} r={1.8} fill={c} />
              </g>
            </g>
          );
        })}
      </svg>
      {POINTERS.map((pt, k) => (
        /* fixed slot beside the figure; the button inside hugs its text so the hover box is even on every side */
        <div key={pt.p} className={cn("ps-rise absolute flex w-[108px]", pt.side === "left" ? "-left-1.5 justify-end" : "-right-1.5 justify-start")}
          style={{ top: pt.top - 4, animationDelay: `${650 + k * 160}ms` }}>
          <button type="button" onClick={() => openPart(pt.p)} aria-label={`${PART_LABEL[pt.p]}: ${parts[pt.p]}. Show details`}
            onMouseEnter={() => setHot(pt.p)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(pt.p)} onBlur={() => setHot(null)}
            className={cn("group flex w-fit max-w-full cursor-pointer flex-col gap-0.5 rounded-lg px-1.5 py-1 transition-colors", hot === pt.p ? "bg-white/[0.07]" : "bg-transparent", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60", pt.side === "left" ? "items-end text-right" : "items-start text-left")}>
            <span className="whitespace-pre text-[12.5px] font-semibold leading-tight text-foreground/90 transition-colors group-hover:text-foreground">{PART_LABEL[pt.p].replace("Shoulders & ", "Shoulders &\n")}</span>
            {/* the tag gets a › so the label reads as a link; it nudges out on hover */}
            <span className={cn("flex items-center gap-1", pt.side === "left" && "flex-row-reverse")}>
              <span className="[&>span]:text-[11px] [&_svg]:h-3 [&_svg]:w-3"><LevelTag level={parts[pt.p]} flip={pt.side === "left"} /></span>
              <ChevronRight className={cn("h-3.5 w-3.5 shrink-0 transition-all duration-200", pt.side === "left" && "order-first",
                hot === pt.p ? "translate-x-0.5 text-foreground" : "text-muted-foreground/60")} />
            </span>
          </button>
        </div>
      ))}
    </div>
  );
}

/* "When will you do your routine?" — start date, repeat days and a daily time for a plan */
export function StartPlanDialog({ open, onOpenChange, planName, onStart }: { open: boolean; onOpenChange: (v: boolean) => void; planName: string; onStart?: () => void }) {
  const [time, setTime] = useState("08:00");
  const [startDate, setStartDate] = useState<Date>(() => today0());
  const [calOpen, setCalOpen] = useState(false);
  const repeatOn: boolean[] = Array(7).fill(true); // routines run every day
  const canStart = true;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()} className="isolate max-h-[calc(100dvh-24px)] flex flex-col [&>*]:shrink-0 max-w-[420px] gap-0 overflow-y-auto overflow-x-hidden rounded-[28px] border-white/[0.08] bg-[#0e1524] p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)] [&>button:last-child]:hidden">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-[radial-gradient(60%_100%_at_50%_0%,color-mix(in_oklab,var(--color-primary)_18%,transparent),transparent)]" />
        <button onClick={() => onOpenChange(false)} aria-label="Close" className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-white/[0.06] hover:text-foreground"><X className="h-4 w-4" /></button>
        <span className="relative mx-auto mb-5 mt-1 grid h-16 w-16 place-items-center" aria-hidden>
          <span className="absolute -inset-2.5 rounded-full ring-1 ring-primary/[0.10]" />
          <span className="absolute inset-0 rounded-full bg-primary/[0.10] ring-1 ring-primary/20" />
          <span className="relative grid h-11 w-11 place-items-center rounded-full bg-gradient-to-b from-[color-mix(in_oklab,var(--color-primary)_70%,white)] to-primary text-white shadow-[0_10px_24px_-6px_var(--color-primary),inset_0_1px_0_rgba(255,255,255,.4)]">
            <AlarmClock className="ps-ring h-[22px] w-[22px]" strokeWidth={2.2} />
          </span>
        </span>
        <DialogTitle className="px-6 text-center text-[18px] font-semibold tracking-[-0.01em]">When will you do your routine?</DialogTitle>
        <DialogDescription className="mx-auto mt-1.5 max-w-[320px] text-center text-[13px] leading-relaxed text-muted-foreground">Pick a time for {planName}. We'll remind you then. You can change it any time.</DialogDescription>
        {/* start date — themed calendar in a popover */}
        <span id="rs-label" className="mt-5 text-[13px] font-semibold">Start date</span>
        <Popover open={calOpen} onOpenChange={setCalOpen}>
          <PopoverTrigger aria-labelledby="rs-label" className="mt-2 flex h-12 items-center gap-3 rounded-2xl bg-white/[0.03] px-4 text-left ring-1 ring-inset ring-white/[0.08] transition hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 data-[state=open]:ring-primary/50">
            <CalendarDays className="h-4 w-4 text-primary" aria-hidden />
            <span className="flex-1 text-[14px] font-medium tabular-nums">{WD[startDate.getDay()]}, {fmtDate(startDate)}{sameDay(startDate, today0()) && <span className="font-normal text-muted-foreground"> · Today</span>}</span>
            <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", calOpen && "rotate-180")} aria-hidden />
          </PopoverTrigger>
          <PopoverContent align="center" sideOffset={8} className="w-[var(--radix-popover-trigger-width)] min-w-[280px] rounded-2xl border-white/[0.08] bg-[#121a2b] p-3 shadow-[0_20px_50px_-12px_rgba(0,0,0,.8)]">
            <MiniCalendar value={startDate} onChange={(d) => { setStartDate(d); setCalOpen(false); }} />
          </PopoverContent>
        </Popover>

        <span id="rt-label" className="mt-5 text-[13px] font-semibold">Time</span>
        <TimeSpinner value={time} onChange={setTime} custom={false} labelledBy="rt-label" />
        <div className="sticky -bottom-6 -mx-6 -mb-6 mt-2 flex gap-3 bg-gradient-to-t from-[#0e1524] from-70% to-transparent px-6 pb-6 pt-6">
          <button onClick={() => onOpenChange(false)} className={cn(outlineBtn, "h-11 rounded-full text-sm")}>Cancel</button>
          <button onClick={() => { onOpenChange(false); onStart?.(); toast.success(`${planName} starts ${fmtDate(startDate)} · ${daysLabel(repeatOn)} at ${time}`); }} disabled={!canStart} className={cn(primaryBtn, "h-11 rounded-full text-sm disabled:pointer-events-none disabled:opacity-40")}>Start plan</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* body parts compared before → now: parts that need care open, the rest collapsible */
/* a small torso with just this part filled (same colours + texture as the big figure), beside each body-part row */
const TREND_LEVEL: Record<Trend, Level> = { Better: "Balanced", Same: "Slight", Worse: "Moderate" } as Record<Trend, Level>;
function PartThumb({ part, level }: { part: PartId; level: Level }) {
  const id = useId().replace(/:/g, "");
  const [, a, b] = GRAD[level];
  return (
    <span className="flex w-[60px] shrink-0 flex-col items-center gap-1" aria-hidden>
    <span className="flex h-[70px] w-[56px] items-center justify-center rounded-xl bg-white/[0.04] ring-1 ring-inset ring-white/[0.06]">
      <svg viewBox="67 2 200 366" className="h-[66px] w-[36px] overflow-visible">
        <defs>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
          <pattern id={`${id}-pm`} width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="4" fill="rgb(0 0 0 / 0.3)" /></pattern>
          <pattern id={`${id}-ps`} width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="18" fill="rgb(0 0 0 / 0.24)" /></pattern>
        </defs>
        <path d={BODY} fill="#EFF6FF" stroke="#DBDBDB" strokeWidth={3} />
        <path d={HIPS} fill="#D4D4D4" />
        <path d={PART_PATH[part]} fill={`url(#${id}-g)`} className="ps-fill" />
        {(level === "Moderate" || level === "Significant") && <path d={PART_PATH[part]} fill={`url(#${id}-${level === "Moderate" ? "pm" : "ps"})`} />}
      </svg>
    </span>
    {/* the figure shows the level now; name it so its colour is not read as the trend */}
    <span className="text-center text-[10.5px] font-semibold leading-tight" style={{ color: `var(--color-${levelTone[level]})` }}><span className="block text-[9.5px] font-medium text-muted-foreground">Now</span>{level}</span>
    </span>
  );
}
const rowLevel = (r: ProgressRow, map?: Partial<Record<PartId, Level>>): Level => map?.[r.part] ?? r.level?.[1] ?? TREND_LEVEL[r.trend] ?? "Slight";
/* review options for the body-part rows: A = text only (default), B = part figures; the dashed-purple Prototype switch flips it in place. */
const OPT_EVENT = "poscura:parts-option";
// the chosen option lives in memory (+ sessionStorage so it survives a reload). A link can open B with ?parts=figure,
// read from the real query or from the hash route the review viewer uses (app.html#/path?parts=figure).
let partsOpt: "A" | "B" | null = null;
const urlAsksB = () => {
  if (typeof window === "undefined") return false;
  const q = new URLSearchParams(window.location.search).get("parts");
  const h = window.location.hash.includes("?") ? new URLSearchParams(window.location.hash.split("?")[1]).get("parts") : null;
  return q === "figure" || h === "figure";
};
const readPartsOption = (): "A" | "B" => {
  if (partsOpt) return partsOpt;
  if (typeof window === "undefined") return "A";
  let saved: string | null = null;
  try { saved = window.sessionStorage.getItem("poscura.partsOption"); } catch { /* storage may be blocked */ }
  partsOpt = urlAsksB() ? "B" : saved === "B" ? "B" : "A";
  return partsOpt;
};
function setPartsOption(o: "A" | "B") {
  partsOpt = o;
  try { window.sessionStorage.setItem("poscura.partsOption", o); } catch { /* storage may be blocked */ }
  window.dispatchEvent(new Event(OPT_EVENT));
}
export function usePartsOption(): "A" | "B" {
  return useSyncExternalStore(
    (cb) => { window.addEventListener(OPT_EVENT, cb); return () => window.removeEventListener(OPT_EVENT, cb); },
    readPartsOption, () => "A",
  );
}

/** Prototype-only switch, dashed purple so it never reads as part of the product */
export function PrototypeOption({ className }: { className?: string }) {
  const o = usePartsOption();
  return (
    <div role="radiogroup" aria-label="Prototype option" className={cn("inline-flex h-8 items-center gap-1 rounded-lg border border-dashed border-violet-400/60 bg-violet-500/[0.08] py-0.5 pl-2.5 pr-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-violet-300", className)}>
      <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span className="whitespace-nowrap">Prototype · Option</span>
      {(["A", "B"] as const).map((k) => (
        <button key={k} type="button" role="radio" aria-checked={o === k} onClick={() => setPartsOption(k)}
          title={k === "A" ? "Text only" : "With part figures"}
          className={cn("ml-0.5 h-6 min-w-6 rounded-md px-1.5 text-[11.5px] normal-case tracking-normal transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70",
            o === k ? "bg-violet-400/25 text-violet-100" : "text-violet-300/80 hover:bg-violet-400/10")}>{k}</button>
      ))}
    </div>
  );
}

export function ProgressRows({ rows, careLabel = "needs care", levels, vs }: { rows: ProgressRow[]; careLabel?: string; levels?: Partial<Record<PartId, Level>>; vs?: string }) {
  const fig = usePartsOption() === "B";
  const care = rows.filter((r) => r.care);
  const others = rows.filter((r) => !r.care);
  return (
    <div className="grid gap-2">
      {care.map((r) => (
        <section key={r.part} aria-label={r.name} className="grid gap-2 rounded-xl bg-white/[0.06] p-3">
          <div className="flex gap-3">
            {fig && <PartThumb part={r.part} level={rowLevel(r, levels)} />}
            <div className="grid min-w-0 flex-1 content-start gap-1.5">
              <div className="flex items-center gap-2"><b className="min-w-0 flex-1 text-sm font-semibold">{r.name}<span className="font-normal text-muted-foreground"> · {careLabel}</span></b>{!fig && <TrendTag t={r.trend} />}</div>
              {fig && <span className="flex"><TrendTag t={r.trend} vs={vs} /></span>}
              <p className="text-[12.5px] leading-snug text-foreground/75">{r.text}</p>
            </div>
          </div>
          <Compare r={r} />
        </section>
      ))}
      {others.map((r) => r.level ? (
        <details key={r.part} className="group rounded-xl bg-white/[0.03]">
          <summary className="flex min-h-11 cursor-pointer list-none gap-3 rounded-xl p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 [&::-webkit-details-marker]:hidden">
            {fig && <PartThumb part={r.part} level={rowLevel(r, levels)} />}
            <span className="grid min-w-0 flex-1 content-start gap-1">
            <span className="flex items-center gap-2"><b className="min-w-0 flex-1 text-sm font-semibold">{r.name}</b>{!fig && <TrendTag t={r.trend} />}<ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" /></span>
            {fig && <span className="flex"><TrendTag t={r.trend} vs={vs} /></span>}
            <span className="text-[12.5px] leading-snug text-foreground/75">{r.text}</span>
            </span>
          </summary>
          <div className="px-3 pb-2"><Compare r={r} /></div>
        </details>
      ) : (
        <div key={r.part} className="flex gap-3 rounded-xl bg-white/[0.03] p-3">
          {fig && <PartThumb part={r.part} level={rowLevel(r, levels)} />}
          <div className="grid min-w-0 flex-1 content-start gap-1">
            <span className="flex items-center gap-2"><b className="min-w-0 flex-1 text-sm font-semibold">{r.name}</b>{!fig && <TrendTag t={r.trend} />}</span>
            {fig && <span className="flex"><TrendTag t={r.trend} vs={vs} /></span>}
            <span className="text-[12.5px] leading-snug text-foreground/75">{r.text}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* one segment per body part, coloured by its trend */
export function TrendStrip({ rows }: { rows: ProgressRow[] }) {
  return (
    <div className="flex gap-1" aria-hidden>
      {rows.map((r, i) => <span key={r.part} className={cn("ps-bar h-1 flex-1 rounded-full", trendBar(r.trend))} style={{ animationDelay: `${200 + i * 120}ms` }} />)}
    </div>
  );
}

/** "the AI is working" label beside a section title while its AI-written part is on the way */
function AiStatus() {
  return <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium"><Sparkles className="ai-spark h-3 w-3 text-primary" aria-hidden /><span className="ai-sweep">Analyzing your session…</span></span>;
}

/** Loading state for AI-written text: shimmering lines the shape of the answer, so nothing jumps when it arrives.
 *  boxed = the workplace tips (a tick + two lines per tip, in the same box). */
function AiLoading({ lines = 3, boxed = false, className }: { lines?: number; boxed?: boolean; className?: string }) {
  const n = Math.max(1, lines);
  return (
    <div role="status" aria-label="Loading" className={cn("relative grid overflow-hidden", boxed ? "gap-2 rounded-xl border border-primary/15 bg-gradient-to-br from-primary/[0.05] to-transparent p-3" : "gap-2", className)}>
      {boxed
        ? Array.from({ length: n }, (_, i) => (
            <span key={i} aria-hidden className="relative flex items-start gap-2.5">
              <span className="ps-shimmer mt-0.5 h-[18px] w-[18px] shrink-0 rounded-full" />
              <span className="grid flex-1 gap-[9px] py-[5px]"><span className="ps-shimmer h-3 rounded-full" /><span className="ps-shimmer h-3 rounded-full" style={{ width: `${[58, 72, 46][i % 3]}%` }} /></span>
            </span>
          ))
        : Array.from({ length: n }, (_, i) => <span key={i} aria-hidden className="ps-shimmer relative h-3 rounded-full" style={{ width: i === n - 1 ? "64%" : "100%" }} />)}
    </div>
  );
}
