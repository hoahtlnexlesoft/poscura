/**
 * Sample workout video (decorative): the woman from the Home picture doing the neck exercises,
 * real clips made with Google Flow, played one after another on a loop, muted,
 * under a video-style bar (exercise name, time, per-exercise progress, sound, full screen).
 */
import { useEffect, useRef, useState } from "react";
import { Maximize, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import chinTuck from "@/assets/exercise/chin-tuck.mp4";
import chinTuckPoster from "@/assets/exercise/chin-tuck.jpg";
import neckFlexion from "@/assets/exercise/neck-flexion.mp4";
import neckFlexionPoster from "@/assets/exercise/neck-flexion.jpg";
import sideBend from "@/assets/exercise/side-bend.mp4";
import sideBendPoster from "@/assets/exercise/side-bend.jpg";
import neckStretch from "@/assets/exercise/neck-stretch.mp4";
import neckStretchPoster from "@/assets/exercise/neck-stretch.jpg";

const CLIPS = [
  { name: "Chin Tuck", src: chinTuck, poster: chinTuckPoster },
  { name: "Neck Flexion", src: neckFlexion, poster: neckFlexionPoster },
  { name: "Side Neck Bend", src: sideBend, poster: sideBendPoster },
  { name: "Neck Stretch", src: neckStretch, poster: neckStretchPoster },
];
const LEN = 8; // seconds per clip
const clock = (s: number) => `00:${String(Math.floor(s)).padStart(2, "0")}`;

export function ExerciseVideo({ className }: { className?: string }) {
  const [i, setI] = useState(0);
  const [t, setT] = useState(0);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {});
  }, [i]);

  const clip = CLIPS[i];
  return (
    <div className={cn("absolute inset-0 overflow-hidden bg-[#070b14]", className)}>
      <video
        key={clip.src}
        ref={ref}
        src={clip.src}
        poster={clip.poster}
        muted
        autoPlay
        playsInline
        preload="auto"
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onEnded={() => { setT(0); setI((n) => (n + 1) % CLIPS.length); }}
        className="absolute inset-0 h-full w-full animate-in fade-in object-cover duration-500"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent" />

      <span key={"n" + i} className="absolute left-3 top-3 inline-flex animate-in fade-in items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md duration-500">
        <span className="tabular-nums text-white/60">{i + 1}/{CLIPS.length}</span>{clip.name}
      </span>

      <div className="absolute inset-x-3 bottom-3">
        <div className="flex items-center justify-between text-[11.5px] font-medium tabular-nums text-white/85">
          <span>{clock(i * LEN + t)} <span className="text-white/45">|</span> {clock(CLIPS.length * LEN)}</span>
          <span className="flex items-center gap-3"><Volume2 className="h-4 w-4" /><Maximize className="h-4 w-4" /></span>
        </div>
        {/* one segment per exercise */}
        <div className="mt-2 flex gap-1">
          {CLIPS.map((c, k) => (
            <span key={c.name} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
              <span className="block h-full rounded-full bg-primary" style={{ width: `${k < i ? 100 : k > i ? 0 : Math.min(100, (t / LEN) * 100)}%` }} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
