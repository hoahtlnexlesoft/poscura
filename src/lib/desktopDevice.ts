/**
 * A real computer (mouse/trackpad, no touch screen) keeps the desktop UI at every window width,
 * like the desktop app: shrinking the browser folds the sidebar to its icon rail instead of
 * switching to the phone/tablet chrome. Tablets and touch laptops still get the responsive layouts.
 */
export function markDesktopDevice() {
  if (typeof window === "undefined" || !window.matchMedia) return;
  const mouseOnly = window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(any-pointer: coarse)").matches;
  if (mouseOnly && Math.max(window.screen.width, window.screen.height) >= 1024) document.documentElement.dataset.desktop = "1";
}
