import { RESIZE_DEBOUNCE_MS } from "../config/constants";

export function installLifecycleGuards(): void {
  let resizeTimer: number | undefined;

  window.addEventListener(
    "resize",
    () => {
      const root = document.documentElement;
      if (!root) return;
      root.classList.add("pg-resizing");
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        root.classList.remove("pg-resizing");
      }, RESIZE_DEBOUNCE_MS);
    },
    { passive: true },
  );

  const syncVisibility = (): void => {
    const root = document.documentElement;
    if (!root) return;
    root.classList.toggle("pg-tab-hidden", document.hidden);
  };

  document.addEventListener("visibilitychange", syncVisibility, {
    passive: true,
  });
  syncVisibility();
}
