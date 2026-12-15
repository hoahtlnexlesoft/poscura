import { useId } from "react";

/** History before any program has ended: faint placeholder rows (the shape a finished program will take, with a slow
 *  shimmer passing over them), fading out under an animated rewind-clock badge and the same two lines of copy. */
export function NoHistory() {
  return (
    <div className="relative overflow-hidden rounded-[18px] border border-dashed border-white/[0.08] bg-white/[0.015] px-4 pb-5 pt-4">
      {/* ghost rows: ring + two bars + score, like a real history row */}
      <div aria-hidden className="grid gap-2 [mask-image:linear-gradient(to_bottom,#000_10%,transparent_95%)]">
        {[0.9, 0.7, 0.5].map((w, i) => (
          <div key={i} className="relative flex items-center gap-3 overflow-hidden rounded-[14px] bg-white/[0.025] px-3 py-2.5 ring-1 ring-inset ring-white/[0.04]" style={{ opacity: 1 - i * 0.25 }}>
            <span className="h-9 w-9 shrink-0 rounded-full border-[3px] border-white/[0.07]" />
            <span className="grid flex-1 gap-1.5">
              <span className="h-2.5 rounded-full bg-white/[0.08]" style={{ width: `${w * 60}%` }} />
              <span className="h-2 rounded-full bg-white/[0.05]" style={{ width: `${w * 40}%` }} />
            </span>
            <span className="h-2.5 w-8 rounded-full bg-white/[0.06]" />
            <span className="nh-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" style={{ animationDelay: `${i * 0.35}s` }} />
          </div>
        ))}
      </div>
      <div className="relative -mt-12 grid justify-items-center text-center">
        <HistoryBadge />
        <div className="mt-3 text-[14px] font-semibold">No history yet</div>
        <p className="mt-1 max-w-[240px] text-[12.5px] leading-snug text-muted-foreground">Programs you finish will show up here.</p>
      </div>
    </div>
  );
}

/** a glowing glass disc with a rewind clock: the arrow arc draws itself, the hands turn back,
 *  a light orbits the rim and soft ripples breathe out */
function HistoryBadge() {
  const id = useId().replace(/:/g, "");
  return (
    <span aria-hidden className="relative grid h-[68px] w-[68px] place-items-center">
      {/* ripples */}
      <span className="nh-ripple absolute inset-1 rounded-full border border-primary/40" />
      <span className="nh-ripple absolute inset-1 rounded-full border border-cyan-300/30" style={{ animationDelay: "1.4s" }} />
      {/* halo */}
      <span className="absolute inset-0 rounded-full bg-primary/25 blur-xl" />
      {/* orbiting light on a conic rim */}
      <span className="nh-spin absolute inset-[3px] rounded-full" style={{ background: "conic-gradient(from 0deg, transparent 0 70%, rgba(103,232,249,0.0) 72%, rgba(103,232,249,0.9) 96%, transparent 100%)", mask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))", WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))" }} />
      {/* glass disc */}
      <span className="relative grid h-[54px] w-[54px] place-items-center rounded-full bg-gradient-to-b from-[#1c2a44] to-[#0d1424] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_12px_28px_-12px_var(--color-primary)] ring-1 ring-white/[0.1]">
        <span className="absolute inset-x-4 top-[3px] h-2.5 rounded-full bg-gradient-to-b from-white/[0.08] to-transparent" />
        <svg viewBox="0 0 32 32" className="relative h-[30px] w-[30px] overflow-visible">
          <defs>
            <linearGradient id={`nh-g-${id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#67e8f9" />
              <stop offset="1" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
          {/* rewind arc (counter-clockwise) with its arrow head */}
          <path d="M6.2 11.5 A11 11 0 1 1 5.4 20" fill="none" stroke={`url(#nh-g-${id})`} strokeOpacity="0.35" strokeWidth="2.4" strokeLinecap="round" />
          <path className="nh-draw" d="M6.2 11.5 A11 11 0 1 1 5.4 20" fill="none" stroke={`url(#nh-g-${id})`} strokeWidth="2.4" strokeLinecap="round" pathLength={100} style={{ filter: "drop-shadow(0 0 2px rgba(103,232,249,0.7))" }} />
          <path d="M3.6 6.8 L6.2 11.8 L11.3 9.9" fill="none" stroke="#67e8f9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          {/* hands */}
          <g className="nh-hour" style={{ transformOrigin: "16px 16px" }}><line x1="16" y1="16" x2="16" y2="10.2" stroke="#e2f3ff" strokeWidth="2.2" strokeLinecap="round" /></g>
          <g className="nh-min" style={{ transformOrigin: "16px 16px" }}><line x1="16" y1="16" x2="20.2" y2="18.6" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" /></g>
          <circle cx="16" cy="16" r="1.6" fill="#e2f3ff" />
        </svg>
      </span>
    </span>
  );
}
