import { History } from "lucide-react";

/** History before any program has ended: faint placeholder rows (the shape a finished program will take),
 *  fading out under a small badge and the same two lines of copy — nothing to act on yet. */
export function NoHistory() {
  return (
    <div className="relative overflow-hidden rounded-[18px] border border-dashed border-white/[0.08] bg-white/[0.015] px-4 pb-5 pt-4">
      {/* ghost rows: ring + two bars + score, like a real history row */}
      <div aria-hidden className="grid gap-2 [mask-image:linear-gradient(to_bottom,#000_10%,transparent_95%)]">
        {[0.9, 0.7, 0.5].map((w, i) => (
          <div key={i} className="flex items-center gap-3 rounded-[14px] bg-white/[0.025] px-3 py-2.5 ring-1 ring-inset ring-white/[0.04]" style={{ opacity: 1 - i * 0.25 }}>
            <span className="h-9 w-9 shrink-0 rounded-full border-[3px] border-white/[0.07]" />
            <span className="grid flex-1 gap-1.5">
              <span className="h-2.5 rounded-full bg-white/[0.08]" style={{ width: `${w * 60}%` }} />
              <span className="h-2 rounded-full bg-white/[0.05]" style={{ width: `${w * 40}%` }} />
            </span>
            <span className="h-2.5 w-8 rounded-full bg-white/[0.06]" />
          </div>
        ))}
      </div>
      <div className="relative -mt-10 grid justify-items-center text-center">
        <span className="relative grid h-12 w-12 place-items-center rounded-full bg-[#121a2b] text-primary shadow-[0_10px_24px_-10px_var(--color-primary)] ring-1 ring-primary/25">
          <span aria-hidden className="absolute -inset-2 rounded-full ring-1 ring-primary/[0.08]" />
          <History className="h-5 w-5" />
        </span>
        <div className="mt-3 text-[14px] font-semibold">No history yet</div>
        <p className="mt-1 max-w-[240px] text-[12.5px] leading-snug text-muted-foreground">Programs you finish will show up here.</p>
      </div>
    </div>
  );
}
