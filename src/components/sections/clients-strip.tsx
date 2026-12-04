"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useLanguage } from "@/lib/i18n";

/**
 * "Au lucrat cu noi" band on the homepage, between the recent projects and "De ce FIVE'S":
 * a single row of client logos that drifts left in a loop (pauses on hover), grey until hovered.
 * Styles: .clients-marquee* in globals.css.
 *
 * Order as approved by FIVE'S (04.12.2026). Logos are files in /public/clients:
 *  - .svg: vector logos from Wikimedia Commons (public-domain wordmarks);
 *  - .png: from the old fives.ro clients page (UNITER: the current one from uniter.ro), trimmed,
 *    on plain white with no tile or frame. To be replaced with vector files when FIVE'S sends them.
 * A client with `logo: null` is not shown yet: add its file (SVG, or PNG on a white or
 * transparent background), then fill in `logo`, `w`, `h` (the file's own width and height)
 * and `show` (the height it is displayed at, in px: about 30 for long wordmarks, more for
 * emblems with small lettering, so every name stays readable).
 */
type Client = {
  name: string;
  nameEn?: string;
  logo: string | null;
  /** Variant shown when the site is in English (logos that contain a translated name). */
  logoEn?: string;
  w?: number;
  h?: number;
  show?: number;
};

const clients: Client[] = [
  { name: "Red Bull", logo: "/clients/red-bull.svg", w: 607, h: 147, show: 30 },
  { name: "Samsung România", nameEn: "Samsung Romania", logo: "/clients/samsung.svg", w: 7051, h: 1080, show: 24 },
  { name: "Dacia Renault", logo: "/clients/dacia.svg", w: 1875, h: 1024, show: 52 },
  { name: "Visa", logo: "/clients/visa.svg", w: 1000, h: 325, show: 30 },
  { name: "Danone", logo: "/clients/danone.png", w: 421, h: 188, show: 46 },
  { name: "BAT", logo: "/clients/bat.svg", w: 378, h: 129, show: 36 },
  { name: "Faurecia", logo: "/clients/faurecia.png", w: 400, h: 76, show: 28 },
  { name: "Opera Națională București", nameEn: "Bucharest National Opera", logo: "/clients/opera-nationala-bucuresti.png", w: 159, h: 283, show: 92 },
  { name: "UNITER", logo: "/clients/uniter.png", w: 295, h: 76, show: 46 },
  { name: "Ringier România", nameEn: "Ringier Romania", logo: "/clients/ringier.svg", w: 638, h: 130, show: 30 },
  { name: "Godmother", logo: null },
  { name: "PGL Esports", logo: "/clients/pgl.png", w: 200, h: 87, show: 38 },
  { name: "Alexandrion Grup", nameEn: "Alexandrion Group", logo: "/clients/alexandrion.png", w: 272, h: 170, show: 62 },
  { name: "Bergenbier", logo: "/clients/bergenbier.png", w: 247, h: 121, show: 48 },
  { name: "Comisia Europeană", nameEn: "European Commission", logo: "/clients/comisia-europeana-ro.svg", logoEn: "/clients/comisia-europeana-en.svg", w: 353, h: 245, show: 96 },
  { name: "Președinția României a Consiliului UE", nameEn: "Romanian Presidency of the EU Council", logo: null },
  { name: "Make-A-Wish România", nameEn: "Make-A-Wish Romania", logo: "/clients/make-a-wish.png", w: 285, h: 82, show: 36 },
  { name: "Hope and Homes for Children", logo: "/clients/hope-and-homes-for-children.png", w: 271, h: 79, show: 40 },
];

const withLogo = clients.filter((c) => c.logo);

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.25, 0.4, 0.25, 1] as [number, number, number, number],
      delay: i * 0.15,
    },
  }),
};

function LogoRow({ lang, copy = false }: { lang: string; copy?: boolean }) {
  return (
    <ul
      className={`flex items-center shrink-0${copy ? " clients-marquee-copy" : ""}`}
      aria-hidden={copy || undefined}
    >
      {withLogo.map((client) => {
        const name = (lang === "en" && client.nameEn) || client.name;
        const show = client.show || 40;
        return (
          <li key={client.name} className="shrink-0 px-7 md:px-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={(lang === "en" && client.logoEn) || (client.logo as string)}
              alt={copy ? "" : name}
              title={copy ? undefined : name}
              width={client.w}
              height={client.h}
              loading="lazy"
              decoding="async"
              style={{ height: show, width: "auto" }}
              className="block max-w-none mix-blend-multiply grayscale contrast-125 opacity-70 hover:grayscale-0 hover:contrast-100 hover:opacity-100 transition duration-300"
            />
          </li>
        );
      })}
    </ul>
  );
}

export function ClientsStrip() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const { t, lang } = useLanguage();

  return (
    <section ref={sectionRef} className="bg-white section-padding-sm border-t border-stone-100">
      <div className="container-wide">
        <motion.p
          custom={0}
          variants={fadeUp}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="text-label text-gold mb-4"
        >
          {t.clients.label}
        </motion.p>

        <motion.h2
          custom={1}
          variants={fadeUp}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="text-headline font-bold text-stone-900 mb-12 lg:mb-14"
        >
          {t.clients.heading}
        </motion.h2>
      </div>

      <motion.div
        custom={2}
        variants={fadeUp}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="clients-marquee"
      >
        {/* Four copies, slid by half the track: enough logos to fill even an ultrawide screen with no gap. */}
        <div className="clients-marquee-track">
          <LogoRow lang={lang} />
          <LogoRow lang={lang} copy />
          <LogoRow lang={lang} copy />
          <LogoRow lang={lang} copy />
        </div>
      </motion.div>
    </section>
  );
}
