"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { siteContent } from "@/data/siteContent";
import labels from "@/data/disclosures.json";

export function Navbar() {
  const [mobile, setMobile] = useState(false);
  const [policies, setPolicies] = useState(false);
  const container = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const disclosure = useRef<HTMLButtonElement>(null);
  const [home, ...links] = siteContent.navbar.links;

  function close() {
    setMobile(false);
    setPolicies(false);
  }

  useEffect(() => {
    function outside(event: Event) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("popstate", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("popstate", close);
    };
  }, []);

  return (
    <nav ref={container} className="pv-nav" aria-label="Main" onKeyDown={(event) => {
      if (event.key !== "Escape") return;
      if (policies) {
        setPolicies(false);
        disclosure.current?.focus();
      } else if (mobile) {
        close();
        menu.current?.focus();
      }
    }}>
      <div className="pv-nav-row">
        <Link className="pv-logo" href="/#home" onClick={close}>
          {siteContent.navbar.logo.part1}<span>{siteContent.navbar.logo.part2}</span>
        </Link>
        <button className="pv-menu" aria-expanded={mobile} aria-controls="pv-links"
          ref={menu} aria-label="Toggle menu" type="button"
          onClick={() => { setPolicies(false); setMobile(!mobile); }}>
          {mobile ? <X /> : <Menu />}
        </button>
        <div id="pv-links" data-open={mobile}>
          <div className="pv-home">
            <Link href={"/" + home.href} onClick={close}>{home.label}</Link>
            <button type="button" ref={disclosure} aria-label="Home disclosures"
              aria-controls="pv-policies" aria-expanded={policies}
              onClick={() => setPolicies(!policies)}>
              <ChevronDown size={16} />
            </button>
            <div id="pv-policies" hidden={!policies}>
              <Link href="/terms-of-use" onClick={close}>{labels.terms}</Link>
              <Link href="/privacy-policy" onClick={close}>{labels.privacy}</Link>
              <button type="button" data-pv-settings="" aria-haspopup="dialog"
                onClick={() => { close(); (mobile ? menu : disclosure).current?.focus(); }}>
                {labels.settings}
              </button>
            </div>
          </div>
          {links.map(({href, label}) =>
            <Link href={"/" + href} key={href} onClick={close}>{label}</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
