/**
 * Sample workout video (decorative): the woman from the Home picture doing four neck exercises.
 * Each exercise moves between the resting pose and its own pose twice, with a slow push-in,
 * under a video-style bar (progress, time, sound, full screen) like the guided workout player.
 */
import { useEffect, useState } from "react";
import { Maximize, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import neutral from "@/assets/exercise/neutral.jpg";
import chinTuck from "@/assets/exercise/chin-tuck.jpg";
import headBow from "@/assets/exercise/head-bow.jpg";
import sideBend from "@/assets/exercise/side-bend.jpg";
import neckStretch from "@/assets/exercise/neck-stretch.jpg";

const EXERCISES = [
  { name: "Chin Tuck", src: chinTuck },
  { name: "Neck Flexion", src: headBow },
  { name: "Side Neck Bend", src: sideBend },
  { name: "Neck Stretch", src: neckStretch },
];
const EACH = 9; // seconds per exercise
const TOTAL = EACH * EXERCISES.length;
// within an exercise: two holds of the exercise pose, resting pose in between
const holding = (t: number) => (t >= 1.2 && t < 3.6) || (t >= 5.2 && t < 7.6);
const clock = (s: number) => `00:${String(Math.floor(s)).padStart(2, "0")}`;

export function ExerciseVideo({ className, pos = "62% 50%" }: { className?: string; pos?: string }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const id = window.setInterval(() => setT(((performance.now() - start) / 1000) % TOTAL), 100);
    return () => window.clearInterval(id);
  }, []);
  const i = Math.floor(t / EACH);
  const local = t - i * EACH;
  const on = holding(local);
  const img = "absolute inset-0 h-full w-full select-none object-cover";

  return (
    <div className={cn("absolute inset-0 overflow-hidden bg-[#070b14]", className)}>
      {/* slow push-in per exercise; the resting pose underneath, each exercise pose fades in on top */}
      <div key={i} className="absolute inset-0 animate-[exzoom_9s_linear_both]">
        <img src={neutral} alt="" draggable={false} className={img} style={{ objectPosition: pos }} />
        {EXERCISES.map((e, k) => (
          <img key={e.name} src={e.src} alt="" draggable={false} className={cn(img, "transition-opacity duration-700 ease-in-out")}
            style={{ objectPosition: pos, opacity: k === i && on ? 1 : 0 }} />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/50 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent" />

      <span key={"n" + i} className="absolute left-3 top-3 inline-flex animate-in fade-in items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md duration-500">
        <span className="tabular-nums text-white/60">{i + 1}/{EXERCISES.length}</span>{EXERCISES[i].name}
      </span>

      <div className="absolute inset-x-3 bottom-3">
        <div className="flex items-center justify-between text-[11.5px] font-medium tabular-nums text-white/85">
          <span>{clock(t)} <span className="text-white/45">|</span> {clock(TOTAL)}</span>
          <span className="flex items-center gap-3 text-white/85"><Volume2 className="h-4 w-4" /><Maximize className="h-4 w-4" /></span>
        </div>
        {/* one segment per exercise */}
        <div className="mt-2 flex gap-1">
          {EXERCISES.map((e, k) => (
            <span key={e.name} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
              <span className="block h-full rounded-full bg-primary" style={{ width: `${k < i ? 100 : k > i ? 0 : (local / EACH) * 100}%` }} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
