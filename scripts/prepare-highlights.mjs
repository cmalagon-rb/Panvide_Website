// Prepares the p2single "Single Cell Demo" export in public/highlights/ for the site.
// Runs before every build, so a fresh export from the Claude page can be dropped in as-is.
// Safe to run repeatedly: it only changes things that still need changing.
//
// 1. Links to private claude.ai pages: point to the local study pages when we have them,
//    otherwise drop the link (keep its text).
// 2. "full results" links on cards without a local page are removed (the card itself
//    opens its detail panel).
// 3. index.html#cN opens card N's detail panel (used by the homepage panels).
// 4. Page title reads "Single Cell Demo".
// 5. On phones, the fixed "dark mode" / "Rosa Bio" buttons no longer cover the page header.
// 6. A card that scores a perfect 1.000 against published methods (today the pancreas card)
//    shows its 95% confidence interval, computed from the test size the card states.
// 7. claude.ai URLs quoted in the card detail text (panels/*.json) are removed.

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), "public", "highlights");
const CLAUDE = "https://claude.ai/artifact/";

// claude.ai artifact id -> local study page (relative to public/highlights/).
// The export does not say which study page belongs to which claude.ai link. The seed below
// covers the first four; every mapping found later is learned automatically: a link whose id
// is unknown is matched to an unclaimed study page whose <title> starts with a token (an
// accession or dataset name) that appears in the card's text or in its detail panel
// (panels/cardN.json), and the match is recorded in public/highlights/.study-pages.json.
// import-highlights.mjs keeps that file across syncs and the sync commits it, so nobody has
// to edit this table again.
const SEED_STUDY_PAGES = {
  LTthSXNJBcsB83xjSXQwKq: "s/s1/index.html", // GSE123813
  YaEUyKUKgtHxabkoee9ruW: "s/s2/index.html", // SRP251372
  "7QE9JMnaYL1WsyGCGhHGPE": "s/s3/index.html", // bmcite
  "3c4oNTA6kiam82xj6hqCm5": "s/s4/index.html", // SRP268462
};
const MAP_FILE = join(root, ".study-pages.json");
const readJson = (p) => {
  try {
    return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : {};
  } catch {
    return {};
  }
};
// learned mappings win over the seed; entries whose page is not in this export are ignored
const STUDY_PAGES = Object.fromEntries(
  Object.entries({ ...SEED_STUDY_PAGES, ...readJson(MAP_FILE) }).filter(([, page]) => existsSync(join(root, page)))
);

// Every study page in the export (s/<name>/index.html) with the first token of its <title>,
// e.g. { page: "s/s1/index.html", token: "GSE123813" }. Tokens shorter than 4 characters are
// too generic to match on and are left empty.
function studyPages() {
  const dir = join(root, "s");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((n) => existsSync(join(dir, n, "index.html")))
    .sort()
    .map((n) => {
      const title = /<title>([^<]*)<\/title>/.exec(readFileSync(join(dir, n, "index.html"), "utf8"))?.[1] ?? "";
      const token = (title.trim().split(/\s+/)[0] ?? "").replace(/[^\w.-]/g, "");
      return { page: `s/${n}/index.html`, token: token.length >= 4 ? token : "" };
    });
}
const INDEX_ID = "12Y1fJvzEgSdhQQR8q9Gkf"; // "All studies (index)"

const DEEP_LINK = `<script id="card-deep-link">
/* Open a card's detail panel from a link like index.html#c7 */
(function () {
  function fromHash() {
    var m = /^#c(\\d+)$/.exec(location.hash), b = m && document.querySelector('#c' + m[1] + ' .cl');
    if (b) b.click();
  }
  window.addEventListener('load', fromHash);
  window.addEventListener('hashchange', fromHash);
})();
</script>
`;

// The buttons are position:fixed at top:12px (about 34px tall); push the page below them
// on narrow screens, where the header runs under them.
const TOP_FIX = `<style id="top-controls-fix">@media(max-width:899px){body{padding-top:56px!important}}</style>
`;
const addTopFix = (s) => {
  if (s.includes('id="top-controls-fix"')) return s;
  const i = s.indexOf("</head>");
  return i >= 0 ? s.slice(0, i) + TOP_FIX + s.slice(i) : s;
};

// Rule 6. A perfect score must not stand alone: it is shown with its 95% confidence interval.
// Nothing here is typed in: the card says what p2single scored (its row in the chart) and on
// how many cells ("tested on 321 held-out cells"), and for N of N correct the exact binomial
// (Clopper-Pearson) 95% interval is 0.025^(1/N) to 1, e.g. 0.989 to 1.000 for 321 cells. So
// the line follows the artifact: a new test size gives a new interval, a score below 1.000
// gives none. A perfect score whose test size cannot be read stops the build, so it is never
// published without its interval.
const KEY_LINE = /(<div class="key"><b>[^<]+<\/b> · p2single and the \d+ published methods)(?: · p2single 1\.000 \(95% CI [\d.]+–1\.000\))?(<\/div>)/;

function perfectScoreIntervals(html) {
  return html.replace(/<article class="sc" id="(c\d+)"[\s\S]*?<\/article>/g, (card, id) => {
    const key = KEY_LINE.exec(card);
    if (!key) return card;
    const stop = (why) => {
      console.error(`prepare-highlights: card ${id} compares p2single with published methods, but ${why}`);
      process.exit(1);
    };
    const score = /<title>p2single ([\d.]+)<\/title>/.exec(card)?.[1];
    if (!score) stop("its p2single score could not be read from the chart, so it is unknown whether a confidence interval is needed");
    let interval = "";
    if (Number(score) === 1) {
      const cells = /tested on ([\d,]+) (?:[a-z-]+ ){0,3}cells/i.exec(card)?.[1];
      const n = cells ? Number(cells.replaceAll(",", "")) : 0;
      if (!(n > 0)) stop("it scores a perfect 1.000 and does not say how many cells it was tested on, so its 95% confidence interval cannot be given");
      interval = ` · p2single 1.000 (95% CI ${(0.025 ** (1 / n)).toFixed(3)}–1.000)`;
    } else {
      console.log(`prepare-highlights: card ${id} p2single scores ${score}, not a perfect 1.000: no confidence interval added`);
    }
    return card.replace(KEY_LINE, `$1${interval}$2`);
  });
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function update(file, fn) {
  const path = join(root, file);
  if (!existsSync(path)) return;
  const before = readFileSync(path, "utf8");
  const after = fn(before);
  if (after !== before) {
    writeFileSync(path, after);
    console.log(`prepare-highlights: updated ${file}`);
  }
}

if (!existsSync(join(root, "index.html"))) {
  console.log("prepare-highlights: no public/highlights/index.html, skipping");
  process.exit(0);
}

// Main demo page
// Give the wide gene tables their own scrolling and pointer surface above the
// card's full-area button. Leave every table and its scientific text intact.
function prepareResultTables(html) {
  const css = `<style id="pv-result-tables">
.sc .pv-results { position:relative; z-index:2; min-width:0; max-width:100%; cursor:auto; container-type:inline-size; }
.sc .pv-results-scroll { overflow-x:auto; overscroll-behavior-x:contain; }
.sc .pv-results-scroll:focus-visible { outline:2px solid var(--accent-ink); outline-offset:2px; }
.sc .pv-results table.gt { min-width:40rem; }
.sc .pv-results table.gt :is(td,th) { white-space:normal; overflow-wrap:anywhere; }
.sc .pv-results table.gt :is(th, td):nth-child(3) { min-width: 6.25rem; overflow-wrap: normal; }
.sc .pv-results table.gt .litb { white-space: nowrap; min-height: 2rem; }
.sc .pv-results table.gt :is(td:nth-child(2), td.vc) { min-width: 9rem; }
.sc .pv-results-hint { display:none; }
@container (width < 40rem) {
  .sc .pv-results-hint { display:block; font-size:13px; color:var(--accent-ink); padding:4px 0; }
  .sc .pv-results table.gt { font-size:13px; }
  .sc .pv-results table.gt th { font-size:11px; }
}
</style>`;
  const clean = html.replace(/<style id="pv-result-tables">[\s\S]*?<\/style>/g, "")
    .replace(/<!-- pv-results -->[\s\S]*?(<table class="gt">[\s\S]*?<\/table>)[\s\S]*?<!-- \/pv-results -->/g, "$1");
  if (!clean.includes('<table class="gt">')) return clean;
  let index = 0;
  return clean.replace("</head>", css + "</head>").replace(/<table class="gt">[\s\S]*?<\/table>/g, table =>
    `<!-- pv-results --><div class="pv-results"><span class="pv-results-hint">Swipe or use arrow keys to see all columns ↔</span><div class="pv-results-scroll" role="region" aria-label="Gene results table ${++index}" tabindex="0">${table}</div></div><!-- /pv-results -->`);
}

update("index.html", (s) => {
  // "full results" links: local study page if we have one (table, then title-token fallback
  // within the card's own text), else remove the link. Each page is used by one card only.
  const pages = studyPages();
  const claimed = new Set(Object.values(STUDY_PAGES));
  const learned = {}; // id -> page, matched in this run and recorded in MAP_FILE
  const dropped = []; // "cN (id)" for links to claude.ai pages the export has no local page for
  s = s.replace(/<article class="sc" id="(c\d+)"[^>]*>[\s\S]*?<\/article>/g, (article, cardId) => {
    const panelPath = join(root, "panels", `card${cardId.slice(1)}.json`);
    const panel = existsSync(panelPath) ? readFileSync(panelPath, "utf8") : "";
    return article.replace(
      /<a class="go" href="https:\/\/claude\.ai\/artifact\/([A-Za-z0-9]+)(#[^"]*)?"[^>]*>(.*?)<\/a>/g,
      (all, id, hash = "", text) => {
        let page = STUDY_PAGES[id] ?? learned[id];
        if (!page) {
          const free = pages.filter((p) => p.token && !claimed.has(p.page));
          const hit = free.find((p) => article.includes(p.token)) ?? free.find((p) => panel.includes(p.token));
          if (hit) {
            page = hit.page;
            claimed.add(page);
            learned[id] = page;
            console.log(`prepare-highlights: card ${cardId} link to ${CLAUDE}${id} mapped to ${page} by its title "${hit.token}", recorded in .study-pages.json`);
          }
        }
        if (!page) {
          dropped.push(`${cardId} (${id})`);
          return "";
        }
        return `<a class="go" href="${page}${hash}" target="_blank" rel="noopener">${text}</a>`;
      }
    );
  });
  if (Object.keys(learned).length) {
    const map = { ...readJson(MAP_FILE), ...learned };
    writeFileSync(MAP_FILE, JSON.stringify(Object.fromEntries(Object.entries(map).sort()), null, 2) + "\n");
  }
  if (dropped.length) {
    console.log(`prepare-highlights: ${dropped.length} card link(s) to claude.ai pages with no local study page, link dropped: ${dropped.join(", ")}`);
  }
  // any other claude.ai link: keep the text, drop the link
  s = s.replace(new RegExp(`<a [^>]*href="${esc(CLAUDE)}[^"]*"[^>]*>(.*?)</a>`, "g"), "$1");
  s = s.replace("<title>p2single Highlights</title>", "<title>Single Cell Demo</title>");
  s = s.replace("<h1>p2single Highlights</h1>", "<h1>Single Cell Demo</h1>");
  s = perfectScoreIntervals(s);
  s = prepareResultTables(s);
  s = addTopFix(s);
  if (!s.includes('id="card-deep-link"')) {
    const i = s.lastIndexOf("</body>");
    s = i >= 0 ? s.slice(0, i) + DEEP_LINK + s.slice(i) : s + DEEP_LINK;
  }
  return s;
});

// Study pages (every s/<name>/index.html in the export)
for (const { page: studyPage } of studyPages()) {
  update(studyPage, (s) => {
    for (const [id, page] of Object.entries(STUDY_PAGES)) {
      s = s.replaceAll(CLAUDE + id, "../" + page.slice(2));
    }
    s = s.replaceAll(CLAUDE + INDEX_ID, "../../index.html");
    s = s.replaceAll("All studies (index)", "All highlights");
    // sidenav entries for pages we don't have
    s = s.replace(new RegExp(`,?\\n\\s*\\['[A-Za-z0-9]+', '${esc(CLAUDE)}[A-Za-z0-9]+', '[^']*'\\]`, "g"), "");
    // study-nav links to pages we don't have: drop them from the nav entirely
    s = s.replace(/(<nav class="studies"[\s\S]*?<\/nav>)/, (nav) =>
      nav.replace(new RegExp(`<a href="${esc(CLAUDE)}[^"]*"[^>]*>[\\s\\S]*?</a>`, "g"), "")
    );
    // any remaining claude.ai link in the text: keep the text, drop the link
    s = s.replace(new RegExp(`<a href="${esc(CLAUDE)}[^"]*"[^>]*>([\\s\\S]*?)</a>`, "g"), "$1");
    return addTopFix(s);
  });
}

// Card detail panels are JSON files whose strings hold HTML, so a quote inside them is
// written \". A link to a claude.ai page keeps its text and loses the link; claude.ai URLs
// quoted in the provenance text are dropped. Neither pattern may take a backslash: taking the
// one in a closing \" leaves a bare quote and the file stops being JSON.
const panelsDir = join(root, "panels");
if (existsSync(panelsDir)) {
  const panelLink = new RegExp(`<a href=\\\\"${esc(CLAUDE)}[^"\\\\]*\\\\"[^>]*>([\\s\\S]*?)<\\\\?/a>`, "g");
  const panelUrl = new RegExp(`${esc(CLAUDE)}[A-Za-z0-9]+(#[^\\s,)"\\\\]*)?(, )?`, "g");
  for (const f of readdirSync(panelsDir).filter((f) => f.endsWith(".json"))) {
    update(`panels/${f}`, (s) => s.replace(panelLink, "$1").replace(panelUrl, ""));
    // A panel that does not parse shows "This panel could not be loaded" on the site: stop here.
    try {
      JSON.parse(readFileSync(join(panelsDir, f), "utf8"));
    } catch (e) {
      console.error(`prepare-highlights: panels/${f} is not valid JSON (${e.message}); fix it before publishing`);
      process.exit(1);
    }
  }
}
