"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/lib/i18n";
import { pageMeta, type PageMeta, type StaticPath } from "@/lib/page-meta";

/**
 * Keeps the browser-tab title and the meta description in the visitor's language.
 * The server always renders the Romanian ones (one URL per page); when the visitor picks EN
 * these swap to English, and back when they return to RO.
 */
function useLocalizedMeta(ro: PageMeta | null, en: PageMeta | null) {
  const { lang } = useLanguage();
  const active = lang === "en" && en?.title ? en : ro;
  const title = active?.title || "";
  const description = active?.description || "";

  useEffect(() => {
    if (!title) return;
    const apply = () => {
      if (document.title !== title) document.title = title;
      if (description) {
        const tag = document.querySelector('meta[name="description"]');
        if (tag && tag.getAttribute("content") !== description) tag.setAttribute("content", description);
      }
    };
    apply();
    // Next can (re)write <head> after navigation; re-apply if it does.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [title, description]);
}

/** For the fixed pages: looks the current path up in lib/page-meta.ts. Rendered once, in the site layout. */
export function StaticPageHead() {
  const pathname = usePathname() || "/";
  const path = (pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname) as StaticPath;
  const entry = pageMeta[path] ?? null;
  useLocalizedMeta(entry?.ro ?? null, entry?.en ?? null);
  return null;
}

/** For CMS pages (projects, articles): values come from the document's SEO fields. */
export function LocalizedHead({ ro, en }: { ro: PageMeta; en: PageMeta | null }) {
  useLocalizedMeta(ro, en);
  return null;
}
