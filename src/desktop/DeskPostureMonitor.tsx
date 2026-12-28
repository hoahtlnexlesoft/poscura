import { useEffect, useRef, useState } from "react";
import { Camera, Play, RotateCw, Settings, BookOpen } from "lucide-react";
import { DiscomfortDialog } from "@/components/DiscomfortDialog";
import { PostureSummary } from "@/components/PostureSummary";
import { CameraSettingDialog } from "@/components/CameraSettingDialog";
import { cn } from "@/lib/utils";
import { Panel, btn, Page } from "./ui";
import { SetupGuideDialog } from "@/components/SetupGuideDialog";
import { LivePostureView } from "@/components/LivePostureView";
import { MonitoringTimeLeft } from "@/components/MonitoringTimeLeft";
import { SESSION_SECONDS as SESSION, MonitorHistoryList, IdleStatusBar } from "@/components/MonitorShared";


export function DeskPostureMonitor({ initialReport }: { initialReport?: string }) {
  const [running, setRunning] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [left, setLeft] = useState(SESSION);
  const [discomfort, setDiscomfort] = useState(false);
  const [report, setReport] = useState(!!initialReport);
  const [camOpen, setCamOpen] = useState(false);
  const [cam, setCam] = useState("Camera Setting");
  const [spin, setSpin] = useState(false);
  const t = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    if (!running) return;
    t.current = setInterval(() => setLeft((s) => (s <= 1 ? (stop(), 0) : s - 1)), 1000);
    return () => clearInterval(t.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  const stop = () => { setRunning(false); clearInterval(t.current); setDiscomfort(true); };

  if (report) return <Page><PostureSummary scenario={initialReport && initialReport !== "1" ? initialReport : undefined} onClose={() => setReport(false)} /></Page>;

  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");

  return (
    <Page wide className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-7 max-[1099px]:grid-cols-1">
      {/* ---------- camera stage: fills the window height, so the feed is the main thing on screen ---------- */}
      <section className="sticky top-7 flex h-[calc(100dvh-56px)] min-h-[460px] flex-col overflow-hidden rounded-[24px] border border-white/[0.06] bg-black max-[1099px]:static max-[1099px]:h-[min(72dvh,640px)]">
        {running ? (
          /* the same live view as on phones: camera picture, angle lines, posture-now and session bar, End */
          <div className="flex min-h-0 flex-1 flex-col"><LivePostureView timeLeft={`${mm}:${ss}`} onEnd={stop} /></div>
        ) : (<>
          <div className="relative min-h-0 flex-1 bg-[radial-gradient(80%_70%_at_50%_45%,#0f1828,#05070b_75%)]">
            <div className="absolute inset-x-4 top-4 z-10 flex justify-between">
              <button onClick={() => setCamOpen(true)} className="inline-flex h-9 items-center gap-2 rounded-full border border-white/10 bg-black/50 px-3.5 text-[12.5px] font-medium text-foreground/85 backdrop-blur transition hover:border-white/25 hover:bg-black/70">
                <Settings className="h-3.5 w-3.5" /> {cam}
              </button>
              <button onClick={() => setGuideOpen(true)} className="inline-flex h-9 items-center gap-2 rounded-full border border-white/10 bg-black/50 px-3.5 text-[12.5px] font-medium text-foreground/85 backdrop-blur transition hover:border-white/25 hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
                <BookOpen className="h-3.5 w-3.5" /> Setup Guide
              </button>
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-[20px] bg-white/[0.04] ring-1 ring-inset ring-white/10"><Camera className="h-7 w-7 text-muted-foreground" strokeWidth={1.6} /></span>
              <p className="text-[13.5px] text-muted-foreground">Camera feed will appear here</p>
              <button onClick={() => { setLeft(SESSION); setRunning(true); }} className={btn.primary}><Play className="h-4 w-4 fill-current" /> Start monitoring</button>
            </div>
          </div>
          {/* same bar as on phones before a session: Posture now · Ready, Session 40:00 · Not started */}
          <div className="bg-[#0b111c]"><IdleStatusBar /></div>
        </>)}
      </section>

      {/* ---------- right: time left, then history at its own height (scrolls only if it would run past the stage) ---------- */}
      <div className="sticky top-7 flex max-h-[calc(100dvh-56px)] flex-col gap-7 max-[1099px]:static max-[1099px]:max-h-none">
        <MonitoringTimeLeft />

        <Panel className="flex min-h-0 flex-col" title="History" action={
          <button onClick={() => { setSpin(true); setTimeout(() => setSpin(false), 900); }} aria-label="Refresh" className={cn(btn.icon, "h-8 w-8")}><RotateCw className={cn("h-3.5 w-3.5", spin && "animate-spin")} /></button>
        } bodyClass="mac-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-4 max-[1099px]:max-h-[420px]">
          <MonitorHistoryList onOpen={() => setReport(true)} />
        </Panel>
      </div>

      <DiscomfortDialog open={discomfort} onClose={() => setDiscomfort(false)} onSubmit={() => { setDiscomfort(false); setReport(true); }} onSkip={() => { setDiscomfort(false); setReport(true); }} />
      <CameraSettingDialog open={camOpen} onClose={() => setCamOpen(false)} onConnect={(s) => setCam(s)} />
      <SetupGuideDialog open={guideOpen} onOpenChange={setGuideOpen} variant="wide" onStart={() => { setLeft(SESSION); setRunning(true); }} />
    </Page>
  );
}
