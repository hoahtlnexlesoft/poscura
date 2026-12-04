import { useGoBack } from "@/hooks/useGoBack";
import { BackButton } from "@/components/BackButton";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, Clock, X, PersonStanding } from "lucide-react";
import { useDesk } from "@/desktop/useDesk";
import { PageHead } from "@/desktop/ui";
import { cn } from "@/lib/utils";
import bodyImg from "@/assets/body-discomfort.png";

export const Route = createFileRoute("/discomfort")({ component: DiscomfortPage });

type Part = "head" | "neck" | "leftShoulder" | "rightShoulder" | "upperBack" | "midBack" | "lowerBack" | "leftHip" | "rightHip" | "leftKnee" | "rightKnee";

const partLabels: Record<Part, string> = {
  head: "Head", neck: "Neck", leftShoulder: "L Shoulder", rightShoulder: "R Shoulder",
  upperBack: "Upper back", midBack: "Mid back", lowerBack: "Lower back",
  leftHip: "L Hip", rightHip: "R Hip", leftKnee: "L Knee", rightKnee: "R Knee",
};

const ZONES: Array<{ p: Part; style: React.CSSProperties }> = [
            { p: "head", style: { top: "2%", left: "38%", width: "24%", height: "12%", borderRadius: "50%" } },
            { p: "neck", style: { top: "13%", left: "42%", width: "16%", height: "5%" } },
            { p: "leftShoulder", style: { top: "16%", left: "10%", width: "26%", height: "10%", borderRadius: "40%" } },
            { p: "rightShoulder", style: { top: "16%", left: "64%", width: "26%", height: "10%", borderRadius: "40%" } },
            { p: "upperBack", style: { top: "21%", left: "35%", width: "30%", height: "11%" } },
            { p: "midBack", style: { top: "32%", left: "36%", width: "28%", height: "10%" } },
            { p: "lowerBack", style: { top: "41%", left: "30%", width: "40%", height: "10%" } },
            { p: "leftHip", style: { top: "50%", left: "24%", width: "24%", height: "9%" } },
            { p: "rightHip", style: { top: "50%", left: "52%", width: "24%", height: "9%" } },
            { p: "leftKnee", style: { top: "67%", left: "30%", width: "18%", height: "6%" } },
            { p: "rightKnee", style: { top: "67%", left: "52%", width: "18%", height: "6%" } },
          ];

function DiscomfortPage() {
  const goBackHome = useGoBack("/");
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Set<Part>>(new Set());
  const [hours, setHours] = useState(0);
  const [levels, setLevels] = useState<Record<string, number>>({});

  const toggle = (p: Part) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(p)) next.delete(p);
      else { next.add(p); setLevels((l) => ({ ...l, [p]: l[p] ?? 3 })); }
      return next;
    });

  const severityFor = (v: number) => {
    if (v <= 0) return null;
    if (v <= 3) return { label: "Mild", badge: "bg-sky-100 text-sky-600", accent: "accent-sky-500" };
    if (v <= 6) return { label: "Moderate", badge: "bg-amber-100 text-amber-600", accent: "accent-amber-500" };
    return { label: "Severe", badge: "bg-red-100 text-red-600", accent: "accent-red-500" };
  };

  const desk = useDesk();
  if (desk) return (
    <DeskDiscomfort selected={selected} toggle={toggle} hours={hours} setHours={setHours} levels={levels} setLevels={setLevels}
      severityFor={severityFor} onDone={() => navigate({ to: "/" })} onBack={goBackHome} />
  );

  return (
    <div className="space-y-4 fold:grid fold:grid-cols-2 fold:gap-x-5 land:gap-x-6 hinge-split fold:gap-y-4 fold:space-y-0 fold:items-start">
      <div className="page-head flex items-center gap-3 fold:col-span-2">
        <BackButton onClick={goBackHome} />
        <div className="min-w-0">
          <h1 className="text-[19px] font-semibold leading-tight tracking-tight">Log Discomfort</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Tap areas where you feel pain. Multiple allowed.</p>
        </div>
      </div>

      <div className="glass-card p-4 flex flex-col items-center fold:col-start-1 fold:row-start-3 fold:justify-center fold:min-h-[calc(100dvh-194px)]">
        {/* the figure is sized by screen height so the whole body fits above the pinned Skip / Submit bar */}
        <div className="relative w-auto">
          <img src={bodyImg} alt="Body" className="w-auto h-[calc(100dvh-340px)] min-h-[260px] pointer-events-none select-none fold:h-[calc(100dvh-260px)] fold:min-h-[300px]" draggable={false} />
          {ZONES.map(({ p, style }) => (
            <button key={p} type="button" onClick={() => toggle(p)} aria-label={partLabels[p]} style={style}
              className={cn("absolute transition rounded-xl border",
                selected.has(p) ? "bg-primary/40 border-primary ring-2 ring-primary" : "bg-transparent border-transparent")} />
          ))}
        </div>
        {selected.size > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5 justify-center">
            {[...selected].map((p) => (
              <button key={p} onClick={() => toggle(p)} className="text-[11px] px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30">
                {partLabels[p]} ✕
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4 fold:col-start-2 fold:row-start-3 fold:pb-[88px]">
      <div className="glass-card p-4 space-y-4">
        <div>
          <label className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> Hours seated today: <span className="text-foreground font-medium">{hours}</span>
          </label>
          <input type="range" min={0} max={24} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="mt-2 w-full accent-primary" />
        </div>

        {selected.size > 0 && (
          <div className="space-y-3">
            <label className="text-xs text-muted-foreground">Discomfort level</label>
            {[...selected].map((p) => {
              const v = levels[p] ?? 0;
              const sev = severityFor(v);
              return (
                <div key={p}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm">{partLabels[p]}</span>
                    {sev && <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full", sev.badge)}>{sev.label}</span>}
                  </div>
                  <input type="range" min={0} max={10} value={v}
                    onChange={(e) => setLevels((l) => ({ ...l, [p]: Number(e.target.value) }))}
                    className={cn("w-full", sev?.accent ?? "accent-muted-foreground")} />
                </div>
              );
            })}
          </div>
        )}
      </div>

      </div>

      {/* pinned to the bottom so Skip / Submit are always visible, content fades out behind them */}
      <div className="sticky bottom-0 z-20 -mx-4 -mb-6 fold:mb-0 bg-gradient-to-t from-background from-60% to-transparent px-4 pb-4 pt-6 fold:col-start-2 fold:row-start-3 fold:self-end fold:mx-0 fold:px-0 fold:pb-0">
        <div className="flex gap-3">
          <button onClick={() => navigate({ to: "/" })} className="h-12 flex-[0_0_34%] rounded-full border border-white/10 bg-white/[0.03] text-[15px] font-medium text-muted-foreground transition hover:border-white/20 hover:bg-white/[0.07] hover:text-foreground active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
            Skip
          </button>
          <button onClick={() => navigate({ to: "/" })} className="h-12 flex-1 rounded-full bg-gradient-to-r from-primary to-secondary text-[15px] font-semibold text-white shadow-[0_10px_30px_-12px] shadow-primary transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
            Submit{selected.size > 0 ? ` · ${selected.size} area${selected.size > 1 ? "s" : ""}` : ""}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────── Desktop: figure on the left, one sticky panel on the right with everything you fill in + the actions ───────── */
type Sev = { label: string; badge: string; accent: string } | null;
const sevDesk: Record<string, { chip: string; color: string }> = {
  Mild: { chip: "bg-sky-400/12 text-sky-300 ring-sky-400/25", color: "oklch(0.75 0.13 230)" },
  Moderate: { chip: "bg-amber-400/12 text-amber-300 ring-amber-400/25", color: "oklch(0.8 0.15 75)" },
  Severe: { chip: "bg-red-400/12 text-red-300 ring-red-400/25", color: "oklch(0.68 0.2 25)" },
};

function DeskDiscomfort({ selected, toggle, hours, setHours, levels, setLevels, severityFor, onDone, onBack }: {
  selected: Set<Part>; toggle: (p: Part) => void; hours: number; setHours: (n: number) => void;
  levels: Record<string, number>; setLevels: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  severityFor: (v: number) => Sev; onDone: () => void; onBack: () => void;
}) {
  const list = [...selected];
  return (
    <div className="mx-auto w-full max-w-[1120px]">
      <PageHead title="Log Discomfort" subtitle="Tap areas where you feel pain. Multiple allowed." back={onBack} />
      <div className="grid grid-cols-[minmax(0,1fr)_400px] items-start gap-6 max-[1023px]:grid-cols-1">
        {/* figure */}
        <section data-anim-card className="surface-card relative flex min-h-[calc(100dvh-210px)] items-center justify-center overflow-hidden rounded-[28px] p-8">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative w-auto">
            <img src={bodyImg} alt="Body" draggable={false}
              className="pointer-events-none h-[calc(100dvh-290px)] max-h-[720px] min-h-[380px] w-auto select-none opacity-90 drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)]" />
            {ZONES.map(({ p, style }) => {
              const on = selected.has(p);
              return (
                <button key={p} type="button" onClick={() => toggle(p)} aria-label={partLabels[p]} aria-pressed={on} style={style}
                  className={cn("group absolute rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    on ? "bg-primary/35 ring-2 ring-primary shadow-[0_0_24px_-4px_var(--color-primary)]" : "hover:bg-primary/15 hover:ring-1 hover:ring-primary/50")}>
                  <span className={cn("pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-[calc(100%+6px)] whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[11.5px] font-semibold text-foreground shadow-lg ring-1 ring-white/10 transition",
                    "opacity-0 group-hover:opacity-100")}>{partLabels[p]}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* panel */}
        <aside data-anim-card className="surface-card sticky top-[132px] flex max-h-[calc(100dvh-160px)] flex-col overflow-hidden rounded-[28px] max-[1023px]:static max-[1023px]:max-h-none">
          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            {/* hours */}
            <div>
              <div className="flex items-end justify-between">
                <span className="flex items-center gap-2 text-[13px] text-muted-foreground"><Clock className="h-4 w-4" />Hours seated today</span>
                <span className="text-[28px] font-semibold leading-none tracking-tight tabular-nums">{hours}<span className="ml-1 text-[14px] font-medium text-muted-foreground">h</span></span>
              </div>
              <input type="range" min={0} max={24} value={hours} onChange={(e) => setHours(Number(e.target.value))} aria-label="Hours seated today"
                className="range-calm mt-4" style={{ "--pct": `${(hours / 24) * 100}%` } as React.CSSProperties} />
              <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-muted-foreground/60"><span>0</span><span>12</span><span>24</span></div>
            </div>

            {/* levels */}
            <div className="border-t border-white/[0.06] pt-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[13px] text-muted-foreground">Discomfort level</span>
                {list.length > 0 && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-primary">{list.length}</span>}
              </div>
              {list.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/10 px-6 py-8 text-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.04] text-muted-foreground"><PersonStanding className="h-5 w-5" /></span>
                  <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">Tap areas where you feel pain. Multiple allowed.</p>
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {list.map((p) => {
                    const v = levels[p] ?? 0;
                    const sev = severityFor(v);
                    const d = sev ? sevDesk[sev.label] : null;
                    return (
                      <li key={p} className="rounded-2xl bg-white/[0.025] px-4 pb-4 pt-3 ring-1 ring-inset ring-white/[0.04]">
                        <div className="flex items-center gap-2">
                          <span className="flex-1 text-[14px] font-medium">{partLabels[p]}</span>
                          {sev && d && <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset", d.chip)}>{sev.label}</span>}
                          <span className="w-6 text-right text-[13px] font-semibold tabular-nums">{v}</span>
                          <button type="button" onClick={() => toggle(p)} aria-label={`Remove ${partLabels[p]}`}
                            className="-mr-1.5 flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition hover:bg-white/[0.06] hover:text-foreground">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <input type="range" min={0} max={10} value={v} aria-label={`${partLabels[p]} discomfort level`}
                          onChange={(e) => setLevels((l) => ({ ...l, [p]: Number(e.target.value) }))}
                          className="range-calm mt-3"
                          style={{ "--pct": `${v * 10}%`, "--range": d?.color ?? "var(--color-muted-foreground)" } as React.CSSProperties} />
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* actions live with the form */}
          <div className="flex gap-3 border-t border-white/[0.06] p-5">
            <button onClick={onDone} className="h-11 flex-[0_0_34%] rounded-full text-[14px] font-medium text-muted-foreground ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.05] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">Skip</button>
            <button onClick={onDone} className="h-11 flex-1 rounded-full bg-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_24px_-14px_var(--color-primary)] text-[14px] font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
              Submit{selected.size > 0 ? ` · ${selected.size} area${selected.size > 1 ? "s" : ""}` : ""}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
