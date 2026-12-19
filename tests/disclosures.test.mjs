// node --test tests/disclosures.test.mjs    (after npm run prepare:demo)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { runInNewContext } from "node:vm";

const script = readFileSync("public/panvide/privacy.js", "utf8");
const key = "panvide:preferences:v1";

// Small deterministic storage and event doubles. Real layout and keyboard
// behavior also need a browser pass on the built Next routes and HTML exports.
function boot({ values = new Map(), unavailable = false, embedded = false } = {}) {
  const listeners = {}, controls = new Map();
  const element = () => ({
    hidden: false, open: false, checked: false, dataset: {},
    closest(selector) { return this.selector === selector ? this : null; },
    querySelector(selector) {
      if (!controls.has(selector)) controls.set(selector, element());
      return controls.get(selector);
    },
    showModal() { this.open = true; }, close() { this.open = false; this.onClose?.(); },
    addEventListener(type, fn) { this[type === "close" ? "onClose" : type] = fn; }
  });
  const host = element();
  const scripts = [], cookiesCleared = [];
  const location = { hostname: "www.panvide.com", reloads: 0, reload() { this.reloads++; } };
  const window = { location, addEventListener(type, fn) { listeners[type] = fn; } };
  window.self = window;
  window.top = embedded ? {} : window;
  const document = {
    readyState: "complete", documentElement: element(),
    head: { prepend(tag) { scripts.unshift(tag); } },
    body: { appendChild() {} }, createElement(name) { return name === "script" ? {} : host; },
    get cookie() { return "_ga=visitor; _ga_ABC123=session; unrelated=keep"; },
    set cookie(value) { cookiesCleared.push(value); },
    addEventListener(type, fn) { this[type === "close" ? "onClose" : type] = fn; }
  };
  const storage = {
    getItem(k) { if (unavailable) throw Error(); return values.get(k) ?? null; },
    setItem(k, v) { if (unavailable) throw Error(); values.set(k, v); },
    removeItem(k) { if (unavailable) throw Error(); values.delete(k); }
  };
  runInNewContext(script, { window, document, location, Element: Object, localStorage: storage,
    setTimeout() {}, clearTimeout() {} });
  const get = s => host.querySelector(s);
  function choose(choice) {
    const target = element();
    target.selector = "[data-choice]";
    target.dataset.choice = choice;
    host.click({ target });
  }
  function reopen() {
    const target = element();
    target.selector = "[data-pv-settings]";
    document.click({ target });
  }
  return { get, window, scripts, cookiesCleared, display: window.PanvideDisplay, choose, reopen, values, listeners, controls };
}

test("An undecided visitor can use demos without reading or saving a display preference", () => {
  const first = boot({ values: new Map([["rosa-theme", "dark"]]) });
  assert.equal(first.get("#pv-alert").hidden, false);
  assert.equal(first.display.getItem("rosa-theme"), null);
  first.display.setItem("rosa-theme", "light");
  assert.equal(first.values.get("rosa-theme"), "dark");
  first.reopen();
  assert.equal(first.get("#pv-display").checked, false);
  assert.equal(first.get("dialog").open, true);
});

test("Reject disables display storage across page loads and preserves unrelated keys", () => {
  const first = boot();
  first.values.set("other", "safe");
  first.choose("deny");
  const next = boot(first);
  assert.equal(next.get("#pv-alert").hidden, true);
  next.display.setItem("rosa-wm-level", "12");
  assert.equal(first.values.has("rosa-wm-level"), false);
  assert.equal(next.values.get("other"), "safe");
});

test("Accept allows exactly the two known settings and withdrawal clears both", () => {
  const a = boot();
  a.choose("allow");
  a.display.setItem("rosa-theme", "dark");
  a.display.setItem("rosa-wm-level", "15");
  a.display.setItem("not-permitted", "value");
  assert.equal(a.values.has("not-permitted"), false);
  const b = boot(a);
  assert.equal(b.display.getItem("rosa-theme"), "dark");
  b.reopen();
  assert.equal(b.get("#pv-display").checked, true);
  b.get("#pv-display").checked = false;
  b.choose("save");
  assert.equal(b.get("dialog").open, false);
  assert.equal(b.values.has("rosa-theme"), false);
  assert.equal(b.values.has("rosa-wm-level"), false);
  a.display.setItem("rosa-theme", "light");
  assert.equal(b.values.has("rosa-theme"), false);
  a.listeners.storage({ key });
  assert.equal(a.get("#pv-display").checked, false);
});

test("Save is opt-in and invalid, future or expired values fail closed", () => {
  const a = boot();
  a.reopen(); a.get("#pv-display").checked = true; a.choose("save");
  a.display.setItem("rosa-theme", "dark");
  assert.equal(a.display.getItem("rosa-theme"), "dark");
  for (const raw of ["bad", "null", "{}", '{"display":"yes"}',
    JSON.stringify({display:true,saved:Date.now()+86400000}),
    JSON.stringify({display:true,saved:Date.now()-180*86400000})]) {
    a.values.set(key, raw);
    const b = boot(a);
    assert.equal(b.display.getItem("rosa-theme"), null);
    assert.equal(b.get("#pv-alert").hidden, false);
  }
});

test("A storage failure leaves optional persistence off and reports the problem", () => {
  const a = boot({unavailable:true});
  a.choose("allow");
  a.display.setItem("rosa-theme", "dark");
  assert.equal(a.display.getItem("rosa-theme"), null);
  assert.match(a.get(".pv-status").textContent, /could not save/);
});

test("An embedded viewer observes the parent's decision without a second prompt", () => {
  const first = boot();
  const frame = boot({ values:first.values, embedded:true });
  assert.equal(frame.controls.size, 0);
  first.choose("allow");
  first.display.setItem("rosa-theme","dark");
  assert.equal(frame.display.getItem("rosa-theme"), "dark");
  first.choose("deny");
  assert.equal(frame.display.getItem("rosa-theme"), null);
});

test("The two documents have all public sections and no setup notes or stale addresses", () => {
  for (const [name,count] of [["privacy",11],["terms",10]]) {
    const s = readFileSync("src/data/" + name + ".json","utf8");
    const sections = JSON.parse(s).sections;
    assert.equal(sections.length,count);
    sections.forEach(({title},index) => assert.ok(title.startsWith((index+1)+". ")));
    assert.doesNotMatch(s,/rosabio|rosa bio|panvideo\.com|Pre-Launch Checklist|Implementation Notes|\[30|\[24|\[privacy@|p2singleor/i);
    assert.match(s,/privacy@panvide\.com/);
  }
});

test("All standalone demo pages include one copy of the controller and all legal actions", () => {
  for (const root of ["public/highlights","public/liquid-biopsy"]) {
    const pages = readdirSync(root,{recursive:true}).filter(p => /\.html?$/i.test(p));
    assert.ok(pages.includes("index.html"));
    for (const f of pages) {
      const s = readFileSync(join(root,f),"utf8");
      for (const text of ['src="/panvide/privacy.js"', 'id="pv-demo-footer"', 'href="/terms-of-use"',
        'href="/privacy-policy"', 'data-pv-settings', 'For Research and Informational Purposes Only.']) {
        assert.equal(s.split(text).length-1, 1, f + " " + text);
      }
      assert.doesNotMatch(s,/\blocalStorage\b|document\.cookie|googletagmanager\.com|google-analytics\.com/);
    }
  }
});

test("A new export is prepared just once and an unknown storage use stops the build", () => {
  const root = mkdtempSync(join(tmpdir(),"panvide-privacy-test-"));
  try {
    for(const dir of ["public/highlights/new","public/liquid-biopsy","src/data"]) mkdirSync(join(root,dir),{recursive:true});
    writeFileSync(join(root,"src/data/disclosures.json"),readFileSync("src/data/disclosures.json"));
    const file = join(root,"public/highlights/new/index.html");
    const run = () => execFileSync(process.execPath,[resolve("scripts/prepare-disclosures.mjs")],{cwd:root,stdio:"pipe"});
    writeFileSync(file,'<html><head></head><body>CONFIDENTIAL<script>localStorage.getItem(KEY)</script></body></html>');
    run();
    const first = readFileSync(file,"utf8");
    assert.match(first,/PanvideDisplay.getItem/);
    assert.match(first,/CONFIDENTIAL/);
    run();
    assert.equal(readFileSync(file,"utf8"),first);
    writeFileSync(file,first.replace("CONFIDENTIAL","sessionStorage.getItem('unreviewed')"));
    assert.throws(run,/Review new storage/);
  } finally { rmSync(root,{recursive:true,force:true}); }
});

test("Malformed and expired decisions discard both display keys without touching unrelated data", () => {
  for (const raw of ["bad", "null", "{}", JSON.stringify({display:true,saved:Date.now()-180*86400000})]) {
    const values = new Map([[key, raw], ["rosa-theme","dark"], ["rosa-wm-level","35"], ["other","keep"]]);
    const page = boot({ values });
    assert.equal(page.get("#pv-alert").hidden, false);
    assert.deepEqual([...values], [["other","keep"]]);
  }
});

test("Another tab clearing the choice revokes access and reopens the banner", () => {
  const page = boot();
  page.choose("allow");
  page.display.setItem("rosa-theme","dark");
  page.values.delete(key);
  page.listeners.storage({key});
  assert.equal(page.get("#pv-alert").hidden, false);
  assert.equal(page.get("#pv-display").checked, false);
  assert.equal(page.values.has("rosa-theme"), false);
  page.display.setItem("rosa-wm-level", "35");
  assert.equal(page.values.size, 0);
});

test("Analytics needs its own opt-in, including after a legacy display-only acceptance", () => {
  const a = boot();
  assert.equal(a.scripts.length, 0);
  assert.equal(a.window.dataLayer, undefined);
  a.choose("deny");
  assert.equal(a.scripts.length, 0);
  a.reopen();
  a.get("#pv-display").checked = true;
  a.choose("save");
  assert.equal(a.scripts.length, 0);
  for (const value of [
    { display: true, saved: Date.now() },
    { display: true, analytics: "true", saved: Date.now() },
    { display: true, analytics: true, saved: Date.now() - 180 * 86400000 }
  ]) {
    a.values.set(key, JSON.stringify(value));
    const b = boot(a);
    assert.equal(b.scripts.length, 0);
    assert.equal(b.get("#pv-analytics").checked, false);
    if (value.analytics === undefined) assert.equal(b.get("#pv-display").checked, true);
  }
  const blocked = boot({ unavailable: true });
  blocked.choose("allow");
  assert.equal(blocked.scripts.length, 0);
});

test("Analytics-only consent queues Google's initialization and loads the container once", () => {
  const a = boot();
  a.reopen();
  a.get("#pv-analytics").checked = true;
  a.choose("save");
  a.listeners.pageshow();
  a.listeners.storage({ key });
  assert.deepEqual(a.scripts, [
    { async: true, src: "https://www.googletagmanager.com/gtm.js?id=GTM-PHD23HHR" }
  ]);
  const [consent, init] = a.window.dataLayer;
  assert.deepEqual([...consent].slice(0,2), ["consent","default"]);
  assert.deepEqual({...consent[2]}, {
    analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"
  });
  assert.equal(init[0], "js");
  assert.ok(Number.isFinite(init[1].getTime()));
  a.display.setItem("rosa-theme", "dark");
  assert.equal(a.values.has("rosa-theme"), false);
  assert.equal(boot(a).scripts.length, 1);
  assert.equal(boot({values:a.values, embedded:true}).scripts.length, 0);
});

test("Withdrawal stops analytics in open tabs and clears only the default GA cookies", () => {
  const a = boot();
  const b = boot(a);
  a.choose("allow");
  b.listeners.storage({key});
  for (const page of [a,b]) {
    assert.equal(page.scripts.length, 1);
    page.cookiesCleared.length = 0;
  }
  a.reopen();
  a.get("#pv-analytics").checked = false;
  a.choose("save");
  b.listeners.storage({key});
  for (const page of [a,b]) {
    assert.equal(page.window.dataLayer.at(-1)[2].analytics_storage, "denied");
    assert.equal(page.window.location.reloads, 1);
    assert.equal(page.get("#pv-display").checked, true);
    assert.deepEqual(page.cookiesCleared, ["_ga", "_ga_ABC123"].flatMap(name =>
      ["", "; Domain=panvide.com"].map(domain => name + "=; Max-Age=0; Path=/" + domain)));
  }
  assert.equal(boot(a).scripts.length, 0);
});
