"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { categoryLabel } from "@/lib/categories";
import { altFor, type ResponsiveImage } from "@/lib/media";

export interface FeaturedProjectItem {
  slug: string;
  title: string;
  titleEn: string | null;
  category: string;
  /** One line under the card title (Projects fields `cardTagline` / `cardTaglineEn`, added with their DB columns). */
  tagline: string | null;
  taglineEn: string | null;
  /** 4:3 crops (400w/800w) — for the small tiles. */
  image: ResponsiveImage | null;
  /** Uncropped (≈1620w + original) — for the wide and the tall bento tiles. */
  wideImage: ResponsiveImage | null;
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as const },
  },
};

// Bento layout — only applied when exactly 4 featured projects are present.
const bentoCol = ["md:col-span-2", "md:col-span-1 md:row-span-2", "md:col-span-1", "md:col-span-1"];
const bentoAspect = ["aspect-[16/9]", "aspect-[3/4] md:aspect-auto md:h-full", "aspect-[4/3]", "aspect-[4/3]"];
// Rendered widths (max container 1280px): wide tile = 2 of 3 columns, the others = 1 column.
const bentoSizes = [
  "(min-width: 1280px) 784px, (min-width: 768px) 62vw, 92vw",
  "(min-width: 1280px) 384px, (min-width: 768px) 31vw, 92vw",
  "(min-width: 1280px) 384px, (min-width: 768px) 31vw, 92vw",
  "(min-width: 1280px) 384px, (min-width: 768px) 31vw, 92vw",
];
const gridSizes = "(min-width: 1280px) 384px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw";

export function FeaturedProjects({ projects = [] }: { projects?: FeaturedProjectItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const { lang, t } = useLanguage();

  // Nothing flagged for the homepage yet — hide the section entirely.
  if (!projects.length) return null;

  const items = projects.slice(0, 4);
  const isBento = items.length === 4;

  return (
    // No top padding: the section above (services) is white too and already ends with a full section gap.
    <section className="bg-white pb-24 md:pb-32 lg:pb-40">
      <div className="container-wide">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
          <div>
            <span className="text-label text-gold">{t.featuredProjects.label}</span>
            <h2 className="text-headline font-bold text-stone-900 mt-3">
              {t.featuredProjects.heading}
            </h2>
          </div>
          <Link
            href="/proiecte"
            className="group inline-flex items-center gap-2 text-sm font-medium text-stone-900 hover:text-gold transition-colors duration-200"
          >
            {t.featuredProjects.viewAll}
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className={isBento ? "grid grid-cols-1 md:grid-cols-3 gap-4" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"}
        >
          {items.map((p, i) => {
            // The wide (16:9) and tall bento tiles crop differently from 4:3, so they get the
            // uncropped image; the 4:3 tiles use the matching 4:3 card crops.
            const useWide = isBento && i < 2;
            return (
              <motion.div key={p.slug} variants={itemVariants} className={isBento ? bentoCol[i] : ""}>
                <ProjectCard
                  project={p}
                  image={(useWide ? p.wideImage : p.image) || p.image || p.wideImage}
                  sizes={isBento ? bentoSizes[i] : gridSizes}
                  title={(lang === "en" && p.titleEn) || p.title}
                  tagline={(lang === "en" && p.taglineEn) || p.tagline}
                  lang={lang}
                  categoryLabel={categoryLabel(lang, p.category)}
                  aspectClass={isBento ? bentoAspect[i] : "aspect-[4/3]"}
                />
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  image,
  sizes,
  title,
  tagline,
  lang,
  categoryLabel,
  aspectClass,
}: {
  project: FeaturedProjectItem;
  image: ResponsiveImage | null;
  sizes: string;
  title: string;
  tagline: string | null;
  lang: string;
  categoryLabel: string;
  aspectClass: string;
}) {
  return (
    <Link
      href={`/proiecte/${project.slug}`}
      className={`group relative block overflow-hidden rounded-lg bg-stone-200 ${aspectClass}`}
    >
      {image ? (
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes={image.srcSet ? sizes : undefined}
          alt={altFor(image, lang, title)}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 bg-stone-300" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end p-6">
        <span className="text-label text-gold mb-2">{categoryLabel}</span>
        <h3 className="text-title text-white font-bold">{title}</h3>
        {tagline && <p className="mt-1.5 text-sm text-white/80">{tagline}</p>}
      </div>
    </Link>
  );
}
