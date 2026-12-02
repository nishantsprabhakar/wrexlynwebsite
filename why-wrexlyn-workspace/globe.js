/* Wrexlyn — the rotating globe for the website (Why Wrexlyn, sign-in, download) · © Nishant Prabhakar · globe.js
 * WebGL dot-globe by cobe (MIT, vendor/). Mounts every <canvas data-globe> on the page:
 *   data-globe="interactive"  drag or arrow keys to spin      data-globe="ambient"  decorative, no input
 * Follows the light / dark choice (theme.js fires "wx-theme"), pauses off screen, is still when motion is reduced,
 * and leaves a static sphere (class "noGl" on the canvas's parent) where WebGL isn't available. */
import createGlobe from "./vendor/cobe-0.6.3.mjs";

const PLACES = [[19.08, 72.88], [12.97, 77.59], [28.61, 77.21], [51.51, -0.13], [40.71, -74.01], [37.77, -122.42], [1.35, 103.82],
  [52.52, 13.4], [25.2, 55.27], [-33.87, 151.21], [35.68, 139.69], [-23.55, -46.63], [48.86, 2.35], [43.65, -79.38], [-1.29, 36.82]];
const PALETTE = {
  // dark: a violet sphere with faint ocean dots so the whole ball reads, lit evenly; light: a soft periwinkle sphere with dark land dots
  dark: { dark: 1, diffuse: 1, mapBrightness: 7.5, mapBaseBrightness: 0.18, baseColor: [0.3, 0.26, 0.7], markerColor: [0.0, 0.85, 1.0], glowColor: [0.32, 0.26, 0.75] },
  light: { dark: 0, diffuse: 1, mapBrightness: 4, mapBaseBrightness: 0, baseColor: [0.72, 0.78, 1.0], markerColor: [0.0, 0.44, 0.89], glowColor: [0.9, 0.93, 1.0] },
};
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("wx-reduce");
const themeNow = () => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");

function mount(canvas) {
  if (canvas.__wxGlobe) return;
  const host = canvas.parentElement, interactive = canvas.dataset.globe === "interactive";
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = canvas.offsetWidth, phi = 3.6, velocity = 0, dragX = null, dragPhi = 0, t = 0, visible = true, globe = null;
  new ResizeObserver(() => { width = canvas.offsetWidth; }).observe(canvas);

  const build = () => {
    if (globe) globe.destroy();
    const p = PALETTE[themeNow()], still = reduce();
    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr, width: width * dpr, height: width * dpr, phi, theta: 0.28, mapSamples: 18000, ...p,
        markers: PLACES.map((l) => ({ location: l, size: 0.05 })),
        onRender(state) {
          t += 0.016;
          if (dragX === null) { if (!still) phi += interactive ? 0.0032 : 0.0018; phi += velocity; velocity *= 0.95; }
          state.phi = phi; state.width = width * dpr; state.height = width * dpr;
          state.markers = PLACES.map((l, i) => ({ location: l, size: still ? 0.05 : 0.035 + 0.03 * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 1.7)) }));
        },
      });
      if (!visible) globe.toggle(false);
      requestAnimationFrame(() => setTimeout(() => host.classList.add("globe-ready"), 120));
    } catch (e) { host.classList.add("noGl"); globe = null; }
  };
  build();
  canvas.__wxGlobe = true;
  addEventListener("wx-theme", () => build());

  if (interactive) {
    canvas.tabIndex = 0;
    canvas.addEventListener("pointerdown", (e) => { dragX = e.clientX; dragPhi = phi; velocity = 0; canvas.setPointerCapture(e.pointerId); host.classList.add("globe-grab"); });
    canvas.addEventListener("pointermove", (e) => { if (dragX === null) return; const next = dragPhi + (e.clientX - dragX) / 160; velocity = next - phi; phi = next; });
    const release = () => { if (dragX === null) return; dragX = null; velocity = Math.max(-0.08, Math.min(0.08, velocity)); host.classList.remove("globe-grab"); };
    canvas.addEventListener("pointerup", release); canvas.addEventListener("pointercancel", release);
    canvas.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { velocity -= 0.04; e.preventDefault(); } if (e.key === "ArrowRight") { velocity += 0.04; e.preventDefault(); } });
  }
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (globe) globe.toggle(visible); }, { rootMargin: "120px" }).observe(canvas);
  addEventListener("pagehide", () => globe && globe.destroy(), { once: true });
}

/** Mount every globe canvas inside root (the page by default). */
export function mountGlobes(root = document) { root.querySelectorAll("canvas[data-globe]").forEach(mount); }
mountGlobes();
