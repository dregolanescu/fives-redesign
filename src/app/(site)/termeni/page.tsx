import type { Metadata } from "next";
import { staticMetadata } from "@/lib/page-meta";
import { TermsContent } from "./content";

export const metadata: Metadata = staticMetadata("/termeni");

export default function TermeniPage() {
  return <TermsContent />;
}
