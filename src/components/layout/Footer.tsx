import Link from "next/link";
import { Mail } from "lucide-react";
import { siteContent } from "@/data/siteContent";
import labels from "@/data/disclosures.json";

export function Footer() {
  const { logo, contactText, email, copyright } = siteContent.footer;
  return (
    <footer id="contact" className="pv-footer">
      <div className="pv-footer-row">
        <div>
          <Link href="/#home" className="pv-logo">{logo.part1}<span>{logo.part2}</span></Link>
          <p>{contactText}</p>
          <a href={"mailto:" + email} className="pv-email"><Mail size={21} />{email}</a>
        </div>
        <nav aria-label="Page links">
          {siteContent.navbar.links.map(({href, label}) =>
            <Link key={href} href={"/" + href}>{label}</Link>
          )}
        </nav>
        <nav aria-label="Disclosures">
          <Link href="/terms-of-use">{labels.terms}</Link>
          <Link href="/privacy-policy">{labels.privacy}</Link>
          <button type="button" data-pv-settings="" aria-haspopup="dialog">{labels.settings}</button>
        </nav>
      </div>
      <div className="pv-fine">
        <p>{labels.research}</p>
        <p>© {new Date().getFullYear()} {copyright}</p>
      </div>
    </footer>
  );
}
