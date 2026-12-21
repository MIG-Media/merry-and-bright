/* Merry & Bright Christmas Eve flyby. The only setting needed for an emergency disable. */
(() => {
  "use strict";
  const SANTA_ENABLED = true;
  if (!SANTA_ENABLED || window.__merryBrightSantaGateInstalled) return;
  window.__merryBrightSantaGateInstalled = true;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const eastern = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", year: "numeric", month: "2-digit",
    day: "2-digit", hour: "2-digit", hourCycle: "h23"
  });
  const source = document.currentScript?.src || document.baseURI;
  const flightUrl = new URL("santa-flight.js?v=29e", source).href;
  let busy = false, finished = false, scriptPromise = null, timer = null;

  function eligibleYear() {
    const parts = Object.fromEntries(eastern.formatToParts(new Date())
      .filter(p => p.type !== "literal").map(p => [p.type, p.value]));
    const hour = Number(parts.hour);
    return parts.month === "12" &&
      ((parts.day === "24" && hour >= 18) || (parts.day === "25" && hour < 3))
      ? parts.year : null;
  }
  function sessionKey(year) { return "merryBrightSantaSeen_" + year; }
  function canPlay() {
    if (finished || document.visibilityState !== "visible") return null;
    const year = eligibleYear();
    if (!year) return null;
    // If private-mode restrictions prevent session storage, fail closed rather than replay.
    try { return sessionStorage.getItem(sessionKey(year)) ? null : year; }
    catch (_) { return null; }
  }
  function stopChecks() {
    finished = true;
    if (timer !== null) clearInterval(timer);
    document.removeEventListener("visibilitychange", check);
    window.removeEventListener("pageshow", check);
    window.removeEventListener("focus", check);
    if (motion.removeEventListener) motion.removeEventListener("change", check);
  }
  // Invoked when either the static greeting or flight is actually ready to show.
  function claim() {
    const year = canPlay();
    if (!year) return false;
    try { sessionStorage.setItem(sessionKey(year), "1"); }
    catch (_) { return false; }
    stopChecks();
    return true;
  }
  function loadFlight() {
    if (typeof window.MerryBrightSantaFlight === "function")
      return Promise.resolve(window.MerryBrightSantaFlight);
    if (!scriptPromise) {
      scriptPromise = new Promise((resolve, reject) => {
        const tag = document.createElement("script");
        tag.src = flightUrl;
        tag.async = true;
        tag.onload = () => {
          if (typeof window.MerryBrightSantaFlight === "function") resolve(window.MerryBrightSantaFlight);
          else { tag.remove(); reject(new Error("Flight is unavailable")); }
        };
        tag.onerror = () => { tag.remove(); reject(new Error("Flight could not load")); };
        document.head.appendChild(tag);
      }).catch(error => { scriptPromise = null; throw error; });
    }
    return scriptPromise;
  }
  async function check() {
    if (busy || !canPlay()) return;
    busy = true;
    try {
      const launch = await loadFlight();
      if (canPlay()) await launch(claim, () => !!eligibleYear() && document.visibilityState === "visible");
    } catch (_) { /* Optional decoration must never break the homepage. */ }
    finally { busy = false; }
  }
  document.addEventListener("visibilitychange", check);
  window.addEventListener("pageshow", check);
  window.addEventListener("focus", check);
  if (motion.addEventListener) motion.addEventListener("change", check);
  timer = setInterval(check, 15000);
  check();
})();
