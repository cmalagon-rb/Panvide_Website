// Shared by the Next layout and standalone HTML exports. No analytics tags.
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
          && age >= 0 && age < lifetime) {
        expiresAt = data.saved + lifetime;
        return data.display;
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
      if (!fields.includes(field) || read() !== true) return null;
      try { return localStorage.getItem(field); } catch { return null; }
    },
    setItem(field, value) {
      if (fields.includes(field) && read() === true) {
        try { localStorage.setItem(field, value); } catch { /* In-page controls still work. */ }
      }
    }
  });

  // A viewer embedded in a demo uses the parent page's banner and footer.
  if (window.top !== window.self) {
    document.documentElement.dataset.pvEmbedded = "";
    return;
  }

  function mount() {
    const host = document.createElement("div");
    host.id = "pv-preferences";
    host.innerHTML = `
      <aside id="pv-alert" aria-labelledby="pv-heading" hidden>
        <div class="pv-message">
          <h2 id="pv-heading">We value your privacy</h2>
          <p>We store your privacy choices in this browser. With your permission, we can also remember your display preferences between visits. <a href="/privacy-policy">Privacy Policy</a></p>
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
        <p id="pv-intro">Choose what Panvide remembers in this browser. Change your choice any time in Cookie Settings.</p>
        <div class="pv-option">
          <strong>Strictly necessary</strong><span>Always active</span>
          <p>We use local storage to remember your privacy choice for up to 180 days.</p>
        </div>
        <div class="pv-option">
          <label for="pv-display">Remember display preferences</label>
          <input id="pv-display" type="checkbox" aria-describedby="pv-details">
          <p id="pv-details">Save your preferred theme and display settings between visits.</p>
        </div>
        <p class="pv-note">We do not use Google Analytics or advertising cookies.</p>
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
    const display = host.querySelector("input");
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

    function reconcile() {
      clearTimeout(expiryTimer);
      const choice = read();
      if (expiresAt) expiryTimer = setTimeout(checkExpiry, Math.max(0, Math.min(expiresAt - Date.now(), 2147483647)));
      if (choice === false || blocked) clearDisplay();
      alert.hidden = choice !== null || blocked;
      display.checked = choice === true;
    }

    function save(value) {
      blocked = false;
      try {
        localStorage.setItem(key, JSON.stringify({ display: value, saved: Date.now() }));
        if (read() !== value) throw new Error();
      } catch {
        blocked = true;
        try { localStorage.removeItem(key); } catch { /* Storage unavailable. */ }
      }
      reconcile();
      if (dialog.open) dialog.close();
      status.textContent = blocked
        ? "Your browser could not save this choice. Optional storage is off for this page."
        : value ? "Display preferences can now be saved." : "Optional storage is off.";
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ""; }, 4200);
    }

    document.addEventListener("click", event => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest("[data-pv-settings]");
      if (!button || dialog.open) return;
      origin = button.offsetParent ? button : document.activeElement;
      display.checked = read() === true;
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
      if (choice) save(choice === "save" ? display.checked : choice === "allow");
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
