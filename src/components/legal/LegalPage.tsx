import Link from "next/link";
import { Fragment } from "react";
import labels from "@/data/disclosures.json";

type Block = { text: string } | { heading: string } | { list: string[] } |
  { table: string[][] } | { address: string };
type Copy = {
  intro: Block[];
  sections: { title: string; short: string; blocks: Block[] }[];
};

function Inline({ text }: { text: string }) {
  const parts = text.split(/(www\.panvide\.com|privacy@panvide\.com|BD@panvide\.com)/g);
  return parts.map((part, i) => {
    if (i % 2 === 0) return part;
    const subject = text.includes("Privacy Rights Request") ? "?subject=Privacy%20Rights%20Request" : "";
    const href = part.includes("@") ? "mailto:" + part + subject : "https://www.panvide.com/";
    return <a key={i} href={href}>{part}</a>;
  });
}

function Paragraph({ text }: { text: string }) {
  const lead = text.match(/^([^:]{1,80}:) (.+)$/);
  return lead ? <><strong>{lead[1]}</strong>{" "}<Inline text={lead[2]} /></> : <Inline text={text} />;
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, index) => {
    if ("heading" in block) return <h3 key={index}>{block.heading}</h3>;
    if ("list" in block) return <ul key={index}>{block.list.map(item =>
      <li key={item}><Paragraph text={item} /></li>)}</ul>;
    if ("table" in block) {
      const [head, ...rows] = block.table;
      return (
        <div key={index} className="pv-table" tabIndex={0} role="region" aria-label="Personal information by category">
          <table>
            <thead><tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{rows.map(([label, examples, source]) =>
              <tr key={label}><th scope="row">{label}</th><td>{examples}</td><td>{source}</td></tr>
            )}</tbody>
          </table>
        </div>
      );
    }
    if ("address" in block) return <address key={index}>{block.address.split("\n").map((line,i) =>
      <Fragment key={line}>{i > 0 && <br />}<Inline text={line} /></Fragment>
    )}</address>;
    return <p key={index}><Paragraph text={block.text} /></p>;
  });
}

export function LegalPage({ copy, policy = false }: { copy: Copy; policy?: boolean }) {
  return (
    <main className="pv-legal" id="document-top">
      <header>
        <span className="pv-kicker">Panvide Inc.</span>
        <h1>{policy ? labels.privacy : "Website Terms of Use"}</h1>
        <p>Effective {policy ? labels.privacyDate : labels.date}</p>
      </header>
      <div className="pv-legal-grid">
        <nav className="pv-index" aria-label="On this page">
          <p className="pv-index-title">On this page</p>
          {copy.sections.map(({ short }, i) =>
            <a key={short} href={"#section-" + (i + 1)}>{i + 1}. {short}</a>
          )}
        </nav>
        <article>
          <Blocks blocks={copy.intro} />
          {copy.sections.map(({ title, blocks }, i) =>
            <Fragment key={title}>
              <h2 id={"section-" + (i + 1)}>{title}</h2>
              <Blocks blocks={blocks} />
              {policy && i === 3 &&
                <button type="button" data-pv-settings="" aria-haspopup="dialog">{labels.settings}</button>}
            </Fragment>
          )}
          <div className="pv-end">
            <Link href={policy ? "/terms-of-use" : "/privacy-policy"}>
              {policy ? labels.terms : labels.privacy}
            </Link>
            <a href="#document-top">Back to top ↑</a>
          </div>
        </article>
      </div>
    </main>
  );
}
