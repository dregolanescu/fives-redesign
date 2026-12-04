import type { Metadata } from "next";
import { staticMetadata } from "@/lib/page-meta";
import { PrivacyPolicyContent } from "./content";

export const metadata: Metadata = staticMetadata("/confidentialitate");

export default function ConfidentialitatePage() {
  return <PrivacyPolicyContent />;
}
