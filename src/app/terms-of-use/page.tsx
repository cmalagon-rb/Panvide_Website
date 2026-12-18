import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import copy from "@/data/terms.json";

export const metadata: Metadata = {
  title: "Website Terms of Use | Panvide",
  description: "Terms for using Panvide’s website, research demonstrations, white papers and other materials.",
  alternates: { canonical: "/terms-of-use" },
};

export default function TermsOfUse() {
  return <LegalPage copy={copy} />;
}
