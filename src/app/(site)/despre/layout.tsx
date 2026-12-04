import type { Metadata } from "next";
import { staticMetadata } from "@/lib/page-meta";

export const metadata: Metadata = staticMetadata("/despre");

export default function DespreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
