// Shared by the Next layout and standalone HTML exports.
(() => {
  "use strict";
  if (window.PanvideDisplay) return;
  const key = "panvide:preferences:v1";
  const fields = ["rosa-theme", "rosa-wm-level"];
  const lifetime = 180 * 86400000;
  let blocked = false;
  let expiresAt = 0;

  function read() {
    expiresAt = 0;
    if (blocked) return null;
    let raw;
    try { raw = localStorage.getItem(key); } catch { return null; }
    if (raw === null) return null;
    try {
      const data = JSON.parse(raw);
      const age = Date.now() - data.saved;
      if (typeof data.display === "boolean" && Number.isSafeInteger(data.saved)
          && (data.analytics === undefined || typeof data.analytics === "boolean")
          && age >= 0 && age < lifetime) {
        expiresAt = data.saved + lifetime;
        // Older choices only covered demo display settings.
        return { display: data.display, analytics: data.analytics === true };
      }
    } catch { /* A malformed decision is invalid too. */ }
    try { localStorage.removeItem(key); } catch { /* Storage unavailable. */ }
    clearDisplay();
    return null;
  }

  function clearDisplay() {
    for (const field of fields) {
      try { localStorage.removeItem(field); } catch { /* Browser blocked access. */ }
    }
  }

  // Each operation rechecks permission, including after a change in another tab.
  // Never wrap Storage.prototype or change other application storage.
  window.PanvideDisplay = Object.freeze({
    getItem(field) {
      if (!fields.includes(field) || !read()?.display) return null;
      try { return localStorage.getItem(field); } catch { return null; }
    },
    setItem(field, value) {
      if (fields.includes(field) && read()?.display) {
        try { localStorage.setItem(field, value); } catch { /* In-page controls still work. */ }
      }
    }
  });

  // A viewer embedded in a demo uses the parent page's banner and footer.
  if (window.top !== window.self) {
    document.documentElement.dataset.pvEmbedded = "";
    return;
  }

  let analyticsStarted = false;

  function syncAnalytics(allowed) {
    if (!allowed) {
      if (analyticsStarted) window.gtag("consent", "update", { analytics_storage: "denied" });
      // Clear GA4's default first-party cookies on this host and the parent domain.
      try {
        for (const cookie of document.cookie.split(";")) {
          const name = cookie.split("=")[0].trim();
          if (!/^_ga(?:_[A-Za-z0-9]+)?$/.test(name)) continue;
          const expired = name + "=; Max-Age=0; Path=/";
          document.cookie = expired;
          if (location.hostname.endsWith(".panvide.com")) document.cookie = expired + "; Domain=panvide.com";
        }
      } catch { /* Cookies may be blocked. */ }
      // Removing the script element alone leaves the container's listeners active.
      if (analyticsStarted) window.location.reload();
      return;
    }
    if (analyticsStarted) return;
    analyticsStarted = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtm.js?id=GTM-PHD23HHR";
    document.head.prepend(tag);
  }

  function mount() {
    const host = document.createElement("div");
    host.id = "pv-preferences";
    host.innerHTML = `
      <aside id="pv-alert" aria-labelledby="pv-heading" hidden>
        <div class="pv-message">
          <h2 id="pv-heading">We value your privacy</h2>
          <p>We save your privacy choices. With your permission, we also remember display settings and use Google Analytics cookies to measure visits. <a href="/privacy-policy">Privacy Policy</a></p>
        </div>
        <div class="pv-actions">
          <button type="button" data-choice="allow">Accept All</button>
          <button type="button" data-choice="deny">Reject Non-Essential</button>
          <button type="button" class="pv-customize" data-pv-settings aria-haspopup="dialog">Customize Preferences</button>
        </div>
      </aside>
      <dialog aria-labelledby="pv-modal-title" aria-describedby="pv-intro">
        <div class="pv-dialog-title">
          <h2 id="pv-modal-title">Cookie Preferences</h2>
          <button type="button" data-close aria-label="Close preferences">×</button>
        </div>
        <p id="pv-intro">Choose which optional features to allow. Change your choice any time in Cookie Settings.</p>
        <div class="pv-option">
          <strong>Strictly necessary</strong><span>Always active</span>
          <p>We use local storage to remember your privacy choice for up to 180 days.</p>
        </div>
        <div class="pv-option">
          <label for="pv-display">Remember display preferences</label>
          <input id="pv-display" type="checkbox" aria-describedby="pv-details">
          <p id="pv-details">Save your preferred theme and display settings between visits.</p>
        </div>
        <div class="pv-option">
          <label for="pv-analytics">Google Analytics</label>
          <input id="pv-analytics" type="checkbox" aria-describedby="pv-analytics-details">
          <p id="pv-analytics-details">Allow Google Analytics cookies to help us understand which pages and demos people use. Turning this off reloads the page.</p>
        </div>
        <div class="pv-actions">
          <button type="button" data-choice="save">Save My Preferences</button>
          <button type="button" data-choice="allow">Accept All</button>
          <button type="button" data-choice="deny">Reject Non-Essential</button>
        </div>
      </dialog>
      <div class="pv-status" role="status"></div>`;
    document.body.appendChild(host);
    const alert = host.querySelector("#pv-alert");
    const dialog = host.querySelector("dialog");
    const display = host.querySelector("#pv-display");
    const analytics = host.querySelector("#pv-analytics");
    const status = host.querySelector(".pv-status");
    let timer;
    let expiryTimer;

    // Account for wrapped text and safe-area insets when scrolling to a control.
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(() => {
        const space = alert.hidden ? 0 : Math.ceil(window.innerHeight - alert.getBoundingClientRect().top) + 12;
        document.documentElement.style.setProperty("--pv-alert-space", space + "px");
      }).observe(alert);
      document.addEventListener("focusin", event => {
        const target = event.target;
        if (alert.hidden || host.contains(target) || !target.matches(":focus-visible") ||
            target.closest(".pv-nav") || window.innerWidth > 640) return;
        const bounds = target.getBoundingClientRect();
        if (bounds.bottom + 6 > alert.getBoundingClientRect().top || bounds.top < 76) {
          target.scrollIntoView({block: "center", inline: "nearest", behavior: "instant"});
        }
      });
    }

    function checkExpiry() {
      // Browsers cap a single timeout at a signed 32-bit number of milliseconds.
      const remaining = expiresAt - Date.now();
      if (remaining <= 0) reconcile();
      else expiryTimer = setTimeout(checkExpiry, Math.min(remaining, 2147483647));
    }
    let origin;

    function showChoice(choice) {
      display.checked = choice?.display === true;
      analytics.checked = choice?.analytics === true;
    }

    function reconcile() {
      clearTimeout(expiryTimer);
      const choice = read();
      if (expiresAt) expiryTimer = setTimeout(checkExpiry, Math.max(0, Math.min(expiresAt - Date.now(), 2147483647)));
      if (choice?.display === false || blocked) clearDisplay();
      alert.hidden = choice !== null || blocked;
      showChoice(choice);
      syncAnalytics(analytics.checked);
    }

    function save(displayAllowed, analyticsAllowed) {
      blocked = false;
      try {
        localStorage.setItem(key, JSON.stringify({ display: displayAllowed, analytics: analyticsAllowed, saved: Date.now() }));
        const saved = read();
        if (saved?.display !== displayAllowed || saved.analytics !== analyticsAllowed) throw new Error();
      } catch {
        blocked = true;
        try { localStorage.removeItem(key); } catch { /* Storage unavailable. */ }
      }
      reconcile();
      if (dialog.open) dialog.close();
      status.textContent = blocked
        ? "Your browser could not save this choice. Optional features are off for this page."
        : "Your privacy choices have been saved.";
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ""; }, 4200);
    }

    document.addEventListener("click", event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest("[data-pv-settings]");
      if (!button || dialog.open) return;
      origin = button.offsetParent ? button : document.activeElement;
      showChoice(read());
      dialog.showModal();
    });
    dialog.addEventListener("close", () => {
      if (origin?.isConnected && origin.getClientRects().length) origin.focus({ preventScroll: true });
    });
    host.addEventListener("click", event => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-close]")) dialog.close();
      const choice = target.closest("[data-choice]")?.dataset.choice;
      if (choice === "save") save(display.checked, analytics.checked);
      else if (choice === "allow" || choice === "deny") save(choice === "allow", choice === "allow");
    });
    window.addEventListener("storage", event => {
      if (event.key === key || event.key === null) {
        reconcile();
        if (!display.checked) clearDisplay();
      }
    });
    window.addEventListener("pageshow", reconcile);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && expiresAt <= Date.now()) reconcile();
    });
    reconcile();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else mount();
})();
