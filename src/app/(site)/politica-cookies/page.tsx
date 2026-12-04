import type { Metadata } from "next";
import { staticMetadata } from "@/lib/page-meta";
import { CookiePolicyContent } from "./content";

export const metadata: Metadata = staticMetadata("/politica-cookies");

export default function PoliticaCookiesPage() {
  return <CookiePolicyContent />;
}
