import { ScoreGauge } from "@/components/ScoreGauge";

/* One source for the Posture Monitor's session length, history and idle status bar, so phones, foldables
   and the desktop app show the same numbers and words. */

export const SESSION_SECONDS = 40 * 60;

export const MONITOR_HISTORY = [
  { date: "Aug 13, 2025", duration: 20, score: 74 },
  { date: "Aug 12, 2025", duration: 35, score: 81 },
  { date: "Aug 11, 2025", duration: 42, score: 88 },
];

export function MonitorHistoryList({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="space-y-2">
      {MONITOR_HISTORY.map((m) => (
        <button key={m.date} onClick={onOpen}
          className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-2.5 text-left transition hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
          <ScoreGauge value={m.score} size={60} />
          <div className="flex-1">
            <div className="text-sm font-semibold">{m.date}</div>
            <div className="mt-0.5 text-[11px] text-primary">View detail ›</div>
          </div>
          <div className="text-right">
            <div className="text-base font-bold">{m.duration}</div>
            <div className="text-[10px] text-muted-foreground">min</div>
          </div>
        </button>
      ))}
    </div>
  );
}

/** the bar under the camera before a session starts: posture now (Ready) · session length (Not started) */
export function IdleStatusBar() {
  return (
    <div className="@container border-t border-white/[0.06]">
      <div className="grid h-[76px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 overflow-hidden px-4 @max-[360px]:px-3 @max-[240px]:gap-1.5 @max-[240px]:px-2.5">
        <div className="min-w-0">
          <div className="text-[9px] font-medium uppercase tracking-[0.1em] text-muted-foreground @max-[240px]:hidden!">Posture now</div>
          <div className="mt-1.5 text-[20px] font-semibold leading-none tracking-tight text-muted-foreground/70 @max-[240px]:mt-0! @max-[240px]:text-[16px]!">Ready</div>
          <div className="mt-1 truncate text-[11px] text-muted-foreground @max-[400px]:hidden!">Sit tall, face the camera</div>
        </div>
        <span className="h-12 w-12 @max-[240px]:h-10! @max-[240px]:w-10!" aria-hidden />
        <div className="text-right leading-none">
          <div className="text-[9px] font-medium uppercase tracking-[0.1em] text-muted-foreground @max-[240px]:hidden!">Session</div>
          <div className="mt-1.5 text-[20px] font-semibold tabular-nums text-muted-foreground/80 @max-[240px]:mt-0! @max-[240px]:text-[16px]!">{String(SESSION_SECONDS / 60).padStart(2, "0")}:00</div>
          <div className="mt-1 whitespace-nowrap text-[11px] text-muted-foreground @max-[240px]:hidden!">Not started</div>
        </div>
      </div>
    </div>
  );
}
