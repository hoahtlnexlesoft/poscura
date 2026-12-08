import logo from "@/assets/poscura-logo.png";

/* stylised camera view of a person at a desk: pose keypoints and bones, the spine line with its angle,
   framing corners and a scan line sweeping down — what Poscura does, without words */
const KP: Record<string, [number, number]> = {
  nose: [160, 136], ls: [112, 168], rs: [208, 168], le: [92, 240], re: [228, 240], lw: [122, 300], rw: [198, 300], lh: [130, 300], rh: [190, 300], neck: [160, 160], mid: [160, 300],
};
const BONES: [string, string][] = [["ls", "rs"], ["ls", "le"], ["le", "lw"], ["rs", "re"], ["re", "rw"], ["ls", "lh"], ["rs", "rh"], ["lh", "rh"], ["nose", "neck"]];
export function PoseScan() {
  return (
    <div className="relative aspect-[320/360] h-full max-h-[400px] w-auto max-w-full">
      <svg viewBox="0 0 320 360" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id="lg-body" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#1f8bff" stopOpacity=".28" /><stop offset="1" stopColor="#18c29c" stopOpacity=".05" /></linearGradient>
          <linearGradient id="lg-scan" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#1f8bff" stopOpacity="0" /><stop offset=".85" stopColor="#1f8bff" stopOpacity=".28" /><stop offset="1" stopColor="#7cc4ff" stopOpacity=".9" /></linearGradient>
          <clipPath id="lg-clip"><rect x="20" y="20" width="280" height="320" rx="18" /></clipPath>
        </defs>
        {/* framing corners */}
        {[[20, 20, 1, 1], [300, 20, -1, 1], [20, 340, 1, -1], [300, 340, -1, -1]].map(([x, y, dx, dy], i) => (
          <path key={i} d={`M${x} ${y + dy * 26} V${y} H${x + dx * 26}`} fill="none" stroke="rgb(255 255 255 / 0.35)" strokeWidth="2" strokeLinecap="round" />
        ))}
        {/* silhouette */}
        <path d="M160 52c-26 0-44 20-44 44 0 20 11 34 26 41v13c-30 6-58 14-64 46l-12 76c-2 14 6 24 20 26l54 2h40l54-2c14-2 22-12 20-26l-12-76c-6-32-34-40-64-46v-13c15-7 26-21 26-41 0-24-18-44-44-44z" fill="url(#lg-body)" stroke="rgb(255 255 255 / 0.10)" />
        {/* desk */}
        <rect x="44" y="306" width="232" height="8" rx="4" fill="rgb(255 255 255 / 0.10)" />
        {/* bones */}
        {BONES.map(([a, b]) => <line key={a + b} x1={KP[a][0]} y1={KP[a][1]} x2={KP[b][0]} y2={KP[b][1]} stroke="rgb(255 255 255 / 0.55)" strokeWidth="1.6" strokeLinecap="round" />)}
        {/* spine + vertical reference and the angle between them */}
        <line x1="160" y1="160" x2="160" y2="300" stroke="rgb(255 255 255 / 0.25)" strokeDasharray="3 5" />
        <line x1="160" y1="300" x2="170" y2="164" stroke="#18c29c" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M160 250 A50 50 0 0 1 166.5 250.4" fill="none" stroke="#18c29c" strokeWidth="2" />
        {/* keypoints */}
        {Object.entries(KP).filter(([k]) => k !== "mid" && k !== "neck" && k !== "nose").map(([k, [x, y]], i) => (
          <g key={k}>
            <circle cx={x} cy={y} r="4" fill="#1f8bff" className="ps-pulse" style={{ animationDelay: `${i * 260}ms` }} />
            <circle cx={x} cy={y} r="4.5" fill="#0b1220" stroke="#7cc4ff" strokeWidth="1.8" />
            <circle cx={x} cy={y} r="1.6" fill="#7cc4ff" />
          </g>
        ))}
        <g>
          <circle cx="160" cy="160" r="5" fill="#0b1220" stroke="#18c29c" strokeWidth="2" />
          <circle cx="160" cy="300" r="5" fill="#0b1220" stroke="#18c29c" strokeWidth="2" />
        </g>
        {/* the logo is the head: soft halo, ring, then the mark */}
        <circle cx="160" cy="96" r="50" fill="#1f8bff" fillOpacity=".3" className="lg-breathe" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
        <image href={logo} x="118" y="54" width="84" height="84" />
        <circle cx="160" cy="96" r="41.2" fill="none" stroke="rgb(124 196 255 / 0.45)" strokeWidth="1.5" />
        {/* scan line */}
        <g clipPath="url(#lg-clip)"><rect className="lg-scan" x="20" y="-60" width="280" height="60" fill="url(#lg-scan)" /></g>
      </svg>
    </div>
  );
}
