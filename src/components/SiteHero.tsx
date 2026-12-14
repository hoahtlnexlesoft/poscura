import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import officePhoto from "@/assets/office-night.jpg"; // the wide night office: desk on the left, city on the right
import { LivePostureView } from "@/components/LivePostureView";

/*
 * Hero visual (sign-in pane): the real Posture Monitor camera view as a floating card (no device frame — it sits on foldables and desktops too),
 * with a desk scene on either side and soft network lines, so the picture always matches the app.
 * Purely decorative: inert, hidden from assistive tech.
 */

// the camera card is laid out at a fixed size and scaled to fit the box
const CAM = { w: 340, h: Math.round((340 * 16) / 9) }; // 9:16 camera frame
const PHONE_W = CAM.w, PHONE_H = CAM.h, BEZEL = 0;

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
      const s = Math.min((height * 0.96) / (PHONE_H + BEZEL * 2), (width * 0.8) / (PHONE_W + BEZEL * 2));
      if (s > 0) setScale(Math.min(s, 1.15)); // big on foldables, not oversized on desktops
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pw = (PHONE_W + BEZEL * 2) * scale;

  return (
    <div ref={boxRef} className={cn("relative overflow-hidden", className)} aria-hidden inert>
      {glow && <div className="pointer-events-none absolute left-1/2 top-1/2 h-[75%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.12] blur-3xl" />}

      {/* side panels: the same night office as the phone's photo — the glowing desk on the left, the city window on the right */}
      {(["left", "right"] as const).map((side) => (
        <div key={side}
          className={cn("absolute top-[8%] h-[78%] overflow-hidden", side === "left" ? "right-1/2" : "left-1/2")}
          style={{
            width: `min(42%, ${pw * 1.35}px)`, [side === "left" ? "marginRight" : "marginLeft"]: pw * 0.38,
            backgroundImage: `url(${officePhoto})`, backgroundRepeat: "no-repeat",
            backgroundSize: side === "left" ? "300% auto" : "320% auto",
            backgroundPosition: side === "left" ? "0% 45%" : "100% 0%",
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

      {/* network lines */}
      <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full">
        {EDGES.map(([a, b], i) => (
          <line key={i} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} stroke="#5fd3f3" strokeOpacity={0.35} strokeWidth={1.2} />
        ))}
        {NODES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 5 : 3.2} fill="#5fd3f3" fillOpacity={i % 3 === 0 ? 0.85 : 0.55} />)}
      </svg>

      {/* camera card, centred */}
      <div className="absolute left-1/2 top-1/2" style={{ width: CAM.w, height: CAM.h, transform: `translate(-50%, -50%) scale(${scale})` }}>
        <div className="relative h-full w-full overflow-hidden rounded-[28px] border border-white/[0.10] bg-background shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9),0_0_60px_-10px_rgba(80,110,255,0.45)] [&_[data-screen]]:bg-transparent">
          <LivePostureView timeLeft="19:15" onEnd={() => {}} frame={CAM} glassBar />
        </div>
      </div>
    </div>
  );
}
