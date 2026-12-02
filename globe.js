// Wrexlyn — the rotating globe on the home page ("Any model. Anywhere.").
// WebGL dot-globe by cobe (MIT, assets/vendor). Drag to spin; it pauses when off screen; still when motion is reduced.
// Copyright 2026 Nishant Prabhakar. All rights reserved.
import createGlobe from "./assets/vendor/cobe-0.6.3.mjs";

const canvas = document.getElementById("globe");
if (canvas) start();

function start() {
  const stage = canvas.closest(".globeStage");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  // cities around the world: Wrexlyn runs on your own machine, wherever you are
  const places = [[19.08, 72.88], [12.97, 77.59], [28.61, 77.21], [51.51, -0.13], [40.71, -74.01], [37.77, -122.42], [1.35, 103.82],
    [52.52, 13.4], [25.2, 55.27], [-33.87, 151.21], [35.68, 139.69], [-23.55, -46.63], [48.86, 2.35], [43.65, -79.38], [-1.29, 36.82]];
  let width = 0, phi = 3.6, velocity = 0, dragX = null, dragPhi = 0, visible = true, t = 0;
  const measure = () => { width = canvas.offsetWidth; };
  measure();
  new ResizeObserver(measure).observe(canvas);

  let globe;
  try {
    globe = createGlobe(canvas, {
      devicePixelRatio: dpr, width: width * dpr, height: width * dpr,
      phi, theta: 0.28, dark: 1, diffuse: 1.25, mapSamples: 18000, mapBrightness: 5.2, mapBaseBrightness: 0.02,
      baseColor: [0.16, 0.42, 0.34], markerColor: [0.39, 0.97, 0.76], glowColor: [0.12, 0.42, 0.33],
      markers: places.map((p) => ({ location: p, size: 0.05 })),
      onRender(state) {
        t += 0.016;
        if (dragX === null) { if (!reduce) phi += 0.0032; phi += velocity; velocity *= 0.95; }
        state.phi = phi;
        state.width = width * dpr; state.height = width * dpr;
        // each marker breathes on its own rhythm
        state.markers = places.map((p, i) => ({ location: p, size: reduce ? 0.05 : 0.035 + 0.03 * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 1.7)) }));
      },
    });
  } catch (e) { stage && stage.classList.add("noGl"); return; }

  // fade in once the first frames are drawn
  requestAnimationFrame(() => setTimeout(() => stage && stage.classList.add("ready"), 120));

  // drag to spin, with a little inertia on release
  canvas.addEventListener("pointerdown", (e) => { dragX = e.clientX; dragPhi = phi; velocity = 0; canvas.setPointerCapture(e.pointerId); stage.classList.add("grabbing"); });
  canvas.addEventListener("pointermove", (e) => { if (dragX === null) return; const next = dragPhi + (e.clientX - dragX) / 160; velocity = next - phi; phi = next; });
  const release = () => { if (dragX === null) return; dragX = null; velocity = Math.max(-0.08, Math.min(0.08, velocity)); stage.classList.remove("grabbing"); };
  canvas.addEventListener("pointerup", release); canvas.addEventListener("pointercancel", release);

  // keyboard: arrows turn the globe
  canvas.tabIndex = 0;
  canvas.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { velocity -= 0.04; e.preventDefault(); } if (e.key === "ArrowRight") { velocity += 0.04; e.preventDefault(); } });

  // only draw while on screen
  new IntersectionObserver(([en]) => { const v = en.isIntersecting; if (v !== visible) { visible = v; globe.toggle(v); } }, { rootMargin: "120px" }).observe(canvas);
  addEventListener("pagehide", () => globe.destroy(), { once: true });
}
