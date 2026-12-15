# Panvide Website

Dark theme with particle effects background.

## Getting Started

Open [https://www.panvide.com/](https://www.panvide.com/)

## Editing Site Content

All site text is centralized in a single file for easy editing:

**`src/data/siteContent.ts`**

### Editable Sections

| Section      | What You Can Edit                                                   |
| ------------ | ------------------------------------------------------------------- |
| `hero`       | Main title, highlighted text, subtitle, button label                |
| `valueProps` | "Smarter. Better. Faster." section - title, subtitle, 3 value cards |
| `technology` | Technology section title, paragraphs, external link                 |
| `singleCellDemo` | Presentation only: featured cards, badges, stats strip, section copy. The study results themselves are not edited here (see "Where the study results on the site come from") |
| `liquidBiopsyDemo` | Same as `singleCellDemo`, for the Liquid Biopsy Demo (see "Liquid Biopsy Demo" below) |
| `leadership` | Section title, subtitle, team member cards (name, title, bio)       |
| `navbar`     | Logo text, navigation links                                         |
| `footer`     | Logo text, contact text, email, copyright                           |

### How to Edit

1. Open `src/data/siteContent.ts`
2. Find the section you want to edit
3. Change the text inside the quotes
4. Save the file

### Important Rules

- **Don't delete quotes `""`** or commas `,`
- **Don't change `iconKey` values** unless instructed
- **Multi-line text** uses backticks `` ` `` instead of quotes

### Example

To change the hero subtitle:

```typescript
hero: {
  // ...
  subtitle: "Your new subtitle text here.",
  // ...
},
```

## Where the study results on the site come from

Every study result on the site, on the homepage cards as well as on the two full demo pages,
is read from the two public Claude artifacts. None of it is typed into this repo:

| On the site | Artifact | Copy in this repo |
| --- | --- | --- |
| Single Cell Demo (homepage section and `/highlights/`) | `https://claude.ai/artifact/CcKXrB5KSXn2khh9pR5Y4X` | `public/highlights/` |
| Liquid Biopsy Demo (homepage section and `/liquid-biopsy/`) | `https://claude.ai/artifact/GdVZhFeKtZ9uyrx1xFWiE6` | `public/liquid-biopsy/` |

- **The site follows the artifacts on its own.** A scheduled job
  (`.github/workflows/sync-demos.yml`) checks both artifacts every 15 minutes. When a new
  version is published it downloads the files, rebuilds and commits to `main`, and Vercel
  deploys. Nobody has to do anything; a change is live roughly 15 to 30 minutes after it is
  published on the artifact.
- **The homepage numbers are the artifact's numbers.** At every build the card titles, headline
  numbers, chart values, sources and the stats strip are read out of the artifact pages
  (`src/data/*.generated.json`, never edited by hand). The homepage and the full demo page are
  built from the same copy in the same commit, so they cannot show different versions.
- **To change a result, change the artifact.** Editing a number in this repo is never the way:
  the next sync would overwrite it.
- **One exception to "15 minutes":** text edited in place on the Liquid Biopsy page (its
  headings and notes can be edited on the artifact itself) reaches the site once a day,
  through a Claude routine. See "Liquid Biopsy Demo" below.
- **If a sync fails** the site keeps the last good version and one GitHub issue titled
  "Demo sync failed: ..." is opened.

The sections below explain each demo; the sync itself is described in
`docs/demo-sync-routine.md`.

## Single Cell Demo

The "Single Cell Demo" section and the full demo at `/highlights/` mirror the public
Claude artifact `https://claude.ai/artifact/CcKXrB5KSXn2khh9pR5Y4X` (p2single highlights).

How it fits together:

- `public/highlights/` is the artifact's export (the page, one detail panel per card, the study
  pages and the viewers). `public/highlights/.artifact-version.json` records which artifact
  version it is and lists the files.
- `scripts/prepare-highlights.mjs` (runs before every dev/build) rewrites links to the private
  claude.ai study pages and retitles the page. It also gives a perfect score its confidence
  interval: a card that compares p2single with published methods and scores 1.000 gets
  "p2single 1.000 (95% CI 0.989–1.000)" added to its chart caption. The interval is computed,
  not typed: it is the exact binomial 95% interval for the number of test cells the card
  states (0.989 for 321 cells), so it changes with the artifact, and a perfect score whose test
  size cannot be read stops the build.
- `scripts/extract-demo.mjs` (also before every dev/build) parses the export into
  `src/data/singleCellDemo.generated.json`: page header, every card's tag, title, scope,
  headline number, chart rows, sources and link. The homepage renders from that file through
  `src/lib/demo.ts`. Never edit the generated file by hand.
- `siteContent.singleCellDemo` holds only presentation choices, and none of them name a card
  id, so the section follows the artifact on its own:
  - the featured (large) cards are the first `featuredCount` cards in the artifact's own order;
    every other study goes into the horizontal "More studies" strip, so the section stays the
    same height however many studies the artifact has
  - the stats strip is computed over all cards (study count, best AUC, most published methods
    beaten in one comparison chart, artifact last-updated date)
  - badges are derived from each card ("Top of N methods" for a comparison chart, "Unseen
    patients", "Across species", ...)
  - per-card overrides (`cards`, `featured`) exist for editorial exceptions and are empty
  - `paper` (optional) adds a text link under the "Open the full demo" button; it points at
    the p2single white paper in `public/whitepapers/`
- Links from a card to its full study page: `prepare-highlights.mjs` maps claude.ai study
  links to the local pages under `public/highlights/s/`. A link it has not seen is matched to
  an unclaimed study page whose `<title>` starts with a token (accession or dataset name) found
  in the card's text or its detail panel, and the match is recorded in
  `public/highlights/.study-pages.json`, which the sync keeps and commits, so the mapping is
  permanent without a code change. A link with no matching page is dropped and its text kept.
  Both cases print a `prepare-highlights:` line during the build.

### Updating the demo when the artifact changes

Nothing to do: `.github/workflows/sync-demos.yml` checks the artifact every 15 minutes. When
its published version changed, the job downloads the files from the artifact's public frame
host (`scripts/fetch-artifact.mjs`), replaces `public/highlights/`, regenerates the card data,
runs the full build and commits to `main`, which Vercel deploys. A failed sync opens one issue
titled "Demo sync failed: ..." and leaves the site on the last good version; if `extract-demo`
is what failed, the artifact's markup changed and the parser needs fixing. Details:
`docs/demo-sync-routine.md`.

To do the same by hand: `node scripts/sync-artifacts.mjs` then `npm run build`.

## Liquid Biopsy Demo

The "Liquid Biopsy Demo" section (nav tab of the same name, right under the Single Cell Demo)
and the full page at `/liquid-biopsy/index.html` mirror the Claude artifact
`https://claude.ai/artifact/GdVZhFeKtZ9uyrx1xFWiE6` (P2G liquid biopsy highlights). It works
like the Single Cell Demo, and both sections are drawn by the same component
(`src/components/sections/DemoSection.tsx`) from the same view rules (`src/lib/demo.ts`):

- `public/liquid-biopsy/index.html` is the artifact's page (it is a single page).
  `.artifact-version.json` records the artifact version; `.artifact-edits.json` holds the
  page's in-place text edits, which the artifact keeps in its database rather than in the page.
- `scripts/prepare-liquid-biopsy.mjs` (before every dev/build) writes those edits into the page,
  retitles it "Liquid Biopsy Demo", drops links to private claude.ai pages, and outlines the
  card a homepage link lands on (`index.html#<card id>`).
- `scripts/extract-liquid-biopsy.mjs` (also before every dev/build) parses the page into
  `src/data/liquidBiopsyDemo.generated.json`: header, every result card's tag, title, scope,
  headline number (from the card's own title), sources, and chart rows. The page draws its
  charts in the browser from embedded data, so the row charts (P2G vs the paper, sensitivity at
  95% specificity, untested questions, cross-center models) are read from that data, and a
  results table with an AUC column becomes a row chart. Scatter plots and heatmaps show the
  headline number and the card's note instead. Never edit the generated file by hand.
- `siteContent.liquidBiopsyDemo` holds only presentation choices, with the same rules as the
  Single Cell Demo (first `featuredCount` cards in artifact order are featured, the rest go into
  the "More results" strip). The stats strip uses two extra rules: `paperComparisons`
  (comparisons where P2G is within 0.02 of the paper's AUC or higher, as the artifact colours
  them) and `questionCount` (study questions scored on held-out samples). Badges are derived
  from each card ("Beats the paper", "Matches the paper", "Known answer", "Another lab", ...).

### Updating the demo when the artifact changes

Two things can change, and each has its own path:

- **A new published version of the page**: picked up by `.github/workflows/sync-demos.yml`
  within about 15 minutes, exactly like the Single Cell Demo. The in-page edits already
  recorded in `.artifact-edits.json` are kept.
- **Text edited in place on the page**: these edits are not in the public files, only a Claude
  session on the Rosa Bio account can read them. A daily Claude Code cloud routine does that,
  opens a pull request and merges it itself once the build and the Vercel preview pass: the
  routine prompt is in `docs/liquid-biopsy-sync-routine.md`.

## Tech Stack

- **Framework**: Next.js 16
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Particles**: tsparticles

## Deployment

Deployed on [Vercel](https://vercel.com). The Vercel project is connected to this repository:
every commit on `main` is built and deployed to www.panvide.com, and every pull request gets a
preview. If a build fails, the previous deployment stays live.

Run the full build before merging a change (`npm run build`), not only the linter: the build
also runs the demo scripts and their checks.

## Commits

- The scheduled sync commits as `cmalagon-rb` with the message
  `content: sync <demo> from artifact <version>`.
