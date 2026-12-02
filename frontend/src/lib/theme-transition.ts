let running = false;

/** Reveal the new theme from the activated control, including keyboard clicks. */
export async function revealTheme(button: HTMLButtonElement, update: () => void) {
  if (running) return;
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }
  running = true;
  const contracting = document.documentElement.dataset.theme !== "dark";
  document.documentElement.dataset.themeTransition = contracting ? "contract" : "expand";
  const bounds = button.getBoundingClientRect();
  const x = bounds.left + bounds.width / 2;
  const y = bounds.top + bounds.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  try {
    const transition = document.startViewTransition(update);
    // Skipped transitions still run the update; do not toggle a second time.
    await transition.ready;
    await document.documentElement.animate(
      { clipPath: contracting
        ? [`circle(${radius}px at ${x}px ${y}px)`, `circle(0px at ${x}px ${y}px)`]
        : [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 600, easing: "cubic-bezier(.4, 0, .2, 1)", fill: "forwards",
        pseudoElement: contracting ? "::view-transition-old(root)" : "::view-transition-new(root)" },
    ).finished;
    await transition.finished;
  } catch {
    // A hidden tab or interrupted animation can skip the visual transition.
  } finally {
    delete document.documentElement.dataset.themeTransition;
    running = false;
  }
}
