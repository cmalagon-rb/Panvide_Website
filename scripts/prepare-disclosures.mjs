// Run after the normal imports and card extraction. The exports bypass Next's
// layout, and a later artifact sync can replace every one of these HTML files.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const labels = JSON.parse(readFileSync("src/data/disclosures.json", "utf8"));
const escapeText = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const head = `<!-- pv:head --><link rel="stylesheet" href="/panvide/privacy.css"><script src="/panvide/privacy.js"></script><!-- /pv:head -->`;
const footer = `<!-- pv:footer --><footer id="pv-demo-footer">
  <div class="pv-demo-links">
    <a href="/#home" class="pv-demo-brand">Pan<span>vide</span></a>
    <a href="mailto:BD@panvide.com">BD@panvide.com</a>
  </div>
  <div class="pv-demo-links">
    <a href="/#home">Home</a>
    <a href="/#technology">Technology</a>
    <a href="/#demo">Single Cell Demo</a>
    <a href="/#liquid-biopsy">Liquid Biopsy Demo</a>
    <a href="/#leadership">About</a>
    <a href="/#contact">Contact</a>
  </div>
  <div class="pv-demo-links">
    <a href="/terms-of-use">${escapeText(labels.terms)}</a>
    <a href="/privacy-policy">${escapeText(labels.privacy)}</a>
    <button type="button" data-pv-settings aria-haspopup="dialog">${escapeText(labels.settings)}</button>
  </div>
  <p>${escapeText(labels.research)}</p>
  <p>© 2026 Panvide Inc. All rights reserved.</p>
</footer><!-- /pv:footer -->`;

function exportPages(root) {
  return readdirSync(root, { withFileTypes: true }).flatMap(entry => {
    const path = join(root, entry.name);
    if (entry.isDirectory()) return exportPages(path);
    return entry.isFile() && /\.html?$/i.test(path) ? [path] : [];
  });
}

function prepare(path) {
  const initial = readFileSync(path, "utf8");
  const clean = initial.replace(/<!-- pv:(head|footer) -->[\s\S]*?<!-- \/pv:\1 -->/g, "");
  // Route only the two known display keys through a small allowlist. If the
  // controller fails to load, the demos' existing try/catch keeps values in memory.
  const patched = clean
    .replace(/\blocalStorage\.getItem\((KEY|WK)\)/g, "window.PanvideDisplay.getItem($1)")
    .replace(/\blocalStorage\.setItem\(KEY,/g, "window.PanvideDisplay.setItem(KEY,");
  if (/\b(?:localStorage|sessionStorage|indexedDB)\b|document\.cookie|googletagmanager\.com|google-analytics\.com|\bgtag\s*\(/i.test(patched)) {
    throw new Error("Review new storage or tracking before deploying " + path);
  }
  const start = /<head\b[^>]*>/i.exec(patched);
  // The liquid biopsy export can have more than one closing body tag.
  const end = patched.toLowerCase().lastIndexOf("</body>");
  if (!start || end <= start.index || patched.includes("<!-- pv:")) {
    throw new Error("Check the disclosure insertion points for " + path);
  }
  const at = start.index + start[0].length;
  const next = patched.slice(0, at) + head + patched.slice(at, end) + footer + patched.slice(end);
  return { path, initial, next };
}

const pages = ["public/highlights", "public/liquid-biopsy"].flatMap(exportPages).map(prepare);
for (const { path, initial, next } of pages) if (initial !== next) writeFileSync(path, next);
console.log("Added or verified disclosures on " + pages.length + " demo pages.");
