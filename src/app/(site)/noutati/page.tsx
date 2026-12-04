import { getPublishedArticles } from "@/lib/payload";
import { NoutatiClient, type ArticleItem } from "./noutati-client";

export const revalidate = 300; // ISR: cached HTML, regenerated >=5min OR on-demand via Payload revalidatePath hooks

export default async function NoutatiPage() {
  let docs: Awaited<ReturnType<typeof getPublishedArticles>> = [];
  try {
    docs = await getPublishedArticles();
  } catch (e) {
    console.error("Failed to fetch articles:", e);
  }

  const articles: ArticleItem[] = docs.map((doc: any) => ({
    slug: doc.slug,
    title: doc.title,
    titleEn: doc.titleEn || null,
    excerpt: doc.excerpt,
    excerptEn: doc.excerptEn || null,
    category: doc.category,
    publishedDate: doc.publishedDate,
    readTime: doc.readTime,
    featuredImage:
      doc.featuredImage && typeof doc.featuredImage === "object" && doc.featuredImage.url
        ? {
            url: doc.featuredImage.url,
            alt: doc.featuredImage.alt || undefined,
            altEn: doc.featuredImage.altEn || undefined,
          }
        : null,
  }));

  return <NoutatiClient articles={articles} />;
}
