import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const LAND_Q = "(min-width: 800px) and (min-height: 600px) and (orientation: landscape)";
/** Prototype: open foldable on the 9:16 option — shows a sample 16:9 camera image in the idle frame for comparison */
export function useTallSample() {
  return useSyncExternalStore(
    (f) => { const m = window.matchMedia(LAND_Q); m.addEventListener("change", f); return () => m.removeEventListener("change", f); },
    () => window.matchMedia(LAND_Q).matches && document.documentElement.dataset.frame === "tall"
      && document.documentElement.dataset.desktop !== "1" && window.innerWidth < 1200,
    () => false,
  );
}
/** Prototype option on open foldables (data-frame="full"): the camera takes the whole screen, history opens in a side sheet. */
export function useFullStage() {
  return useSyncExternalStore(
    (f) => { const m = window.matchMedia(LAND_Q); m.addEventListener("change", f); return () => m.removeEventListener("change", f); },
    () => window.matchMedia(LAND_Q).matches && document.documentElement.dataset.frame === "full"
      && document.documentElement.dataset.desktop !== "1" && window.innerWidth < 1200,
    () => false,
  );
}

/**
 * Sizes a 9:16 frame to use all the height left on screen.
 * `belowRef` (optional) is content that must stay visible under the frame (e.g. the status bar).
 * Returns a ref for the full-width wrapper and the frame's pixel size (null until measured).
 */
export function useFitFrame(belowRef?: React.RefObject<HTMLElement | null>, ratio = 9 / 16, minH = 300) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  const fit = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    const main = el.closest("main");
    const padBottom = main ? parseFloat(getComputedStyle(main).paddingBottom) || 0 : 16;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const below = belowRef?.current?.offsetHeight ?? 0;
    // 2px for the card's borders
    const availH = Math.max(minH, window.innerHeight - top - below - padBottom - 4);
    // On foldables the card shrinks to the 9:16 frame, so size from the layout bound, not the card itself.
    const bound = el.closest("[data-fit-bound]") as HTMLElement | null;
    const twoCol = window.matchMedia("(min-width: 600px)").matches;
    const rail = document.documentElement.dataset.layout === "rail";
    const maxW = bound && (twoCol || rail) ? bound.clientWidth * (twoCol ? 0.6 : 1) - 2 : el.clientWidth;
    // Open foldable in landscape (iPhone Duo / Galaxy Fold on a desk): the camera sees a landscape scene, so the
    // frame becomes a 4:3 landscape view as wide as the left pane (up to the hinge).
    // Prototype option: <html data-frame="tall"> keeps the phone's 9:16 frame instead.
    const land = window.matchMedia("(min-width: 800px) and (min-height: 600px) and (orientation: landscape)").matches
      && document.documentElement.dataset.desktop !== "1" && window.innerWidth < 1200
      && document.documentElement.dataset.frame !== "tall";
    if (land && document.documentElement.dataset.frame === "full") {
      // full-screen stage: as wide as the content area, all the height that is left
      const next = { w: Math.round((bound?.clientWidth ?? el.clientWidth) - 2), h: Math.round(availH) };
      setBox((b) => (b && Math.abs(b.w - next.w) <= 2 && Math.abs(b.h - next.h) <= 3 ? b : next));
      return;
    }
    if (land) {
      const left = el.getBoundingClientRect().left;
      const paneW = window.innerWidth / 2 - 10 - left - 2;
      const r = 4 / 3;
      const h = Math.min(availH, paneW / r);
      const next = { w: Math.round(h * r), h: Math.round(h) };
      setBox((b) => (b && Math.abs(b.w - next.w) <= 2 && Math.abs(b.h - next.h) <= 3 ? b : next));
      return;
    }
    const w = Math.min(maxW, availH * ratio);
    const next = { w: Math.round(w), h: Math.round(w / ratio) };
    // ignore 1–2px wobble (e.g. a scrollbar appearing) so a resize can't feed back into itself and make the frame jitter
    setBox((b) => (b && Math.abs(b.w - next.w) <= 2 && Math.abs(b.h - next.h) <= 3 ? b : next));
  }, [belowRef, ratio, minH]);

  useEffect(() => {
    fit();
    const ro = new ResizeObserver(fit);
    if (wrapRef.current) ro.observe(wrapRef.current);
    if (belowRef?.current) ro.observe(belowRef.current);
    window.addEventListener("resize", fit);
    const t = window.setTimeout(fit, 120); // after fonts / top bar settle
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
      window.clearTimeout(t);
    };
  }, [fit, belowRef]);

  return { wrapRef, box };
}
