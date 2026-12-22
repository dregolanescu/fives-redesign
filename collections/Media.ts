import type { CollectionConfig } from 'payload'
import { adminOnly } from './access'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    // Media files must be publicly readable so images load for all site visitors
    // (not just logged-in visitors). Uploading and editing need a login; deleting is for administrators.
    read: () => true,
    delete: adminOnly,
  },
  upload: {
    mimeTypes: ['image/jpeg','image/png','image/webp','image/avif','video/mp4'],
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre' },
      { name: 'card', width: 800, height: 600, position: 'centre' },
      { name: 'hero', width: 1920, height: 1080, fit: 'inside' },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
    adminThumbnail: 'thumbnail',
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Text alternativ',
      admin: {
        description: 'Descrie imaginea în câteva cuvinte: apare când imaginea nu se încarcă și ajută la accesibilitate (SEO). Ex: „Sala FIVE\'S pregătită pentru eveniment"',
      },
    },
    {
      // DB column media.alt_en, added by hand in Turso on 04.12.2026 (push:true does not create columns there).
      name: 'altEn',
      type: 'text',
      label: 'Alt text (EN)',
      admin: {
        description: 'Același text alternativ, în engleză. Se folosește când vizitatorul alege limba EN; dacă e gol, rămâne cel în română.',
      },
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Legendă',
      admin: {
        description: 'Text opțional afișat sub imagine pe site. Util pentru credite foto sau context suplimentar.',
      },
    },
  ],
}
