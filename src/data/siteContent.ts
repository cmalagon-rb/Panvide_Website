// =============================================================================
// SITE CONTENT - Edit text here without touching component code
// =============================================================================
//
// HOW TO EDIT:
// 1. Find the section you want to edit (hero, valueProps, technology, etc.)
// 2. Change the text inside the quotes
// 3. Save and commit - the site will auto-deploy
//
// IMPORTANT:
// - The Single Cell Demo and Liquid Biopsy Demo cards are generated from the artifact
//   exports, not typed here (see the singleCellDemo / liquidBiopsyDemo sections below and
//   README "Single Cell Demo" / "Liquid Biopsy Demo")
// - Don't delete quotes "" or commas ,
// - Don't change iconKey values unless instructed
// - Multi-line text uses backticks ` instead of quotes
//
// =============================================================================

export const siteContent = {
  // ===========================================================================
  // HERO SECTION
  // ===========================================================================
  hero: {
    title: {
      part1: "Stratification of",
      highlight: "Genomic Sequence Complexity",
      part2: "and Phenotypes for Precision Medicine",
    },
    subtitle: [
      "Statistics-first.",
      "No reference genome required.",
      "Unbiased discovery.",
    ],
    primaryButton: "Benefits of Panvide Technology",
    updateNotice: {
      text: "The website is being updated with additional content.",
      contactPrefix: "Please contact:",
      email: "BD@panvide.com",
      contactSuffix: "for more information.",
    },
  },

  // ===========================================================================
  // BENEFITS SECTION
  // ===========================================================================
  benefits: {
    title: "Benefits of Panvide Technology",
    items: [
      "Panvide's \"statistics first\" Semore platform allows detection of genomic complexity missed by other methods",
      "Allows faster, cheaper, smarter genomics analysis",
      "Readily scalable",
      "Agnostic to nucleic acid type: DNA (WGS and targeted), RNA, short and long read, exome, non-coding regions, ctDNA, bisulfite, etc.",
      "Detects structure-based changes, not based on gene panels",
      "Can be used with tissue sample or liquid biopsy (plasma cfDNA)",
      "Software = AI ready",
      "Diverse applications: Dx, Tx, other",
    ],
  },

  // ===========================================================================
  // VALUE PROPS SECTION (Smarter. Better. Faster.)
  // ===========================================================================
  valueProps: {
    title: {
      part1: "Panoptic.",
      highlight: "Faster. Cheaper.",
    },
    subtitle: "",
    items: [
      {
        iconKey: "zap",
        title: "Speed",
        description: "Faster processing, lower overhead.",
      },
      {
        iconKey: "target",
        title: "Accuracy",
        description: "Assess all sequence variation in a sample with no bias.",
      },
      {
        iconKey: "trendingDown",
        title: "Cost",
        description: "High-efficiency analysis tools.",
      },
    ],
  },

  // ===========================================================================
  // TECHNOLOGY SECTION
  // ===========================================================================
  technology: {
    title: {
      part1: "A",
      highlight: "Statistics-First",
      part2: "Approach.",
    },
    paragraphs: [
      "A new paradigm for analysis of nucleic acid sequence information. Unlike traditional methods, we require no reference genome for sequence alignment.",
      "Our approach enables truly unbiased discovery, identifying patterns and variations that conventional tools simply cannot detect.",
    ],
    techSummary: [
      {
        title: "Why Statistics First",
        description: "Our statistics-first approach analyzes raw data directly, eliminating reference genome bias and enabling detection of all genomic complexity.",
      },
      {
        title: "White Papers",
        description: "Read our white papers on the benefits of a statistics-first approach to genomic analysis.",
        papers: [
          {
            title: "Benefits of a Statistics-first Approach to Analyzing Nucleic Acid Sequence Data",
            file: "/whitepapers/rosabio-benefits-of-statistics-first-approach.pdf",
          },
          {
            title: "Statistics-First Genomic Analysis: Expanding Detection beyond the Limits of Reference Alignment in Precision Medicine",
            file: "/whitepapers/rosabio-statistics-first-genomic-analysis-oct-2026.pdf",
          },
          {
            title: "Novel Algorithms for Interpretable, Ultra-Efficient Precision Medicine",
            file: "/whitepapers/rosabio-novel-algorithms-precision-medicine.pdf",
          },
          {
            title: "p2single: Prediction and Interpretation of Phenotypes at Single-Cell Resolution",
            file: "/whitepapers/rosabio-p2single-single-cell-prediction-engine.pdf",
          },
        ],
      },
      {
        title: "Precision Medicine Applications",
        description: "Patient stratification using sequence variation that predicts treatment response and disease progression.",
      },
    ],
    slides: {
      pdfPath: "/slides/techsummary.pdf",
      items: [
        { title: "Enhanced Measurement of Genomic Complexity", subtitle: "To Drive Clinical Breakthroughs" },
        { title: "Old Paradigm, New Reality", subtitle: "NGS technologies generating massive amounts of genomic data" },
        { title: "Reference Genomes Poorly Represent Biology", subtitle: "Current methods are dependent on comparisons to reference genomes" },
        { title: "Legacy Genomics Workflows", subtitle: "Complex, time and resource intensive, with unavoidable data loss" },
        { title: "Panvide Changes the Paradigm", subtitle: "A statistics-first approach" },
        { title: "Panvide's Semore Platform", subtitle: "Smarter, faster, cheaper genomic analysis" },
        { title: "Comparison of Approaches", subtitle: "Traditional Alignment vs Statistics-First" },
        { title: "Panvide Semore Software Accuracy", subtitle: "Ability to detect all genetic features" },
        { title: "Panvide Semore Software Overview", subtitle: "Statistics-first detection of genomic complexity" },
        { title: "Panvide Intellectual Property", subtitle: "Differentiated and protectable approach" },
      ],
    },
  },

  // ===========================================================================
  // SINGLE CELL DEMO SECTION (shown right under the hero)
  //
  // The cards, their numbers, charts and sources are NOT edited here. They come from
  // the p2single artifact export in public/highlights/ (parsed at build time into
  // src/data/singleCellDemo.generated.json). They follow the artifact on their own
  // (see README). Only presentation choices live here:
  // Nothing below names a card id, so the section follows whatever the artifact holds:
  //   featuredCount: how many cards show large on the top row. They are the FIRST cards in
  //                  the artifact's own order, so the artifact author decides what is featured.
  //   featured:      optional ids to pin on the top row instead (ids that no longer exist are
  //                  ignored, empty slots are filled from artifact order). Keep it [] for
  //                  artifact order.
  //   hidden:        card ids to leave off the homepage (they stay in the full demo)
  //   stats:         the strip under the header, every value computed from all cards:
  //                  "cardCount" (studies shown), "bestAuc" (highest AUC headline),
  //                  "mostMethodsBeaten" (largest number of published methods p2single tops in
  //                  one comparison chart), "updated" (artifact's last-updated date)
  //   cards:         optional per-card overrides: badge, headline, metricLabel, chartMin.
  //                  Badges are otherwise derived ("Top of N methods", "Unseen patients", ...).
  //   label / title / description: "" = use the artifact's own text
  //   paper:         optional text link shown under the "Open the full demo" button
  //                  (label and the PDF's path under public/)
  // ===========================================================================
  singleCellDemo: {
    artifactUrl: "https://claude.ai/artifact/CcKXrB5KSXn2khh9pR5Y4X",
    label: "p2single results",
    title: "Single Cell Demo",
    description: "Sequence-level models, tested on cells they never saw. Every score is on cells, patients or experiments kept out of training.",
    src: "/highlights/index.html",
    openLabel: "Open the full demo",
    paper: { label: "Read the white paper", file: "/whitepapers/rosabio-p2single-single-cell-prediction-engine.pdf" },
    featuredCount: 2,
    featured: [] as string[],
    hidden: [] as string[],
    stats: [
      { from: "cardCount", label: "public studies" },
      { from: "bestAuc", label: "best score on cells the model never saw" },
      { from: "mostMethodsBeaten", label: "published methods beaten in one test" },
      { from: "updated", label: "artifact last updated" },
    ] as { from: "cardCount" | "bestAuc" | "mostMethodsBeaten" | "updated"; label: string }[],
    cards: {} as Record<string, { badge?: string; headline?: string; metricLabel?: string; chartMin?: number }>,
  },

  // ===========================================================================
  // LIQUID BIOPSY DEMO SECTION (shown right under the Single Cell Demo)
  //
  // Works exactly like the Single Cell Demo above, from the P2G liquid biopsy artifact.
  // The cards, numbers, charts and sources are NOT edited here: they come from the artifact
  // page in public/liquid-biopsy/ (parsed at build time into
  // src/data/liquidBiopsyDemo.generated.json). They follow the artifact on their own
  // (see README "Liquid Biopsy Demo"). Same options as singleCellDemo, plus:
  //   moreLabel: heading of the horizontal strip of non-featured cards
  //   stats:     besides the singleCellDemo rules, "paperComparisons" (comparisons where P2G
  //              is within 0.02 of the paper's AUC or higher, as the artifact colours them,
  //              e.g. "11 of 28") and "questionCount" (study questions scored on held-out
  //              samples). A stat the artifact has no data for is left out.
  // ===========================================================================
  liquidBiopsyDemo: {
    artifactUrl: "https://claude.ai/artifact/GdVZhFeKtZ9uyrx1xFWiE6",
    label: "P2G results",
    title: "Liquid Biopsy Demo",
    description: "One model built straight from raw sequencing reads, for RNA and DNA alike, with no gene list. Every score is on samples kept out of training.",
    src: "/liquid-biopsy/index.html",
    openLabel: "Open the full demo",
    moreLabel: "More results",
    featuredCount: 2,
    featured: [] as string[],
    hidden: [] as string[],
    stats: [
      { from: "paperComparisons", label: "published results matched or beaten" },
      { from: "bestAuc", label: "best score on samples the model never saw" },
      { from: "questionCount", label: "study questions scored on held-out samples" },
      { from: "updated", label: "artifact last updated" },
    ] as {
      from: "cardCount" | "bestAuc" | "mostMethodsBeaten" | "updated" | "paperComparisons" | "questionCount";
      label: string;
    }[],
    cards: {} as Record<string, { badge?: string; headline?: string; metricLabel?: string; chartMin?: number }>,
  },

  // ===========================================================================
  // LEADERSHIP SECTION
  // ===========================================================================
  leadership: {
    title: "Leadership",
    subtitle: "",
    team: [
      {
        initials: "JS",
        name: "Julia Salzman",
        title: "Founder",
        description: `Associate Professor in the Department of Biomedical Data Science, and by courtesy in Biology and Statistics at Stanford University. A.B. in Mathematics from Princeton University magna cum laude and Ph.D. from Stanford University in Statistics. Developed statistical algorithms that discovered circular RNA and statistics-first genomic algorithms. Research funded by NIH, NSF, CZI. Recognized with Alfred P. Sloan Fellowship, McCormick-Gabilan Fellowship, and NSF CAREER Award.`,
      },
      {
        initials: "MR",
        name: "Michael Rabson",
        title: "Co-Founder & CEO",
        description: `More than 25 years of experience in life sciences. Former partner at Wilson Sonsini Goodrich & Rosati for 15 years. Served as General Counsel of Maxygen (MAXY) and Cytokinetics (CYTK). Former patent examiner at USPTO focused on biotechnology. Member of the patent bar. Author of scientific publications in Science, Nature, PNAS. Ph.D. from Yale University and J.D. from Yale Law School.`,
      },
    ],
  },

  // ===========================================================================
  // NAVBAR / NAVIGATION
  // ===========================================================================
  navbar: {
    logo: {
      part1: "Pan",
      part2: "vide",
    },
    links: [
      { href: "#home", label: "Home" },
      { href: "#technology", label: "Technology" },
      { href: "#demo", label: "Single Cell Demo" },
      { href: "#liquid-biopsy", label: "Liquid Biopsy Demo" },
      { href: "#leadership", label: "About" },
      { href: "#contact", label: "Contact" },
    ],
  },

  // ===========================================================================
  // FOOTER / CONTACT
  // ===========================================================================
  footer: {
    logo: {
      part1: "Pan",
      part2: "vide",
    },
    contactText: "For corporate partnerships and business development:",
    email: "BD@panvide.com",
    copyright: "Panvide. All rights reserved.",
  },
};