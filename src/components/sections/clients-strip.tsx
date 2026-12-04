"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useLanguage } from "@/lib/i18n";

/**
 * "Au lucrat cu noi" band on the homepage, between the recent projects and "De ce FIVE'S".
 * Order as approved by FIVE'S (04.12.2026).
 *
 * Each client shows its logo when `logo` is set (a file in /public/clients, ideally a
 * single-colour SVG or a transparent PNG); until then the name is set as a wordmark.
 * To add a logo: drop the file in /public/clients and fill in `logo` below.
 */
type Client = { name: string; nameEn?: string; logo?: string };

const clients: Client[] = [
  { name: "Red Bull" },
  { name: "Samsung România", nameEn: "Samsung Romania" },
  { name: "Dacia Renault" },
  { name: "Visa" },
  { name: "Danone" },
  { name: "BAT" },
  { name: "Faurecia" },
  { name: "Opera Națională București", nameEn: "Bucharest National Opera" },
  { name: "UNITER" },
  { name: "Ringier România", nameEn: "Ringier Romania" },
  { name: "Godmother" },
  { name: "PGL Esports" },
  { name: "Alexandrion Grup", nameEn: "Alexandrion Group" },
  { name: "Bergenbier" },
  { name: "Comisia Europeană", nameEn: "European Commission" },
  { name: "Președinția României a Consiliului UE", nameEn: "Romanian Presidency of the EU Council" },
  { name: "Make-A-Wish România", nameEn: "Make-A-Wish Romania" },
  { name: "Hope and Homes for Children" },
];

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
          className="text-headline font-bold text-stone-900 mb-10 lg:mb-12"
        >
          {t.clients.heading}
        </motion.h2>

        <motion.ul
          custom={2}
          variants={fadeUp}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-l border-t border-stone-200"
        >
          {clients.map((client) => {
            const name = (lang === "en" && client.nameEn) || client.name;
            return (
              <li
                key={client.name}
                className="flex items-center justify-center min-h-24 px-4 py-5 border-r border-b border-stone-200"
              >
                {client.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={client.logo}
                    alt={name}
                    loading="lazy"
                    decoding="async"
                    className="max-h-10 w-auto max-w-[80%] object-contain grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition duration-300"
                  />
                ) : (
                  <span className="text-center text-sm font-bold uppercase tracking-wide leading-snug text-stone-500">
                    {name}
                  </span>
                )}
              </li>
            );
          })}
        </motion.ul>
      </div>
    </section>
  );
}
