import { useId } from "react";

/* big glowing curves: a sphere edge sweeping in from the top right behind the logo, and a wave rising across the bottom (decorative) */
export function LightArcs() {
  // ids are per instance: the phone copy is display:none on wide screens, and a gradient defined there would not paint
  const k = useId().replace(/:/g, "");
  return (
    <>
    <svg viewBox="0 0 400 860" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id={`lg-fill-top-${k}`} x1="1" y1="0" x2="0.2" y2="0.6"><stop offset="0" stopColor="#2b6fe8" stopOpacity="0.22" /><stop offset="0.55" stopColor="#163f9c" stopOpacity="0.1" /><stop offset="1" stopColor="#0b1d4d" stopOpacity="0" /></linearGradient>
        <linearGradient id={`lg-fill-mid-${k}`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e56c8" stopOpacity="0.12" /><stop offset="1" stopColor="#0b1d4d" stopOpacity="0" /></linearGradient>
        <linearGradient id={`lg-fill-bot-${k}`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2563eb" stopOpacity="0.18" /><stop offset="1" stopColor="#0a1a44" stopOpacity="0" /></linearGradient>
        <linearGradient id={`lg-rim-top-${k}`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe3ff" /><stop offset="0.45" stopColor="#5aa8ff" /><stop offset="1" stopColor="#3d8bff" stopOpacity="0" /></linearGradient>
        <linearGradient id={`lg-rim-bot-${k}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3d8bff" stopOpacity="0" /><stop offset="0.55" stopColor="#5aa8ff" stopOpacity="0.8" /><stop offset="1" stopColor="#cfeaff" /></linearGradient>
        <filter id={`lg-glow-${k}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      {/* top: outer sphere edge */}
      <path d="M 400 50 C 330 120, 230 175, 120 205 C 70 218, 30 232, 0 250 L 0 0 L 400 0 Z" fill={`url(#lg-fill-top-${k})`} />
      <path d="M 400 50 C 330 120, 230 175, 120 205 C 70 218, 30 232, 0 250" fill="none" stroke={`url(#lg-rim-top-${k})`} strokeWidth="7" filter={`url(#lg-glow-${k})`} opacity="0.9" />
      <path d="M 400 50 C 330 120, 230 175, 120 205 C 70 218, 30 232, 0 250" fill="none" stroke={`url(#lg-rim-top-${k})`} strokeWidth="1.6" />
      {/* top: inner band */}
      <path d="M 400 150 C 320 175, 250 230, 190 300 C 140 360, 70 400, 0 420 L 0 250 C 30 232, 70 218, 120 205 C 230 175, 330 120, 400 50 Z" fill={`url(#lg-fill-mid-${k})`} />
      <path d="M 400 150 C 320 175, 250 230, 190 300 C 140 360, 70 400, 0 420" fill="none" stroke={`url(#lg-rim-top-${k})`} strokeWidth="1" opacity="0.25" />
    </svg>
    {/* the bottom wave has its own layer pinned to the bottom edge, so wide or short screens never crop it away */}
    <svg viewBox="0 0 400 860" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
      {/* bottom wave (lower on the short form pane of wide screens) */}
      <g>
      <path d="M 0 850 C 110 862, 220 812, 300 782 C 340 767, 375 760, 400 757 L 400 920 L 0 920 Z" fill={`url(#lg-fill-bot-${k})`} />
      <path d="M 0 850 C 110 862, 220 812, 300 782 C 340 767, 375 760, 400 757" fill="none" stroke={`url(#lg-rim-bot-${k})`} strokeWidth="7" filter={`url(#lg-glow-${k})`} opacity="0.85" />
      <path d="M 0 850 C 110 862, 220 812, 300 782 C 340 767, 375 760, 400 757" fill="none" stroke={`url(#lg-rim-bot-${k})`} strokeWidth="1.6" />
      <path d="M 90 900 C 180 872, 280 838, 400 815" fill="none" stroke={`url(#lg-rim-bot-${k})`} strokeWidth="1" opacity="0.4" />
      </g>
    </svg>
    </>
  );
}

