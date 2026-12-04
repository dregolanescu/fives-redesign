import type { Metadata } from "next";
import { staticMetadata } from "@/lib/page-meta";

export const metadata: Metadata = staticMetadata("/proiecte");

export default function ProiecteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
