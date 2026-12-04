import type { Metadata } from "next";
import { staticMetadata } from "@/lib/page-meta";

export const metadata: Metadata = staticMetadata("/contact");

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
