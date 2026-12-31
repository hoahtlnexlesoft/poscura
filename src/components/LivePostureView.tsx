import type { ReactElement } from "react";
import { cloneElement, useEffect, useId, useMemo, useRef, useState } from "react";
import { AlertTriangle, Check, CheckCircle2, Clock, Eye, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFitFrame } from "@/hooks/useFitFrame";
import photoGood from "@/assets/live-good.jpg";
import photoTilt from "@/assets/live-tilt.jpg";
import photoRounded from "@/assets/live-rounded.jpg";
import photoShoulder from "@/assets/live-shoulder.jpg";
import photoLean from "@/assets/live-lean.jpg";

/* ---------- real-person photos (941 × 1672, 9:16), one per posture, with the measured points on each ---------- */
// one woman in a night office, seen like the real app: a phone low on the desk looking up, her body at three-quarters, mirrored (her left side on the left)
type Shot = "good" | "tilt" | "rounded" | "shoulder" | "lean";
type Pt = { x: number; y: number };
// keypoints the real app draws (PW × PH photo space): Tragus (ear), C7 (base of the neck), Mid hip, LS / RS (shoulders)
const SHOTS: Record<Shot, { src: string; tragus: Pt; c7: Pt; midhip: Pt; ls: Pt; rs: Pt }> = {
  good: { src: photoGood, tragus: { x: 884, y: 981 }, c7: { x: 801, y: 1188 }, midhip: { x: 822, y: 1935 }, ls: { x: 615, y: 1376 }, rs: { x: 989, y: 1261 } }, // sitting back, settled
  tilt: { src: photoTilt, tragus: { x: 620, y: 945 }, c7: { x: 700, y: 1096 }, midhip: { x: 781, y: 1935 }, ls: { x: 449, y: 1292 }, rs: { x: 912, y: 1230 } }, // head tilted to her left, neck bent forward
  rounded: { src: photoRounded, tragus: { x: 729, y: 946 }, c7: { x: 774, y: 1119 }, midhip: { x: 656, y: 1935 }, ls: { x: 479, y: 1315 }, rs: { x: 981, y: 1277 } }, // shoulders rolled forward
  shoulder: { src: photoShoulder, tragus: { x: 859, y: 1071 }, c7: { x: 884, y: 1243 }, midhip: { x: 822, y: 1935 }, ls: { x: 702, y: 1415 }, rs: { x: 960, y: 1359 } }, // right shoulder riding higher (mirrored view: LS on the left, like the real app)
  lean: { src: photoLean, tragus: { x: 546, y: 953 }, c7: { x: 580, y: 1167 }, midhip: { x: 760, y: 1768 }, ls: { x: 345, y: 1340 }, rs: { x: 815, y: 1105 } }, // whole torso leaning to her left, elbow on the armrest
};
const shotFor = (key: string): Shot => (key === "tilt" || key === "rounded" || key === "shoulder" || key === "lean" ? key : "good");
// photo space: the 941 × 1672 photos drawn at PW × PH
const PW = 1300, PH = 2310;
// framing in photo units: 9:16 around the person (head to feet; a shorter frame keeps the top, so the head stays near the coaching card); 4:3 for the open foldable (head to seat, pulled back on the left for the coaching card); 5:4 card header (first login): head and shoulders
// card header (media): each photo is shifted so the top of the head sits just under the coaching card, whatever the pose
const HEAD_TOP: Record<Shot, number> = { good: 826, tilt: 721, rounded: 711, shoulder: 826, lean: 760 };
const MEDIA_HEAD_Y = 545;
// the shots are centred on the person, so each is nudged right to sit in the middle of the tall crop
const DX: Record<Shot, number> = { good: -50, tilt: 0, rounded: 0, shoulder: -50, lean: 120 };
// Dashboard pane: where the top of the head sits (px from the top of the frame) — lower when the coaching card is taller or the Tragus label sits above the ear
const HEAD_AT: Record<Shot, number> = { good: 64, tilt: 84, rounded: 70, shoulder: 70, lean: 70 }; // px below the frame's top edge (just under the coaching card)
const VB_TALL = "207 345 1040 1849", VB_WIDE = "-138 442 1438 1079", VB_MEDIA = "110 318 1209 967", VB_BACKDROP = `0 0 ${PW} ${PH}`;

/* ------------------------------------------------------------------------
 * Live posture view (demo): a seated person at a desk, seen from the side,
 * with angle lines, coaching banners and a Good / Adjust / Poor status bar.
 * There is no real pose detection yet — the view cycles through a scripted
 * sequence so the screen can be reviewed end to end.
 * ---------------------------------------------------------------------- */

type Level = "good" | "adjust" | "poor";
type Area = "shoulders" | "torso" | "neck";
type Pose = { lean: number; neck: number; shrug: number };

interface Phase {
  key: string;
  level: Level;
  /** coaching banner (none while posture is simply good) */
  banner?: {
    tone: "warn" | "bad" | "ok"; kicker?: string; title: string; note?: string;
    /** other areas still off, e.g. "+1 more: Head forward 20°" */
    more?: string;
    /** what was just fixed before this one, e.g. "Leaning forward fixed. Now this one." */
    fixed?: string;
  };
  status: { word: string; note: string };
  pose: Pose;
  score: number;
  /** which angle lines are flagged */
  flags?: Area[];
  ms: number;
}

const GOOD = { word: "Good", note: "Keep it up." };
const BETTER = { tone: "ok" as const, title: "Better. Keep it there." };

// the real app's alerts, word for word (joint → instruction from the client's table)
const PHASES: Phase[] = [
  { key: "good", level: "good", score: 82, ms: 5000, pose: { lean: 4, neck: 12, shrug: 0 }, status: GOOD },
  {
    key: "tilt", level: "adjust", flags: ["neck"], score: 68, ms: 6000,
    pose: { lean: 4, neck: 29, shrug: 0 },
    banner: { tone: "warn", kicker: "Head & Neck · Head tilted left 32°", title: "Level your head, ears over shoulders.", more: "+1 more: Neck bent forward 25°" },
    status: { word: "Adjust", note: "2 areas · Head tilted left 32°, Neck bent forward 25°" },
  },
  { key: "fixed-1", level: "good", score: 78, ms: 3500, pose: { lean: 5, neck: 13, shrug: 0 }, banner: BETTER, status: GOOD },
  {
    key: "rounded", level: "adjust", flags: ["shoulders"], score: 66, ms: 6000,
    pose: { lean: 6, neck: 14, shrug: 37 },
    banner: { tone: "warn", kicker: "Shoulders & Upper Back · Shoulders rounded forward 37°", title: "Roll your shoulders back and down." },
    status: { word: "Adjust", note: "Shoulders rounded forward 37°" },
  },
  { key: "fixed-2", level: "good", score: 77, ms: 3500, pose: { lean: 5, neck: 13, shrug: 0 }, banner: BETTER, status: GOOD },
  {
    key: "shoulder", level: "poor", flags: ["shoulders"], score: 56, ms: 6000,
    pose: { lean: 5, neck: 13, shrug: 32 },
    banner: { tone: "bad", kicker: "Shoulders & Upper Back · Right shoulder higher 32°", title: "Drop the high shoulder, keep both level." },
    status: { word: "Poor", note: "Right shoulder higher 32°" },
  },
  { key: "fixed-3", level: "good", score: 79, ms: 3500, pose: { lean: 5, neck: 13, shrug: 0 }, banner: BETTER, status: GOOD },
  {
    key: "lean", level: "adjust", flags: ["torso"], score: 64, ms: 6000,
    pose: { lean: 15, neck: 27, shrug: 0 },
    banner: { tone: "warn", kicker: "Spine & Torso · Leaning left 15°", title: "Sit centered, weight on both hips." },
    status: { word: "Adjust", note: "Leaning left 15°" },
  },
  { key: "fixed-4", level: "good", score: 80, ms: 3500, pose: { lean: 5, neck: 13, shrug: 0 }, banner: BETTER, status: GOOD },
];

const LEVEL_TEXT: Record<Level, string> = { good: "text-success", adjust: "text-warning", poor: "text-destructive" };

/* ---------------- geometry helpers ---------------- */
type V = { x: number; y: number };
const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: V, b: V): V => ({ x: a.x + b.x, y: a.y + b.y });
const mul = (a: V, k: number): V => ({ x: a.x * k, y: a.y * k });
/** "up" along a body segment leaning forward (to the left) by `a` degrees */
const up = (a: number): V => ({ x: -Math.sin(rad(a)), y: -Math.cos(rad(a)) });
/** "forward" (toward the desk) for a segment leaning by `a` degrees */
const fwd = (a: number): V => ({ x: -Math.cos(rad(a)), y: Math.sin(rad(a)) });
const dist = (a: V, b: V) => Math.hypot(a.x - b.x, a.y - b.y);

/** two-bone IK: elbow position for shoulder s, wrist w, bone lengths l1 & l2 (elbow bends down) */
function elbow(s: V, w: V, l1: number, l2: number): V {
  const d = Math.min(Math.max(dist(s, w), Math.abs(l1 - l2) + 1), l1 + l2 - 0.5);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const ux = (w.x - s.x) / d, uy = (w.y - s.y) / d;
  const p = { x: s.x + ux * a, y: s.y + uy * a };
  const e1 = { x: p.x - uy * h, y: p.y + ux * h };
  const e2 = { x: p.x + uy * h, y: p.y - ux * h };
  return e1.x > e2.x ? e1 : e2; // elbow points back, as when resting hands on the thighs
}

/** smooth closed path through points (Catmull-Rom → cubic Bézier) */
function smooth(pts: V[]): string {
  const n = pts.length;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d + " Z";
}

/** tapered limb from a (width wa) to b (width wb) with round ends, as a closed path */
function limb(a: V, b: V, wa: number, wb: number): string {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L, ra = wa / 2, rb = wb / 2;
  const p = (q: V, r: number, k: number) => `${(q.x + nx * r * k).toFixed(1)} ${(q.y + ny * r * k).toFixed(1)}`;
  return `M ${p(a, ra, 1)} L ${p(b, rb, 1)} A ${rb} ${rb} 0 0 1 ${p(b, rb, -1)} L ${p(a, ra, -1)} A ${ra} ${ra} 0 0 1 ${p(a, ra, 1)} Z`;
}

/** hand direction: halfway between the forearm and pointing straight ahead (toward the knee) */
function handAngle(elb: V, wrist: V): number {
  const fore = (Math.atan2(wrist.y - elb.y, wrist.x - elb.x) * 180) / Math.PI;
  const f = fore < 0 ? fore + 360 : fore;
  return f * 0.45 + 180 * 0.55;
}

/* fixed anchors of the scene (viewBox 360 × 640, person faces left) */
const HIP: V = { x: 236, y: 430 };
const KNEE: V = { x: 156, y: 440 };
const ANKLE: V = { x: 150, y: 584 };
const TOE: V = { x: 118, y: 597 };
const WRIST: V = { x: 176, y: 422 };

function body(p: Pose) {
  const a1 = p.lean * 0.55, a2 = p.lean * 1.45; // lower / upper spine (upper curls more when slouching)
  const mid = add(HIP, mul(up(a1), 80));
  const c7 = add(mid, mul(up(a2), 80));
  const shoulder = add(add(c7, add(mul(fwd(a2), 15), mul(up(a2), -17))), { x: 0, y: -p.shrug });
  const neckTop = add(c7, mul(up(p.neck), 15));
  const head = add(neckTop, add(mul(up(p.neck), 19), mul(fwd(p.neck), 3)));
  // tragus: the ear point drawn in the head's own (rotated) frame
  const th = rad(-p.neck * 0.6);
  const ear = add(head, { x: 7 * Math.cos(th) - 1 * Math.sin(th), y: 7 * Math.sin(th) + 1 * Math.cos(th) });
  // leaning forward rolls the knees forward and slightly up, and the feet slide out a little
  const knee = add(KNEE, { x: -p.lean * 0.28, y: -p.lean * 0.12 });
  const ankle = add(ANKLE, { x: -p.lean * 0.4, y: 0 });
  const toe = add(TOE, { x: -p.lean * 0.4, y: 0 });
  const wrist = add(add(WRIST, { x: -p.lean * 0.6, y: p.lean * 0.1 }), { x: knee.x - KNEE.x, y: knee.y - KNEE.y }); // the hand stays on the knee as it moves
  const elb = elbow(shoulder, wrist, 74, 72);

  const hunch = p.lean * 0.3;
  const torso = smooth([
    add(HIP, { x: 24, y: 12 }), // seat, back
    add(HIP, add(mul(fwd(a1), -24), mul(up(a1), 18))),
    add(mid, mul(fwd((a1 + a2) / 2), -(23 + hunch * 0.6))),
    add(mid, add(mul(up(a2), 46), mul(fwd(a2), -(22 + hunch)))), // upper back curve
    add(c7, add(mul(fwd(a2), -8), mul(up(a2), -2))),
    add(c7, add(mul(fwd(a2), 8), { x: 0, y: -p.shrug * 0.7 })), // trapezius (rises with shrug)
    add(shoulder, add(mul(fwd(a2), 13), mul(up(a2), -6))), // front of shoulder
    add(mid, add(mul(up(a2), 40), mul(fwd(a2), 28))), // chest
    add(mid, mul(fwd((a1 + a2) / 2), 27)), // waist front
    add(HIP, add(mul(fwd(a1), 31), mul(up(a1), 10))), // belly
    add(HIP, { x: -26, y: 16 }), // lap
  ]);
  const rs = add(shoulder, add(mul(up(a2), 13), mul(fwd(a2), -2)));
  const ls = add(shoulder, add(mul(up(a2), -15), mul(fwd(a2), 4)));
  return { mid, c7, shoulder, rs, ls, neckTop, head, ear, elb, wrist, knee, ankle, toe, torso, a2 };
}

/* ---------------- component ---------------- */
export type LiveReading = { neck: number; shoulders: number; torso: number; level: Level; flags: Area[] };

/** one still photo (the hero pictures): its angle lines are part of the picture, the coaching card and status describe it */
const STILL: Phase = {
  key: "still", level: "adjust", flags: ["neck"], score: 66, ms: 2_000_000_000, pose: { lean: 6, neck: 22, shrug: 0 },
  banner: { tone: "warn", kicker: "Head & Neck · Head tilted left 10°", title: "Level your head, ears over shoulders." },
  status: { word: "Adjust", note: "Head tilted left 10°" },
};

export function LivePostureView({ timeLeft, onEnd, onReading, frame, media, still, glassBar }: { timeLeft: string; onEnd: () => void; onReading?: (r: LiveReading) => void;
  /** fixed camera-frame size (e.g. the phone in the hero picture): skips fitting to the window */ frame?: { w: number; h: number };
  /** camera picture only (no status bar), filling its parent: the header of the first-login card */ media?: boolean;
  /** show this photo instead of the animated scene (src, CSS object-position) */ still?: { src: string; pos?: string };
  /** status bar floats over the bottom of the photo, see-through (the Dashboard pane) */ glassBar?: boolean }) {
  const statusRef = useRef<HTMLDivElement>(null);
  // gradients/filters get ids unique to this copy: with several copies on a page (hero, blurred backdrop) a shared id can resolve to a hidden one and leave skin and shirt unpainted
  const uid = "lp" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const fitted = useFitFrame(statusRef);
  const wrapRef = fitted.wrapRef;
  const box = frame ?? fitted.box;
  const wide = !frame && !!box && box.w > box.h;
  // a fixed frame that is nearly square (the dashboard's right pane on open foldables): head-and-shoulders crop, like the card header
  const squat = !!frame && frame.w / frame.h > 0.7;
  const [phaseIdx, setPhaseIdx] = useState(0);
  const phase = still ? STILL : PHASES[phaseIdx];
  const showLines = true; // angle lines are always shown

  // advance through the scripted phases
  useEffect(() => {
    const t = setTimeout(() => setPhaseIdx((i) => (i + 1) % PHASES.length), phase.ms);
    return () => clearTimeout(t);
  }, [phaseIdx, phase.ms]);

  // animate pose + score toward the current phase
  const [pose, setPose] = useState<Pose>(PHASES[0].pose);
  const [score, setScore] = useState(PHASES[0].score);
  const target = useRef({ pose: phase.pose, score: phase.score });
  target.current = { pose: phase.pose, score: phase.score };
  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = performance.now();
    const cur = { ...PHASES[0].pose, score: PHASES[0].score };
    const vel = { lean: 0, neck: 0, shrug: 0 };
    const W = 3.2; // spring stiffness (rad/s): ~1 s to settle, eases in and out
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = target.current;
      (["lean", "neck", "shrug"] as const).forEach((key) => {
        if (reduce) { cur[key] = t.pose[key]; return; }
        const acc = W * W * (t.pose[key] - cur[key]) - 2 * W * vel[key]; // critically damped
        vel[key] += acc * dt;
        cur[key] += vel[key] * dt;
      });
      cur.score += (t.score - cur.score) * Math.min(1, dt * 2.5);
      setPose({ lean: cur.lean, neck: cur.neck, shrug: cur.shrug });
      setScore(Math.round(cur.score));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // session average, sampled every second
  const samples = useRef({ sum: 0, n: 0 });
  const [avg, setAvg] = useState(PHASES[0].score);
  const scoreRef = useRef(score);
  scoreRef.current = score;
  useEffect(() => {
    const t = setInterval(() => {
      samples.current.sum += scoreRef.current;
      samples.current.n += 1;
      setAvg(Math.round(samples.current.sum / samples.current.n));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const b = useMemo(() => body(pose), [pose]);
  // a flagged area shows the number its alert names (the pose is still easing toward it); others follow the live pose
  const torsoDeg = Math.round(phase.flags?.includes("torso") ? phase.pose.lean : pose.lean);
  const neckDeg = Math.round(phase.flags?.includes("neck") ? phase.pose.neck - phase.pose.lean : pose.neck - pose.lean); // head forward, measured against the torso

  const flagged = (a: Area) => !!phase.flags?.includes(a);
  const shoulderDeg = flagged("shoulders") ? phase.pose.shrug : Math.max(0, Math.round(pose.shrug));
  const flagKey = (phase.flags ?? []).join(",");
  useEffect(() => {
    onReading?.({ neck: neckDeg, shoulders: shoulderDeg, torso: torsoDeg, level: phase.level, flags: phase.flags ?? [] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [neckDeg, shoulderDeg, torsoDeg, phase.level, flagKey]);
  const lineColor = (a: Area) =>
    flagged(a) ? (phase.level === "poor" ? "var(--color-destructive)" : "var(--color-warning)") : "var(--color-primary)";

  const shot = shotFor(phase.key);
  // switching photos: the sharp photo softly dips into the blurred copy behind it and the new pose rises out of it,
  // so the two poses never show sharp on top of each other (a plain cross-fade looked smeared, a quick cut looked jerky)
  const shotOrder = [...(Object.keys(SHOTS) as Shot[]).filter((k) => k !== shot), shot];
  const shotFade = (k: Shot): React.CSSProperties => k === shot
    ? { opacity: 1, transition: "opacity 420ms cubic-bezier(0.33, 0, 0.2, 1) 160ms" }
    : { opacity: 0, transition: "opacity 300ms cubic-bezier(0.4, 0, 1, 1)" };
  const fillFade = (k: Shot): React.CSSProperties => ({ opacity: k === shot ? 1 : 0, transition: "opacity 600ms ease-in-out" });
  // a frame wider than 9:16 (the Dashboard pane): each photo is lifted so the top of the head sits just under the coaching card, whatever the pose
  const visH = box && !wide && box.w / box.h > 0.6 ? (1040 * box.h) / box.w : 0;
  const dyFor = (k: Shot) => (media ? MEDIA_HEAD_Y - HEAD_TOP[k] : visH && box ? Math.max(345 + (HEAD_AT[k] * 1040) / box.w - HEAD_TOP[k], -400) : 0);
  const S = SHOTS[shot];
  const photoScene = (
    <svg viewBox={VB_TALL} preserveAspectRatio="xMidYMin slice" className="absolute inset-0 h-full w-full" role="img" aria-label="Seated posture with angle lines">
      <defs>
        <linearGradient id={`${uid}-gv`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.12" stopColor="#fff" /><stop offset="0.88" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${uid}-gh`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.06" stopColor="#fff" /><stop offset="0.94" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <mask id={`${uid}-mv`} maskUnits="userSpaceOnUse" x="0" y="0" width={PW} height={PH}><rect x="0" y="0" width={PW} height={PH} fill={`url(#${uid}-gv)`} /></mask>
        <mask id={`${uid}-mh`} maskUnits="userSpaceOnUse" x="0" y="0" width={PW} height={PH}><rect x="0" y="0" width={PW} height={PH} fill={`url(#${uid}-gh)`} /></mask>
        <filter id={`${uid}-fill`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60" /></filter>
        <filter id={`${uid}-pglow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {/* pulled back: the crop runs past the photo's top and bottom, so a blurred, enlarged copy fills the bands */}
      <g filter={`url(#${uid}-fill)`}>
        {shotOrder.map((k) => (
          <image key={k} href={SHOTS[k].src} x={-PW * 0.25} y={-PH * 0.45} width={PW * 1.5} height={PH * 1.9} preserveAspectRatio="none"
            style={fillFade(k)} />
        ))}
      </g>
      <rect x={-PW} y={-PH} width={PW * 3} height={PH * 3} fill="#070b14" fillOpacity="0.35" />
      {/* the photo's edges melt into the fill */}
      <g mask={`url(#${uid}-mv)`}><g mask={`url(#${uid}-mh)`}>
        {shotOrder.map((k) => (
          <image key={k} href={SHOTS[k].src} x={DX[k]} y={dyFor(k)} width={PW} height={PH} preserveAspectRatio="xMidYMid slice"
            style={shotFade(k)} />
        ))}
      </g></g>
      {/* like the real app: nothing drawn while posture is good; each flagged area shows only its own points and line */}
      <g key={shot + flagKey} className="animate-in fade-in duration-500" transform={dyFor(shot) || DX[shot] ? `translate(${DX[shot]} ${dyFor(shot)})` : undefined}>
        {(() => {
          const T = S.tragus, C = S.c7, H = S.midhip;
          const u = media || squat ? 1.35 : wide ? 1.3 : 1.54; // marks keep their on-screen size whatever the crop
          const dot = (p: Pt, color: string, label: string, side: "l" | "r" = "r", dy = 0) => (
            <g key={label}>
              <circle cx={p.x} cy={p.y} r={15 * u} fill={color} fillOpacity="0.3" stroke="#0b1426" strokeOpacity="0.5" strokeWidth={3 * u} />
              <circle cx={p.x} cy={p.y} r={8 * u} fill={color} />
              <text x={p.x + (side === "r" ? 22 : -22) * u} y={p.y + (30 + dy) * u} textAnchor={side === "r" ? "start" : "end"} fontSize={24 * u} fontWeight="600" fill="#fff" stroke="#000" strokeOpacity="0.35" strokeWidth={3 * u} paintOrder="stroke">{label}</text>
            </g>
          );
          const deg = (x: number, y: number, v: number, color: string, anchor: "start" | "end" = "start") => (
            <text x={x} y={y} textAnchor={anchor} fontSize={54 * u} fontWeight="700" fill={color} stroke="#000" strokeOpacity="0.3" strokeWidth={3 * u} paintOrder="stroke">{v}°</text>
          );
          const dashed = (p: Pt, len: number) => <line x1={p.x} y1={p.y} x2={p.x} y2={p.y - len * u} stroke="#fff" strokeOpacity="0.6" strokeWidth={2.5 * u} strokeDasharray={`${9 * u} ${9 * u}`} />;
          const out: React.ReactNode[] = [];
          if (flagged("torso")) {
            const c = lineColor("torso");
            out.push(<g key="torso">{dashed(H, 260)}<line x1={C.x} y1={C.y} x2={H.x} y2={H.y} stroke={c} strokeWidth={5 * u} strokeLinecap="round" />
              {deg(H.x - 26 * u, H.y - 22 * u, torsoDeg, c, "end")}{dot(C, c, "C7")}{dot(H, c, "Mid hip", "r", 6)}</g>);
          }
          if (flagged("neck")) {
            const c = lineColor("neck");
            out.push(<g key="neck">{dashed(C, 170)}<Wedge at={C} to={T} r={60 * u} color={c} /><line x1={T.x} y1={T.y} x2={C.x} y2={C.y} stroke={c} strokeWidth={5 * u} strokeLinecap="round" />
              {deg(C.x + 30 * u, C.y + 10 * u, neckDeg, c)}{dot(T, c, "Tragus", "l", -40)}{!flagged("torso") && dot(C, c, "C7")}</g>);
          }
          if (flagged("shoulders")) {
            const c = lineColor("shoulders");
            // like the real app: LS – RS line, angle beside the lower shoulder
            out.push(<g key="sh"><line x1={S.ls.x} y1={S.ls.y} x2={S.rs.x} y2={S.rs.y} stroke={c} strokeWidth={5 * u} strokeLinecap="round" />
              {phase.key === "rounded"
                ? <>{deg(S.ls.x + 4 * u, S.ls.y + 96 * u, shoulderDeg, c, "end")}{dot(S.ls, c, "LS", "l")}{dot(S.rs, c, "RS", "l")}</>
                : <>{S.ls.y > S.rs.y
                  ? <>{deg(S.ls.x - 30 * u, S.ls.y + 4 * u, shoulderDeg, c, "end")}{dot(S.ls, c, "LS")}{dot(S.rs, c, "RS")}</>
                  : <>{deg(S.rs.x + 30 * u, S.rs.y + 4 * u, shoulderDeg, c)}{dot(S.ls, c, "LS")}{dot(S.rs, c, "RS", "l")}</>}</>}</g>);
          }
          return out;
        })()}
      </g>
    </svg>
  );

  const scene = (
        <svg viewBox="80 76 232 412" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" role="img" aria-label="Seated posture with angle lines">
          <defs>
            <radialGradient id={`${uid}-room`} cx="50%" cy="45%" r="45%">
              <stop offset="0" stopColor="#1b2840" />
              <stop offset="1" stopColor="#070b14" />
            </radialGradient>
            <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f0c3a3" />
              <stop offset="1" stopColor="#c98d6c" />
            </linearGradient>
            <linearGradient id={`${uid}-top`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#8a4644" />
              <stop offset="1" stopColor="#4f2526" />
            </linearGradient>
            <linearGradient id={`${uid}-pants`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2c2f36" />
              <stop offset="1" stopColor="#15171b" />
            </linearGradient>
            <linearGradient id={`${uid}-shade`} x1="1" y1="0" x2="0" y2="0">
              <stop offset="0" stopColor="#000" stopOpacity="0.28" />
              <stop offset="0.45" stopColor="#000" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${uid}-hair`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#7a5640" />
              <stop offset="1" stopColor="#3e2a1e" />
            </linearGradient>
            <linearGradient id={`${uid}-screen`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#8ec1ff" stopOpacity="0" />
              <stop offset="1" stopColor="#8ec1ff" stopOpacity="0.35" />
            </linearGradient>
            <filter id={`${uid}-soft`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <filter id={`${uid}-glow`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* room */}
          <rect x="-400" y="0" width="1160" height="640" fill={`url(#${uid}-room)`} />
          {/* ceiling with light panels (seen at an angle, like a desk camera) */}
          <path d="M -400 0 L 760 0 L 760 150 L -400 190 Z" fill="#141c2c" />
          <g fill="#dfe8f6">
            <path d="M 70 92 L 132 88 L 128 104 L 64 108 Z" opacity="0.55" />
            <path d="M 196 82 L 262 78 L 262 93 L 194 97 Z" opacity="0.5" />
            <path d="M 300 74 L 360 71 L 362 85 L 300 88 Z" opacity="0.4" />
            <path d="M 0 126 L 46 123 L 40 136 L -8 139 Z" opacity="0.35" />
            <path d="M 150 128 L 206 125 L 204 137 L 146 140 Z" opacity="0.32" />
          </g>
          <g filter={`url(#${uid}-soft)`} opacity="0.45">
            <ellipse cx="98" cy="98" rx="40" ry="10" fill="#9fc2ff" />
            <ellipse cx="228" cy="88" rx="40" ry="10" fill="#9fc2ff" />
          </g>
          {/* back wall: blurred posters, a window strip and a desk partition */}
          <g filter={`url(#${uid}-soft)`} opacity="0.7">
            <rect x="150" y="196" width="150" height="70" rx="4" fill="#1d3a6b" />
            <rect x="160" y="208" width="64" height="8" rx="3" fill="#7fa8e6" opacity="0.5" />
            <rect x="160" y="224" width="96" height="6" rx="3" fill="#7fa8e6" opacity="0.35" />
            <rect x="-60" y="190" width="150" height="56" rx="4" fill="#2b3f5e" />
            <rect x="310" y="186" width="90" height="90" rx="4" fill="#24324a" />
          </g>
          <rect x="-400" y="300" width="1160" height="22" fill="#1a2335" opacity="0.9" />
          <rect x="-400" y="600" width="1160" height="400" fill="#0a0f1a" />
          <ellipse cx="200" cy="604" rx="130" ry="10" fill="#000" opacity="0.45" filter={`url(#${uid}-soft)`} />

          {/* saddle stool: cream seat on a single gas lift */}
          <g>
            <rect x="238" y="466" width="9" height="108" fill="#8d96a6" />
            <rect x="236" y="500" width="13" height="26" rx="3" fill="#2a2f38" />
            <path d="M 242 572 L 194 590 M 243 572 L 292 590 M 243 572 L 250 594" stroke="#2a2f38" strokeWidth="7" strokeLinecap="round" />
            <circle cx="194" cy="594" r="5" fill="#1b1f26" /><circle cx="292" cy="594" r="5" fill="#1b1f26" /><circle cx="250" cy="598" r="5" fill="#1b1f26" />
            <rect x="186" y="440" width="116" height="26" rx="13" fill="#cdbfa9" />
            <rect x="190" y="456" width="108" height="10" rx="5" fill="#a89a84" />
          </g>

          {/* desk + monitor */}
          <g>
            <rect x="-10" y="372" width="182" height="11" rx="2" fill="#2a3448" />
            <rect x="12" y="383" width="8" height="217" fill="#1d2536" />
            <rect x="150" y="383" width="8" height="217" fill="#1d2536" />
            <rect x="58" y="344" width="7" height="28" fill="#3a4357" />
            <rect x="40" y="368" width="44" height="5" rx="2" fill="#3a4357" />
            <rect x="0" y="262" width="122" height="84" rx="4" fill="#0d1320" stroke="#3a4357" strokeWidth="3" />
            <rect x="6" y="268" width="110" height="72" rx="2" fill={`url(#${uid}-screen)`} opacity="0.7" />
          </g>

          {/* far arm: behind the body, a shade darker, hand on the far knee */}
          <g transform="translate(-9 -7)">
            <path d={limb({ x: b.shoulder.x + 4, y: b.shoulder.y }, { x: b.elb.x + 4, y: b.elb.y }, 18, 15)} fill="#b8805f" />
            <path d={limb({ x: b.elb.x + 4, y: b.elb.y }, b.wrist, 15, 11)} fill="#b8805f" />
            <ellipse cx={b.wrist.x - 13} cy={b.wrist.y + 2} rx="14" ry="7.5" fill="#b8805f" />
          </g>

          {/* torso (shirt) */}
          <path d={b.torso} fill={`url(#${uid}-top)`} />
          <path d={b.torso} fill="none" stroke="#ff9aa0" strokeOpacity="0.16" strokeWidth="1.5" />
          {/* shirt shading along the back */}
          <path d={b.torso} fill={`url(#${uid}-shade)`} />
          {/* loose tee: soft folds across the back and above the waist */}
          <g stroke="#2e1515" strokeOpacity="0.28" strokeWidth="2" fill="none" strokeLinecap="round">
            <path d={`M ${b.mid.x + 14} ${b.mid.y - 30} q -8 14 -2 30`} />
            <path d={`M ${b.mid.x - 6} ${b.mid.y + 26} q 14 8 30 4`} />
            <path d={`M ${b.mid.x - 14} ${b.mid.y + 40} q 16 6 34 0`} />
          </g>

          {/* far leg: a step behind and in shadow, so both legs read */}
          <g transform="translate(-9 -7)" opacity="0.92">
            <path d={`M ${b.knee.x - 8} ${b.knee.y - 6} C ${b.knee.x - 16} ${b.knee.y + 40}, ${b.ankle.x - 12} ${b.ankle.y - 50}, ${b.ankle.x - 7} ${b.ankle.y - 4} L ${b.ankle.x + 9} ${b.ankle.y - 4} C ${b.ankle.x + 14} ${b.ankle.y - 60}, ${b.knee.x + 26} ${b.knee.y + 30}, ${b.knee.x + 16} ${b.knee.y - 8} Z`} fill="#b07a5c" />
            <path d={`M ${HIP.x - 10} ${HIP.y} L ${b.knee.x} ${b.knee.y}`} stroke="#b07a5c" strokeWidth="36" strokeLinecap="round" />
            <path d={`M ${HIP.x - 10} ${HIP.y - 2} L ${HIP.x + (b.knee.x - HIP.x) * 0.8} ${HIP.y + (b.knee.y - HIP.y) * 0.8}`} stroke="#0f1114" strokeWidth="44" strokeLinecap="round" />
          </g>
          {/* legs: loose shorts to just above the knee, calves, socks and sneakers */}
          <path d={`M ${b.knee.x - 8} ${b.knee.y - 6} C ${b.knee.x - 16} ${b.knee.y + 40}, ${b.ankle.x - 12} ${b.ankle.y - 50}, ${b.ankle.x - 7} ${b.ankle.y - 4} L ${b.ankle.x + 9} ${b.ankle.y - 4} C ${b.ankle.x + 14} ${b.ankle.y - 60}, ${b.knee.x + 26} ${b.knee.y + 30}, ${b.knee.x + 16} ${b.knee.y - 8} Z`} fill={`url(#${uid}-skin)`} />
          <path d={`M ${HIP.x + 4} ${HIP.y + 4} L ${b.knee.x} ${b.knee.y}`} stroke={`url(#${uid}-skin)`} strokeWidth="38" strokeLinecap="round" />
          <path d={`M ${HIP.x + 6} ${HIP.y + 2} L ${HIP.x + (b.knee.x - HIP.x) * 0.8} ${HIP.y + (b.knee.y - HIP.y) * 0.8}`} stroke={`url(#${uid}-pants)`} strokeWidth="46" strokeLinecap="round" />
          <path d={`M ${HIP.x + (b.knee.x - HIP.x) * 0.8 - 2} ${HIP.y + (b.knee.y - HIP.y) * 0.8 - 22} L ${HIP.x + (b.knee.x - HIP.x) * 0.8 + 3} ${HIP.y + (b.knee.y - HIP.y) * 0.8 + 22}`} stroke="#2e1515" strokeOpacity="0.5" strokeWidth="2" />
          <path d={`M ${HIP.x - 20} ${HIP.y - 4} Q ${HIP.x - 50} ${HIP.y + 6} ${HIP.x - 66} ${HIP.y + 2}`} stroke="#2e1515" strokeOpacity="0.35" strokeWidth="2" fill="none" />
          <path d={`M ${HIP.x + 18} ${HIP.y - 12} Q ${HIP.x - 10} ${HIP.y - 18} ${HIP.x - 38} ${HIP.y - 8}`} stroke="#2e1515" strokeOpacity="0.55" strokeWidth="3" fill="none" strokeLinecap="round" />
          <rect x={b.ankle.x - 8} y={b.ankle.y - 10} width="18" height="12" rx="3" fill="#e9ebef" />
          <path d={`M ${b.ankle.x + 12} ${b.ankle.y - 2} C ${b.ankle.x - 2} ${b.ankle.y - 6}, ${b.toe.x - 8} ${b.toe.y - 8}, ${b.toe.x - 10} ${b.toe.y + 1} L ${b.ankle.x + 13} ${b.ankle.y + 13} Z`} fill="#c9ccd3" />
          <path d={`M ${b.toe.x - 10} ${b.toe.y + 1} L ${b.ankle.x + 13} ${b.ankle.y + 13}`} stroke="#8a8f99" strokeWidth="3" />

          {/* neck */}
          <path d={`M ${b.c7.x - 3} ${b.c7.y + 6} L ${b.neckTop.x} ${b.neckTop.y}`} stroke={`url(#${uid}-skin)`} strokeWidth="23" strokeLinecap="round" />
          <path d={`M ${b.c7.x - 14} ${b.c7.y + 4} Q ${b.c7.x - 4} ${b.c7.y + 12} ${b.c7.x + 8} ${b.c7.y + 2}`} stroke="#2e1515" strokeWidth="5" fill="none" strokeLinecap="round" />

          {/* head — side profile facing the desk */}
          <g transform={`translate(${b.head.x} ${b.head.y}) rotate(${-pose.neck * 0.6})`}>
            <path
              d="M 4 -30 C 18 -30 26 -19 26 -5 C 26 7 21 15 14 20 L 6 19 C 0 22 -6 25 -12 25.5 C -16 25.5 -19.5 24 -20 21 C -20.5 19 -20 17.5 -19.2 16 C -20.6 15 -21 13.8 -20.4 12.6 C -21.4 11.6 -21.8 10.2 -21.2 9 C -21.5 8 -21.7 7.2 -22 6.6 C -25.5 5.6 -29 4.4 -29.2 2.6 C -29 0 -26 -3 -24.6 -6.5 C -25.4 -8.4 -25.6 -10 -25 -11.6 C -24.4 -16 -23.6 -21 -21.6 -24.6 C -17.6 -29.6 -7 -31.5 4 -30 Z"
              fill={`url(#${uid}-skin)`}
            />
            {/* jawline and cheek shading */}
            <path d="M 9 13 C 3 19 -5 23 -13 24" stroke="#a96f52" strokeOpacity="0.45" strokeWidth="1.8" fill="none" />
            <path d="M 12 8 C 6 18 -4 24 -13 25 C -17 25 -19.5 23 -19.6 20 C -12 21 -2 18 6 10 Z" fill="#4a3427" opacity="0.12" />
            {/* ear */}
            <ellipse cx="9" cy="0" rx="5.2" ry="7.8" fill="#e2a988" />
            <path d="M 10.5 -4.5 C 7 -3.5 7 3 10.5 4.5" stroke="#b47a5b" strokeWidth="1.4" fill="none" />
            {/* eye, brow, nostril, mouth */}
            <path d="M -19 -5.4 C -17 -7 -14 -7 -12.5 -5.6 C -14 -4.4 -17 -4.4 -19 -5.4 Z" fill="#2a1c17" />
            <path d="M -23 -10.6 C -19.5 -13 -14.5 -13 -10 -11.4" stroke="#4a3222" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d="M -25.5 4.2 C -24 4.8 -23 4.6 -22.4 3.8" stroke="#b47a5b" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            <path d="M -21 12.2 C -19.4 12.8 -18 12.7 -17 12.1" stroke="#9a5c4c" strokeWidth="1.3" fill="none" strokeLinecap="round" />
            {/* short tousled hair, sideburn in front of the ear */}
            <path
              d="M -23 -20 C -26 -26 -23 -33 -16 -35 C -14 -39 -6 -40 -1 -38 C 4 -41 13 -40 17 -36 C 24 -34 28 -26 27.5 -16 C 27.5 -8 26.5 -1 23.5 5 C 22.5 -1 20 -5 15.6 -7.4 C 12.5 -9.6 8 -11 4.6 -11 L 4 -2 C 2 -3.5 1.2 -9 0.4 -13.5 C -6 -16.4 -14 -17.2 -23 -20 Z"
              fill={`url(#${uid}-hair)`}
            />
            {/* fringe flicks and crown volume */}
            <path d="M -23 -20 C -26 -17 -26 -13 -23.5 -11 C -23 -15 -21.5 -17.5 -19 -19 Z" fill={`url(#${uid}-hair)`} />
            <path d="M -18 -35 C -14 -41 -6 -42 -2 -39 C -8 -39.5 -13 -38 -18 -35 Z M 4 -40 C 10 -43 18 -41 21 -36 C 15 -39 9 -39.5 4 -40 Z" fill="#5c3f2c" />
            <g stroke="#2e1f16" strokeOpacity="0.5" strokeWidth="1.2" fill="none" strokeLinecap="round">
              <path d="M -10 -30 C -5 -27 0 -26 5 -27" />
              <path d="M 8 -31 C 14 -27 18 -21 20 -14" />
              <path d="M 14 -34 C 20 -29 24 -22 24.5 -14" />
            </g>
            <path d="M -15 -33 C -10 -35 -5 -34 -1 -31 M 3 -36 C 8 -36 12 -34 15 -30" stroke="#a37a5c" strokeOpacity="0.45" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          </g>

          {/* near arm: hand resting on the thigh */}
          {/* upper arm (bicep), forearm tapering to the wrist */}
          <path d={limb(b.shoulder, b.elb, 20, 16)} fill={`url(#${uid}-skin)`} />
          <path d={limb(b.elb, b.wrist, 16.5, 11.5)} fill={`url(#${uid}-skin)`} />
          <path d={`M ${b.elb.x + 2} ${b.elb.y + 6} L ${b.wrist.x + 2} ${b.wrist.y + 5}`} stroke="#a96f52" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
          {/* short t-shirt sleeve over the upper arm */}
          <path d={limb({ x: b.shoulder.x, y: b.shoulder.y - 3 }, { x: b.shoulder.x + (b.elb.x - b.shoulder.x) * 0.52, y: b.shoulder.y + (b.elb.y - b.shoulder.y) * 0.52 }, 28, 24)} fill={`url(#${uid}-top)`} />
          <path d={`M ${b.shoulder.x + (b.elb.x - b.shoulder.x) * 0.47} ${b.shoulder.y + (b.elb.y - b.shoulder.y) * 0.47} L ${b.shoulder.x + (b.elb.x - b.shoulder.x) * 0.52} ${b.shoulder.y + (b.elb.y - b.shoulder.y) * 0.52}`} stroke="#2e1515" strokeOpacity="0.6" strokeWidth="27" />
          {/* hand resting on the thigh: back of the hand, fingers draping over the thigh, thumb on the inside */}
          <g transform={`translate(${b.wrist.x} ${b.wrist.y}) rotate(${handAngle(b.elb, b.wrist)}) scale(1.15 -1.15)`}>
            <path d="M -3 -7 C 7 -9.5 17 -9.5 24 -7.5 C 30.5 -5.5 34.5 -1 35.5 4 C 36 7.2 33.6 9 31.2 7.4 C 29.4 4.6 27.4 2.6 23.6 2 C 16.5 3.4 8.5 5.6 0.5 6.4 C -3.5 4.6 -4.6 -3.6 -3 -7 Z" fill={`url(#${uid}-skin)`} />
            <path d="M 6 3.6 C 12 7.4 18.5 9 22.6 6.8 C 23.6 5 21 3 15.6 2.2 Z" fill="#d09574" />
            <g stroke="#b47a5b" strokeOpacity="0.55" strokeWidth="1.1" fill="none" strokeLinecap="round">
              <path d="M 24.5 -6.6 C 29 -4.5 31.6 -0.6 32.4 4.6" />
              <path d="M 23.2 -3.2 C 26.8 -1.6 28.8 1.4 29.6 5.6" />
            </g>
            <path d="M 17 -8.6 C 19.5 -8.9 21.5 -8.7 23.5 -8" stroke="#f6d3bb" strokeOpacity="0.6" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          </g>

          {/* ---------- angle lines (same marks as the running app) ---------- */}
          <g className="transition-opacity duration-300" opacity={showLines ? 1 : 0}>
            {/* vertical references */}
            <line x1={HIP.x} y1={HIP.y} x2={HIP.x} y2={HIP.y - 150} stroke="#fff" strokeOpacity="0.45" strokeDasharray="4 5" />
            <line x1={b.c7.x} y1={b.c7.y} x2={b.c7.x} y2={b.c7.y - 70} stroke="#fff" strokeOpacity="0.45" strokeDasharray="4 5" />

            {/* angle wedges between the vertical and each segment */}
            <Wedge at={HIP} to={b.c7} r={54} color={lineColor("torso")} />
            <Wedge at={b.c7} to={b.ear} r={30} color={lineColor("neck")} />

            {/* segments: Mid hip → C7 → Tragus, and the shoulder line RS – LS */}
            <line x1={HIP.x} y1={HIP.y} x2={b.c7.x} y2={b.c7.y} stroke={lineColor("torso")} strokeWidth="3" strokeLinecap="round" filter={`url(#${uid}-glow)`} />
            <line x1={b.c7.x} y1={b.c7.y} x2={b.ear.x} y2={b.ear.y} stroke={lineColor("neck")} strokeWidth="3" strokeLinecap="round" filter={`url(#${uid}-glow)`} />
            <line x1={b.rs.x} y1={b.rs.y} x2={b.ls.x} y2={b.ls.y} stroke={flagged("shoulders") ? lineColor("shoulders") : "#ffffff"} strokeOpacity={flagged("shoulders") ? 1 : 0.85} strokeWidth="2.5" strokeLinecap="round" />

            {/* joints: small solid dots */}
            {[
              { p: b.ear, hot: flagged("neck"), c: lineColor("neck"), label: "Tragus", dx: 10, dy: -9 },
              { p: b.c7, hot: flagged("neck") || flagged("torso"), c: flagged("neck") ? lineColor("neck") : lineColor("torso"), label: "C7", dx: 9, dy: 4 },
              { p: b.rs, hot: flagged("shoulders"), c: lineColor("shoulders"), label: "RS", dx: -19, dy: 2 },
              { p: b.ls, hot: flagged("shoulders"), c: lineColor("shoulders"), label: "LS", dx: -17, dy: 6 },
              { p: HIP, hot: flagged("torso"), c: lineColor("torso"), label: "Mid hip", dx: 9, dy: 14 },
            ].map((j) => (
              <g key={j.label}>
                {j.hot && <circle cx={j.p.x} cy={j.p.y} r="11" fill={j.c} opacity="0.25" />}
                <circle cx={j.p.x} cy={j.p.y} r="4.5" fill={j.hot ? j.c : "#ffffff"} stroke="#0b1220" strokeWidth="1.5" />
                <text x={j.p.x + j.dx} y={j.p.y + j.dy} fontSize="10" fontWeight="600" fontFamily="Quicksand, sans-serif" fill="#fff" stroke="#070b14" strokeWidth="3" paintOrder="stroke">{j.label}</text>
              </g>
            ))}

            {/* angle values beside their wedges */}
            <AngleBadge x={HIP.x - 34} y={HIP.y - 22} value={torsoDeg} color={flagged("torso") ? lineColor("torso") : "#fff"} big={flagged("torso")} />
            <AngleBadge x={b.c7.x + 14} y={b.c7.y - 14} value={neckDeg} color={flagged("neck") ? lineColor("neck") : "#fff"} big={flagged("neck")} />
            {flagged("shoulders") && (
              <AngleBadge x={b.ls.x - 46} y={b.ls.y + 14} value={14} color={lineColor("shoulders")} big />
            )}
          </g>
        </svg>
  );

  const stillImg = still && (
    <img src={still.src} alt="Seated posture with angle lines" draggable={false}
      className="absolute inset-0 h-full w-full select-none object-cover" style={{ objectPosition: still.pos ?? "50% 30%" }} />
  );
  const sceneOr = (el: ReactElement) => stillImg || el;

  if (media) return (
    <div className="absolute inset-0 overflow-hidden bg-[#070b14]">
      <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: phase.level === "good" || still ? 0 : 1,
        background: phase.level === "poor"
          ? "radial-gradient(120% 80% at 60% 45%, color-mix(in oklab, var(--color-destructive) 26%, transparent), transparent 70%)"
          : "radial-gradient(120% 80% at 60% 45%, color-mix(in oklab, var(--color-warning) 20%, transparent), transparent 70%)" }} />
      {sceneOr(cloneElement(photoScene, { viewBox: VB_MEDIA, preserveAspectRatio: "xMidYMid slice" }))}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#070b14]/75 to-transparent" />
      {phase.banner && <div className="absolute inset-x-3 top-3"><CoachBanner key={phase.key} {...phase.banner} /></div>}
    </div>
  );

  return (
    <div data-screen="Live monitoring" className={glassBar ? "relative" : undefined}>
      {/* ---------- live view ---------- */}
      {/* 9:16 camera frame, sized by the screen height so the status bar stays in view */}
      <div ref={wrapRef} className="relative isolate flex justify-center overflow-hidden bg-[#04070d]">
        {/* blurred copy of the camera fills the space beside the 9:16 frame */}
        <div aria-hidden className="pointer-events-none absolute -inset-6 -z-10 scale-110 opacity-80 blur-2xl saturate-[1.3]">
          {sceneOr(cloneElement(photoScene, { viewBox: VB_BACKDROP, preserveAspectRatio: "xMidYMid slice", role: undefined, "aria-label": undefined }))}
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[#04070d]/40" />
      <div
        className="@container relative aspect-[9/16] shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_0_40px_rgba(0,0,0,0.55)] max-w-full overflow-hidden bg-[#070b14]"
        style={box ? { width: box.w, height: box.h + (glassBar && !frame ? 76 : 0) } : { width: "min(100%, calc(max(320px, 100dvh - 290px) * 9 / 16))" }}
      >
        {/* state tint */}
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            opacity: phase.level === "good" || still ? 0 : 1,
            background:
              phase.level === "poor"
                ? "radial-gradient(120% 80% at 50% 45%, color-mix(in oklab, var(--color-destructive) 30%, transparent), transparent 70%)"
                : "radial-gradient(120% 80% at 50% 45%, color-mix(in oklab, var(--color-warning) 22%, transparent), transparent 70%)",
          }}
        />

        {/* 4:3 landscape frame (open foldable on a desk): wider shot — desk on the left, the person on the right, so the coaching card (top-left) never covers the head */}
        {sceneOr(squat ? cloneElement(photoScene, { viewBox: VB_MEDIA, preserveAspectRatio: "xMidYMid slice" }) : wide ? cloneElement(photoScene, { viewBox: VB_WIDE, preserveAspectRatio: "xMidYMid slice" }) : photoScene)}

        {/* coaching card over the empty room above the head */}
        {phase.banner && (
          <>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#070b14]/80 to-transparent" />
            <div className={wide ? "absolute left-3 top-3 w-[54%]" : "absolute inset-x-3 top-3"}>
              <CoachBanner key={phase.key} {...phase.banner} />
            </div>
          </>
        )}
      </div>
      </div>

      {/* ---------- status bar ---------- */}
      <div ref={statusRef} className={cn("@container border-t border-white/[0.06]", glassBar && "absolute inset-x-0 bottom-0 z-10 rounded-b-[inherit] border-white/[0.08] bg-gradient-to-t from-[#070b14]/90 to-[#070b14]/60")}>
        <div className="grid h-[76px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 overflow-hidden px-4 @max-[360px]:px-3 @max-[240px]:gap-1.5 @max-[240px]:px-2.5">
          <div className="min-w-0">
            <div className="text-[9px] font-medium uppercase tracking-[0.1em] text-muted-foreground @max-[240px]:hidden!">Posture now</div>
            <div className={cn("mt-1.5 @max-[240px]:mt-0! @max-[240px]:text-[16px]! text-[20px] font-semibold leading-none tracking-tight transition-colors", LEVEL_TEXT[phase.level])}>{phase.status.word}</div>
            <div className="mt-1 truncate text-[11px] text-muted-foreground @max-[400px]:hidden!">{phase.status.note}</div>
          </div>
          <button
            type="button"
            onClick={onEnd}
            aria-label="Stop monitoring"
            title="Stop monitoring"
            className="flex h-12 w-12 @max-[240px]:h-10! @max-[240px]:w-10! items-center justify-center rounded-full border border-destructive/50 bg-destructive/15 text-destructive shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-destructive)_8%,transparent)] transition hover:bg-destructive/25 active:scale-95"
          >
            <Square className="h-4 w-4 fill-current" />
          </button>
          <div className="text-right leading-none">
            <div className="text-[9px] font-medium uppercase tracking-[0.1em] text-muted-foreground @max-[240px]:hidden!">Session</div>
            <div className="mt-1.5 text-[20px] font-semibold tabular-nums @max-[240px]:mt-0! @max-[240px]:text-[16px]!">{timeLeft}</div>
            <div className="mt-1 whitespace-nowrap text-[11px] text-muted-foreground @max-[240px]:hidden!">Session avg <b className="font-semibold text-foreground tabular-nums">{avg}</b></div>
          </div>
        </div>
      </div>
    </div>
  );
}


/** filled sector between the vertical (up) and the direction from `at` to `to` */
function Wedge({ at, to, r, color }: { at: V; to: V; r: number; color: string }) {
  const ang = Math.atan2(to.x - at.x, -(to.y - at.y)); // 0 = straight up, negative = leaning left
  if (Math.abs(ang) < 0.02) return null;
  const end = { x: at.x + r * Math.sin(ang), y: at.y - r * Math.cos(ang) };
  const sweep = ang < 0 ? 0 : 1;
  return (
    <path d={`M ${at.x} ${at.y} L ${at.x} ${at.y - r} A ${r} ${r} 0 0 ${sweep} ${end.x.toFixed(1)} ${end.y.toFixed(1)} Z`}
      fill={color} fillOpacity="0.34" stroke={color} strokeOpacity="0.6" strokeWidth="1" />
  );
}

function AngleBadge({ x, y, value, color, big }: { x: number; y: number; value: number; color: string; big?: boolean }) {
  return (
    <text
      x={x}
      y={y}
      fontFamily="Quicksand, sans-serif"
      fontWeight="700"
      fontSize={big ? 18 : 12.5}
      fill={color}
      stroke="#070b14"
      strokeWidth="3"
      paintOrder="stroke"
    >
      {value}°
    </text>
  );
}

function CoachBanner({ tone, kicker, title, note, more, fixed }: NonNullable<Phase["banner"]>) {
  const t = {
    warn: { color: "var(--color-warning)", icon: Eye },
    bad: { color: "var(--color-destructive)", icon: AlertTriangle },
    ok: { color: "var(--color-success)", icon: CheckCircle2 },
  }[tone];
  const Icon = t.icon;
  if (tone === "ok") {
    // positive feedback: a light, compact pill instead of a full card
    return (
      <div className="flex justify-center">
        <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-success/30 bg-[color-mix(in_oklab,var(--color-success)_16%,#06120e)]/85 py-1.5 pl-1.5 pr-4 shadow-[0_10px_28px_-14px_var(--color-success)] backdrop-blur-md animate-in fade-in zoom-in-95 duration-300">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground">
            <Check className="h-4 w-4" strokeWidth={3} />
          </span>
          <span className="shrink-0 whitespace-nowrap text-[14px] font-medium text-white">{title}</span>
          {note && <span className="min-w-0 truncate text-[11.5px] text-white/55">{note}</span>}
        </div>
      </div>
    );
  }
  // "Area · Issue 14°" → area, issue, degrees
  const [area, issueRaw] = (kicker ?? "").split(" · ");
  const deg = issueRaw?.match(/(\d+)°/)?.[1];
  const issue = issueRaw?.replace(/\s*\d+°/, "");
  return (
    <div
      className="relative overflow-hidden rounded-[14px] backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-300"
      style={{
        background: `linear-gradient(100deg, color-mix(in oklab, ${t.color} 20%, #0a0f19) 0%, rgba(10,15,25,.86) 55%)`,
        boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${t.color} 30%, rgba(255,255,255,.06)), 0 16px 36px -18px color-mix(in oklab, ${t.color} 60%, transparent)`,
      }}
    >
      <span aria-hidden className="absolute inset-y-2.5 left-0 w-[2.5px] rounded-r-full" style={{ background: t.color }} />
      <div className="py-2.5 pl-3.5 pr-3 @max-[300px]:py-2 @max-[300px]:pl-3">
        {issue && (
          <div className="flex items-center gap-2">
            <span
              className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full @max-[300px]:hidden!"
              style={{ background: `color-mix(in oklab, ${t.color} 22%, transparent)`, color: t.color }}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
            <span className="shrink-0 whitespace-nowrap text-[11.5px] font-semibold" style={{ color: t.color }}>{issue}</span>
            {area && <span className="min-w-0 truncate text-[11px] text-white/40 @max-[340px]:hidden!">{area}</span>}
            {deg && (
              <span className="ml-auto shrink-0 text-[14px] font-bold leading-none tabular-nums" style={{ color: t.color }}>
                {deg}°
              </span>
            )}
          </div>
        )}
        <p className="mt-1 text-[13px] font-medium leading-snug text-white @max-[300px]:text-[12.5px]!">{title}</p>
        {note && <p className="mt-0.5 text-[10.5px] text-white/55">{note}</p>}
        {(more || fixed) && (
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/[0.07] pt-1.5 text-[10.5px]">
            {fixed && (
              <span className="inline-flex items-center gap-1 text-success"><CheckCircle2 className="h-3.5 w-3.5" /> {fixed}</span>
            )}
            {more && <span className="text-white/60">{more}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
