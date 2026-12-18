import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import copy from "@/data/privacy.json";

export const metadata: Metadata = {
  title: "Privacy Policy | Panvide",
  description: "How Panvide handles website visits, browser preferences, business inquiries and privacy requests.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicy() {
  return <LegalPage copy={copy} policy />;
}
