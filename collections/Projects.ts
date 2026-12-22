import type { CollectionConfig } from 'payload'
import { revalidatePath } from 'next/cache'
import { adminOnly } from './access'

function slugify(t: string) {
  // "Gala - Alba Iulia" → "gala-alba-iulia" (not "gala---alba-iulia"); diacritics dropped.
  return t.toLowerCase().normalize('NFD').replace(/[^\w\s-]/g, '').trim()
    .replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '')
}

export const Projects: CollectionConfig = {
  slug: 'projects',
  access: { delete: adminOnly },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'year', 'status'],
  },
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (!data.slug && data.title) data.slug = slugify(data.title)
        return data
      },
    ],
    afterChange: [
      ({ doc }) => {
        try {
          revalidatePath('/')
          revalidatePath('/proiecte')
          if (doc?.slug) revalidatePath(`/proiecte/${doc.slug}`)
        } catch { /* outside request context (e.g. scripts) */ }
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        try {
          revalidatePath('/')
          revalidatePath('/proiecte')
          if (doc?.slug) revalidatePath(`/proiecte/${doc.slug}`)
        } catch {}
        return doc
      },
    ],
  },
  fields: [
    /* ── Shared fields ── */
    { name: 'slug', type: 'text', label: 'Slug', index: true, unique: true, admin: { position: 'sidebar' } },
    {
      name: 'status', type: 'select', label: 'Status', defaultValue: 'draft',
      options: [{ label: 'Draft (doar in admin)', value: 'draft' }, { label: 'Publicat (vizibil pe site)', value: 'published' }],
      admin: {
        position: 'sidebar',
        description: 'IMPORTANT: Proiectul apare pe site DOAR cand Status = "Publicat". "Draft" inseamna ca e vizibil doar aici, in admin. Dupa ce alegi Publicat, apasa Save.',
      },
    },
    {
      name: 'category', type: 'select', label: 'Categorie',
      options: [
        { label: 'Corporate', value: 'Corporate' },
        { label: 'Festival', value: 'Festival' },
        { label: 'Live', value: 'Live' },
        { label: 'Sportiv', value: 'Sportiv' },
        { label: 'Artistic', value: 'Artistic' },
        { label: 'Conferinta', value: 'Conferinta' },
      ],
    },
    { name: 'year', type: 'text', label: 'An', admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', label: 'Ordine', defaultValue: 1, admin: { position: 'sidebar' } },
    { name: 'featuredHome', type: 'checkbox', label: 'Afiseaza pe prima pagina', defaultValue: false,
      admin: { position: 'sidebar', description: 'Bifeaza ca proiectul sa apara in sectiunea de proiecte de pe prima pagina (homepage). Se afiseaza maxim 4, in ordinea data de campul Ordine.' } },
    { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Imagine principala' },

    /* ── Content — tabs per language ── */
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Romana',
          description: 'Continutul proiectului in limba romana',
          fields: [
            { name: 'title', type: 'text', label: 'Titlu' },
            { name: 'description', type: 'textarea', label: 'Descriere scurta',
              admin: { description: 'Apare pe cardul din lista de proiecte.' } },
            // DB columns projects.card_tagline / card_tagline_en, added by hand in Turso on 04.12.2026.
            { name: 'cardTagline', type: 'text', label: 'Linie pe cardul de pe prima pagina',
              admin: { description: 'O linie scurta sub titlu, pe cardul din „Proiecte recente" (prima pagina). Ex: 200K+ participanti in doua zile. Optional.' } },
            { name: 'location', type: 'text', label: 'Locatie' },
            { name: 'context', type: 'textarea', label: 'Context',
              admin: { description: 'Contextul proiectului: ce a fost evenimentul.' } },
            { name: 'challenge', type: 'textarea', label: 'Provocare',
              admin: { description: 'Ce a fost dificil sau special la acest proiect.' } },
            { name: 'solution', type: 'textarea', label: 'Solutie',
              admin: { description: 'Cum a rezolvat FIVE\'S provocarea.' } },
          ],
        },
        {
          label: 'English',
          description: 'Project content in English',
          fields: [
            { name: 'titleEn', type: 'text', label: 'Title',
              admin: { description: 'Leave empty to keep only the Romanian version.' } },
            { name: 'descriptionEn', type: 'textarea', label: 'Short description',
              admin: { description: 'Shown on the project card in the listing page.' } },
            { name: 'cardTaglineEn', type: 'text', label: 'Homepage card line',
              admin: { description: 'One short line under the title on the homepage "Recent Projects" card. Optional.' } },
            { name: 'locationEn', type: 'text', label: 'Location' },
            { name: 'contextEn', type: 'textarea', label: 'Context',
              admin: { description: 'Project context: what the event was about.' } },
            { name: 'challengeEn', type: 'textarea', label: 'Challenge',
              admin: { description: 'What was difficult or special about this project.' } },
            { name: 'solutionEn', type: 'textarea', label: 'Solution',
              admin: { description: 'How FIVE\'S solved the challenge.' } },
          ],
        },
      ],
    },

    /* ── Services ── */
    {
      name: 'services', type: 'select', label: 'Servicii',
      hasMany: true,
      admin: { description: 'Selecteaza serviciile furnizate pentru acest proiect.' },
      options: [
        { label: 'Sunet', value: 'sunet' },
        { label: 'Lumini', value: 'lumini' },
        { label: 'Video', value: 'video' },
        { label: 'Scenotehnica', value: 'scenotehnica' },
        { label: 'Efecte speciale', value: 'efecte-speciale' },
        { label: 'Pirotehnice', value: 'pirotehnice' },
        { label: 'Scena', value: 'scena' },
        { label: 'Productie eveniment', value: 'productie' },
        { label: 'Management tehnic', value: 'management-tehnic' },
      ],
    },

    /* ── Metrics ── */
    {
      name: 'metrics', type: 'array', label: 'Metrici',
      admin: { description: 'Cifrele cheie ale proiectului (ex: 50.000 participanti, 3 scene)' },
      fields: [
        { name: 'id', type: 'text', admin: { hidden: true } },
        { name: 'value', type: 'text', label: 'Valoare' },
        { name: 'label', type: 'text', label: 'Eticheta' },
        { name: 'labelEn', type: 'text', label: 'Label (EN)' },
      ],
    },

    /* ── Bulk photo upload — additive helper rendered above the gallery ── */
    {
      name: 'galleryBulkUpload',
      type: 'ui',
      admin: { components: { Field: '@/components/admin/GalleryBulkUpload' } },
    },

    /* ── Photo gallery ── */
    {
      name: 'gallery', type: 'array', label: 'Galerie foto',
      admin: { description: 'Fotografii din proiect. Se afiseaza intr-un slider cu lightbox.' },
      fields: [
        { name: 'id', type: 'text', admin: { hidden: true } },
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Fotografie' },
        { name: 'caption', type: 'text', label: 'Descriere (optional)' },
      ],
    },

    /* ── SEO ── */
    {
      type: 'collapsible',
      label: 'SEO',
      admin: { initCollapsed: true },
      fields: [
        { name: 'metaTitle', type: 'text', label: 'SEO: Titlu pagina (RO)' },
        { name: 'metaDescription', type: 'textarea', label: 'SEO: Meta descriere (RO)' },
        { name: 'metaTitleEn', type: 'text', label: 'SEO: Page title (EN)' },
        { name: 'metaDescriptionEn', type: 'textarea', label: 'SEO: Meta description (EN)' },
      ],
    },
  ],
}
