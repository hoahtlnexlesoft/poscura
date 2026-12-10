import seatedScan from "@/assets/seated-scan.png";
import { cn } from "@/lib/utils";

/** The hero visual from poscura.ca (the app watching a desk worker, network lines around), so the app matches the website. */
export const SITE_HERO = "https://poscura.ca/assets/core/hero.png";

const fade =
  "linear-gradient(90deg,transparent 0,#000 14%,#000 86%,transparent 100%),linear-gradient(180deg,transparent 0,#000 8%,#000 82%,transparent 100%)";

/**
 * Fills its box (object-cover) centred on the phone, so the side photos crop first and the phone reads large;
 * edges fade into whatever sits behind. Falls back to the seated scan if the site image cannot load.
 */
export function SiteHero({ className, glow = true }: { className?: string; glow?: boolean }) {
  return (
    <div className={cn("relative", className)}>
      {glow && <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/25 blur-3xl" />}
      <img
        src={SITE_HERO}
        alt=""
        draggable={false}
        onError={(e) => {
          const i = e.currentTarget;
          if (i.src !== seatedScan) { i.src = seatedScan; i.style.cssText = ""; i.className = "absolute inset-0 m-auto h-[min(200px,90%)] aspect-square select-none rounded-full"; }
        }}
        style={{ WebkitMaskImage: fade, WebkitMaskComposite: "source-in", maskImage: fade, maskComposite: "intersect" }}
        className="absolute inset-0 h-full w-full select-none object-cover object-[50%_42%]"
      />
    </div>
  );
}
