import type { Metadata } from "next";
import { staticMetadata } from "@/lib/page-meta";

export const metadata: Metadata = staticMetadata("/noutati");

export default function NoutatiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
