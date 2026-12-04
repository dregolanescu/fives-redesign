import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { CookieBanner } from "@/components/cookie-banner";
import { Providers } from "@/components/providers";
import { StaticPageHead } from "@/components/localized-head";
import { SITE_URL } from "@/lib/site";
import { pageMeta } from "@/lib/page-meta";
import "./globals.css";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "700", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  // Resolves relative URLs in page metadata (og:url etc.). Comes from NEXT_PUBLIC_SERVER_URL.
  metadataBase: new URL(SITE_URL),
  title: {
    default: pageMeta["/"].ro.title,
    template: "%s | FIVE'S",
  },
  description: pageMeta["/"].ro.description,
  keywords: [
    "event production",
    "technical events",
    "sound engineering",
    "lighting design",
    "video production",
    "stage engineering",
    "AV Alliance",
    "Romania",
  ],
  icons: {
    icon: "/favicon.png",
  },
  openGraph: {
    type: "website",
    locale: "ro_RO",
    siteName: "FIVE'S",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ro" className={roboto.variable}>
      <body className="min-h-screen flex flex-col">
        <Providers>
          <StaticPageHead />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CookieBanner />
        </Providers>
      </body>
    </html>
  );
}
