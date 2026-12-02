import { useEffect, useRef } from "react";
import { Play, X } from "lucide-react";
import { primaryBtn } from "@/components/CheckoutBits";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Which clip fits the screen: wide for the open Duo, the desktop app and the desktop web; portrait for phones and the folded Duo. */
export function setupGuideVariant(forceWide = false): "wide" | "phone" {
  if (forceWide) return "wide";
  if (typeof document === "undefined") return "phone";
  const d = document.documentElement.dataset;
  // the open Duo (landscape) gets the wide clip; the folded Duo is a portrait phone, so it gets the portrait clip
  if (d.desktop === "1") return "wide";
  return d.side === "1" && window.innerWidth > window.innerHeight ? "wide" : "phone";
}

const SRC = { wide: "media/setup-guide-desktop.mp4", phone: "media/setup-guide-mobile.mp4?v=3" };

/** Setup Guide: plays the camera set-up clip in a popup (a bottom sheet on phones). */
export function SetupGuideDialog({ open, onOpenChange, variant, onStart }: {
  open: boolean; onOpenChange: (v: boolean) => void; variant: "wide" | "phone"; onStart?: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  // start from the top each time; the tap that opened it lets sound play, otherwise fall back to muted
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      const v = ref.current; if (!v) return;
      v.currentTime = 0;
      v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
    }, 60);
    return () => clearTimeout(t);
  }, [open]);
  const wide = variant === "wide";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()}
        className={cn("flex flex-col gap-0 overflow-hidden rounded-[28px] border-white/[0.08] bg-[#0e1524] p-0 shadow-[0_40px_100px_-30px_rgba(0,0,0,.9)] [&>button:last-child]:hidden",
          wide ? "w-[min(920px,calc(100vw-48px),calc((100dvh-210px)*16/9+40px))] max-w-none"
            : "max-w-[400px] max-[599px]:max-h-[96dvh] max-[599px]:inset-x-0 max-[599px]:bottom-0 max-[599px]:top-auto max-[599px]:w-full max-[599px]:max-w-none max-[599px]:translate-x-0 max-[599px]:translate-y-0 max-[599px]:rounded-b-none max-[599px]:border-x-0 max-[599px]:border-b-0 max-[599px]:data-[state=open]:slide-in-from-bottom-1/2 max-[599px]:data-[state=closed]:slide-out-to-bottom-1/2 max-[599px]:data-[state=open]:zoom-in-100 max-[599px]:data-[state=closed]:zoom-out-100")}>
        {!wide && <span aria-hidden className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-white/20 min-[600px]:hidden" />}
        <div className="flex items-center gap-3 px-5 pb-3 pt-4">
          <div className="min-w-0 flex-1">
            <DialogTitle className="text-[17px] font-semibold tracking-tight">Setup Guide</DialogTitle>
            <DialogDescription className="text-[12.5px] text-muted-foreground">How to place your camera before you start monitoring.</DialogDescription>
          </div>
          <button onClick={() => onOpenChange(false)} aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.08] text-muted-foreground transition hover:border-white/20 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5">
          <video ref={ref} src={SRC[variant]} controls playsInline loop preload="auto"
            className={cn("block w-full rounded-[18px] bg-[#06101f] ring-1 ring-inset ring-white/[0.06]",
              wide ? "aspect-video object-cover" : "mx-auto aspect-[390/720] h-[min(calc(100dvh-250px),640px)] w-auto max-w-full object-cover max-[599px]:h-[min(calc(100dvh-230px),720px)]")} />
        </div>
        {/* watched it — go straight to monitoring */}
        <div className={cn("px-5 pt-4", wide ? "flex justify-end pb-5" : "pb-[max(20px,env(safe-area-inset-bottom))]")}>
          <button onClick={() => { onOpenChange(false); onStart?.(); }}
            className={cn(primaryBtn, "flex flex-none items-center justify-center gap-2", wide ? "h-11 px-6" : "w-full")}>
            <Play className="h-4 w-4 fill-current" /> Start monitoring
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
