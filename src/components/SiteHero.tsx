import { useEffect, useRef, useState } from "react";
import { Activity, Bell, ClipboardList, Dumbbell, Home, Menu, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import logo from "@/assets/poscura-logo.png";
import deskPhoto from "@/assets/hero-desk.jpg";
import chairPhoto from "@/assets/hero-chair.jpg";
import girlPhoto from "@/assets/posture-girl.jpg";
import { LivePostureView } from "@/components/LivePostureView";

/*
 * Hero visual (sign-in pane, first-login card on wide screens): the Posture Monitor screen inside a phone,
 * showing the client's photo (woman at her desk), the office desk and chair on either side, soft network lines.
 * Purely decorative: inert, hidden from assistive tech.
 */

// the phone is laid out at a fixed size and scaled to fit the box
const PHONE_W = 390, PHONE_H = 844, BEZEL = 10;
const CAM = { w: 340, h: Math.round((340 * 16) / 9) }; // 9:16 camera frame

// network lines over the side panels (viewBox 1000 × 600)
const NODES: [number, number][] = [
  [60, 140], [150, 90], [205, 260], [95, 330], [250, 430], [140, 520], [330, 180],
  [940, 120], [860, 70], [800, 250], [905, 340], [760, 410], [870, 520], [690, 170],
];
const EDGES: [number, number][] = [[0, 1], [0, 3], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5], [1, 6], [2, 6], [7, 8], [7, 9], [8, 13], [9, 10], [9, 11], [10, 12], [11, 12], [9, 13], [10, 7]];

export function SiteHero({ className, glow = true }: { className?: string; glow?: boolean }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => {
      const { width, height } = el.getBoundingClientRect();
      const s = Math.min((height * 0.94) / (PHONE_H + BEZEL * 2), (width * 0.62) / (PHONE_W + BEZEL * 2));
      if (s > 0) setScale(s);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pw = (PHONE_W + BEZEL * 2) * scale;

  return (
    <div ref={boxRef} className={cn("relative overflow-hidden", className)} aria-hidden inert>
      {glow && <div className="pointer-events-none absolute left-1/2 top-1/2 h-[75%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/25 blur-3xl" />}

      {/* side panels: the office desk on the left, the empty chair on the right */}
      {(["left", "right"] as const).map((side) => (
        <div key={side}
          className={cn("absolute top-[8%] h-[78%] overflow-hidden", side === "left" ? "right-1/2" : "left-1/2")}
          style={{
            width: `min(42%, ${pw * 1.35}px)`, [side === "left" ? "marginRight" : "marginLeft"]: pw * 0.38,
            backgroundImage: `url(${side === "left" ? deskPhoto : chairPhoto})`, backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
            backgroundPosition: side === "left" ? "100% 50%" : "0% 50%",
            // no frame: every edge melts into the background, the outer side the most
            WebkitMaskImage: `${side === "left" ? "linear-gradient(90deg,transparent 0%,#000 55%,#000 100%)" : "linear-gradient(270deg,transparent 0%,#000 55%,#000 100%)"},linear-gradient(180deg,transparent 0%,#000 28%,#000 72%,transparent 100%)`,
            WebkitMaskComposite: "source-in",
            maskImage: `${side === "left" ? "linear-gradient(90deg,transparent 0%,#000 55%,#000 100%)" : "linear-gradient(270deg,transparent 0%,#000 55%,#000 100%)"},linear-gradient(180deg,transparent 0%,#000 28%,#000 72%,transparent 100%)`,
            maskComposite: "intersect",
          }}>
          {/* fade toward the outer edge so the phone stays the focus */}
          <div className="absolute inset-0 bg-[#070b14]/25" />
        </div>
      ))}

      <NetworkLines />

      {/* phone, centred */}
      <div className="absolute left-1/2 top-1/2" style={{ width: PHONE_W + BEZEL * 2, height: PHONE_H + BEZEL * 2, transform: `translate(-50%, -50%) scale(${scale})` }}>
        <div className="relative h-full w-full rounded-[54px] bg-gradient-to-b from-[#4a55c8] via-[#2a3290] to-[#4a55c8] p-[3px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9),0_0_60px_-10px_rgba(80,110,255,0.45)]">
          <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[51px] bg-[#05080f] p-[7px]">
            <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[44px] bg-background text-foreground">
              {/* status bar */}
              <div className="flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-[15px] font-semibold">
                <span>9:41</span>
                <span className="absolute left-1/2 top-2.5 h-7 w-28 -translate-x-1/2 rounded-full bg-black" />
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-4 rounded-sm bg-foreground/90" /><span className="h-3 w-6 rounded-[4px] border border-foreground/70" /></span>
              </div>
              {/* app header */}
              <div className="flex h-12 shrink-0 items-center gap-2.5 px-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10"><Menu className="h-4 w-4" /></span>
                <img src={logo} alt="" className="h-7 w-7" />
                <span className="text-[17px] font-semibold">Poscura</span>
                <span className="ml-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/10"><ClipboardList className="h-4 w-4" /></span>
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10"><Bell className="h-4 w-4" /><span className="absolute -right-0.5 -top-0.5 h-4 min-w-4 rounded-full bg-destructive px-1 text-center text-[10px] font-bold leading-4 text-white">3</span></span>
              </div>
              {/* the real live monitoring screen */}
              <div className="mx-[25px] mt-2 overflow-hidden rounded-2xl border border-white/[0.07] [&_[data-screen]]:bg-transparent">
                <LivePostureView timeLeft="19:15" onEnd={() => {}} frame={CAM} still={{ src: girlPhoto, pos: "88% 50%" }} />
              </div>
              {/* tab bar */}
              <div className="mt-auto grid h-[64px] shrink-0 grid-cols-4 border-t border-white/[0.06] pb-2 text-[10.5px]">
                {[{ I: Home, t: "Dashboard" }, { I: Activity, t: "Monitor", on: true }, { I: Dumbbell, t: "Workout" }, { I: Users, t: "Community" }].map(({ I, t, on }) => (
                  <span key={t} className={cn("flex flex-col items-center justify-center gap-1", on ? "text-primary" : "text-muted-foreground")}><I className="h-5 w-5" />{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** soft network lines over the sides of a hero picture (decorative) */
export function NetworkLines({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}>
      {EDGES.map(([a, b], i) => (
        <line key={i} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} stroke="#5fd3f3" strokeOpacity={0.35} strokeWidth={1.2} />
      ))}
      {NODES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 5 : 3.2} fill="#5fd3f3" fillOpacity={i % 3 === 0 ? 0.85 : 0.55} />)}
    </svg>
  );
}
