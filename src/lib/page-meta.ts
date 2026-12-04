/**
 * Browser-tab title and meta description for the fixed pages, in both languages.
 *
 * The site has one URL per page and the language is switched in the browser, so:
 *  - the Romanian values are what the server puts in <head> (what Google and link previews read);
 *  - the English values are applied in the browser when the visitor picks EN
 *    (see components/localized-head.tsx).
 * Project and article pages take theirs from the CMS (SEO fields, RO + EN).
 */
export type PageMeta = { title: string; description: string };
export type LocalizedMeta = { ro: PageMeta; en: PageMeta };

export const pageMeta = {
  "/": {
    ro: {
      title: "Producție tehnică de evenimente | FIVE'S",
      description:
        "Peste 30 de ani de excelență în producția tehnică de evenimente. Sunet, lumini, video și scenotehnică în România, Bulgaria, Serbia și Moldova.",
    },
    en: {
      title: "Technical event production | FIVE'S",
      description:
        "Over 30 years of excellence in technical event production. Sound, lighting, video and stagecraft in Romania, Bulgaria, Serbia and Moldova.",
    },
  },
  "/despre": {
    ro: {
      title: "Despre noi | FIVE'S",
      description:
        "Descoperă povestea FIVE'S: peste 30 de ani de excelență în producția tehnică de evenimente. Sunet, lumini, video și scenotehnică pentru cele mai importante evenimente din România și Europa.",
    },
    en: {
      title: "About us | FIVE'S",
      description:
        "Discover the FIVE'S story: over 30 years of excellence in technical event production. Sound, lighting, video and stagecraft for the most important events in Romania and Europe.",
    },
  },
  "/proiecte": {
    ro: {
      title: "Proiecte | FIVE'S",
      description:
        "Descoperă portofoliul FIVE'S: proiecte de producție tehnică pentru festivaluri, evenimente corporate, concerte și lansări de produs în România și Europa.",
    },
    en: {
      title: "Projects | FIVE'S",
      description:
        "Explore the FIVE'S portfolio: technical production for festivals, corporate events, concerts and product launches in Romania and Europe.",
    },
  },
  "/noutati": {
    ro: {
      title: "Noutăți | FIVE'S",
      description:
        "Ultimele noutăți din lumea producției tehnice de evenimente. Proiecte recente, tendințe din industrie și povești din culisele FIVE'S.",
    },
    en: {
      title: "News | FIVE'S",
      description:
        "The latest news from the world of technical event production. Recent projects, industry trends and stories from behind the scenes at FIVE'S.",
    },
  },
  "/contact": {
    ro: {
      title: "Contact | FIVE'S",
      description:
        "Contactează echipa FIVE'S pentru producția tehnică a evenimentului tău. Sunet, lumini, video și scenotehnică la cele mai înalte standarde.",
    },
    en: {
      title: "Contact | FIVE'S",
      description:
        "Contact the FIVE'S team for the technical production of your event. Sound, lighting, video and stagecraft to the highest standards.",
    },
  },
  "/politica-cookies": {
    ro: {
      title: "Politica de cookies | FIVE'S",
      description:
        "Ce salvează site-ul FIVE'S pe dispozitivul tău, de ce și cum îți poți schimba oricând alegerea privind cookie-urile.",
    },
    en: {
      title: "Cookie Policy | FIVE'S",
      description:
        "What the FIVE'S website stores on your device, why, and how you can change your cookie choices at any time.",
    },
  },
  "/termeni": {
    ro: {
      title: "Termeni și condiții | FIVE'S",
      description: "Termenii de folosire a site-ului FIVE'S International.",
    },
    en: {
      title: "Terms & Conditions | FIVE'S",
      description: "Terms of use for the FIVE'S International website.",
    },
  },
  "/confidentialitate": {
    ro: {
      title: "Politica de confidențialitate | FIVE'S",
      description:
        "Cum prelucrează FIVE'S International datele personale primite prin acest site: ce date, de ce, cât timp și ce drepturi ai.",
    },
    en: {
      title: "Privacy Policy | FIVE'S",
      description:
        "How FIVE'S International processes personal data received through this website: what data, why, for how long and what rights you have.",
    },
  },
} satisfies Record<string, LocalizedMeta>;

export type StaticPath = keyof typeof pageMeta;

/** Server-side metadata (Romanian) for a fixed page. */
export function staticMetadata(path: StaticPath) {
  const { title, description } = pageMeta[path].ro;
  return { title: { absolute: title }, description };
}

/** "Titlu" → "Titlu | FIVE'S", unless the title already carries the brand (CMS meta titles do). */
export function withBrand(title: string): string {
  return /five['’]?s/i.test(title) ? title : `${title} | FIVE'S`;
}
