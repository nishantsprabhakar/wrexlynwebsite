/* Wrexlyn — the website's light / dark choice, one setting for every page · © Nishant Prabhakar · theme.js
 * Load it in <head> as a plain script (before the page's styles paint):  <script src="/theme.js"></script>
 * It sets <html data-theme="light|dark"> from the saved choice ("wx.theme"), else from the device setting,
 * keeps every open tab in step, and turns each [data-theme-toggle] element into a sun / moon switch.
 * Pages style their light look with  :root[data-theme="light"] { … }  (dark is each page's original look). */
(function () {
  "use strict";
  var KEY = "wx.theme", root = document.documentElement;
  var BASE = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/theme\.js(\?.*)?$/, "") : "/"; })();
  var mq = window.matchMedia ? matchMedia("(prefers-color-scheme: light)") : null;
  function saved() { try { var v = localStorage.getItem(KEY); return v === "light" || v === "dark" ? v : null; } catch (e) { return null; } }
  function current() { return saved() || (mq && mq.matches ? "light" : "dark"); }
  var META_LIGHT = "#f5f5f7";
  function apply(t) {
    root.setAttribute("data-theme", t);
    root.style.colorScheme = t;
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) { if (!m.hasAttribute("data-dark")) m.setAttribute("data-dark", m.getAttribute("content") || "#04060c"); m.setAttribute("content", t === "light" ? META_LIGHT : m.getAttribute("data-dark")); }
    var cs = document.querySelector('meta[name="color-scheme"]'); if (cs) cs.setAttribute("content", t);
    // the installed iPhone app: dark text on a plain bar in the light theme, light text over the page in the dark one
    // (the page ships "default", readable in both, in case iOS keeps the value it read first)
    var sb = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]'); if (sb) sb.setAttribute("content", t === "light" ? "default" : "black-translucent");
    paint();
    try { window.dispatchEvent(new CustomEvent("wx-theme", { detail: t })); } catch (e) { /* old browsers */ }
  }
  function set(t) {
    if (t !== "light" && t !== "dark") return;
    try { localStorage.setItem(KEY, t); } catch (e) { /* private mode: this page only */ }
    root.classList.add("wx-theme-swap"); apply(t);
    setTimeout(function () { root.classList.remove("wx-theme-swap"); }, 420);
  }
  var SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
  function paint() {
    var t = root.getAttribute("data-theme") || current();
    var els = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i], b = el.querySelector(".wx-tt");
      if (!b) {
        b = document.createElement("button"); b.type = "button"; b.className = "wx-tt"; b.setAttribute("role", "switch");
        b.innerHTML = '<span class="wx-tt-i wx-tt-sun">' + SUN + '</span><span class="wx-tt-i wx-tt-moon">' + MOON + '</span><span class="wx-tt-k" aria-hidden="true"></span>';
        b.addEventListener("click", function () { set((root.getAttribute("data-theme") || current()) === "light" ? "dark" : "light"); });
        el.appendChild(b);
      }
      b.setAttribute("aria-checked", t === "dark" ? "true" : "false");
      b.setAttribute("aria-label", "Dark theme");
      b.title = t === "light" ? "Switch to the dark theme" : "Switch to the light theme";
    }
  }
  function css() { if (document.querySelector("link[data-wx-theme-css]")) return; var l = document.createElement("link"); l.rel = "stylesheet"; l.href = BASE + "theme.css"; l.setAttribute("data-wx-theme-css", "1"); (document.head || root).appendChild(l); }

  apply(current());
  css();
  // the theme-color / color-scheme tags may come after this script: set them again once the page is parsed
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { apply(root.getAttribute("data-theme") || current()); }); else paint();
  // switches added later (rendered by page code) get wired too
  if (window.MutationObserver) new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) { var n = ms[i].addedNodes[j]; if (n.nodeType === 1 && (n.hasAttribute("data-theme-toggle") || n.querySelector("[data-theme-toggle]"))) { paint(); return; } } }).observe(root, { childList: true, subtree: true });
  // another tab changed it, or the device changed and nothing is saved
  window.addEventListener("storage", function (e) { if (e.key === KEY) apply(current()); });
  if (mq) { var f = function () { if (!saved()) apply(current()); }; if (mq.addEventListener) mq.addEventListener("change", f); else if (mq.addListener) mq.addListener(f); }

  window.WxTheme = { get: function () { return root.getAttribute("data-theme") || current(); }, set: set, saved: saved, paint: paint };
})();
