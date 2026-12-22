import type { Access, CollectionConfig } from 'payload'

const isAdmin = (user: unknown): boolean => (user as { role?: string } | null)?.role === 'admin'
const loggedIn: Access = ({ req: { user } }) => Boolean(user)
const adminOnly: Access = ({ req: { user } }) => isAdmin(user)

/**
 * Copies of the messages sent through the contact form on the site.
 * Only the site itself writes here (server action in src/app/(site)/contact/actions.ts, local API),
 * so nothing can be created or changed over the public REST API. Editors read, administrators delete.
 */
export const ContactMessages: CollectionConfig = {
  slug: 'contact-messages',
  labels: { singular: 'Mesaj', plural: 'Mesaje din formular' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'projectType', 'emailStatus', 'createdAt'],
    description:
      'Mesajele trimise prin formularul de contact de pe site. Fiecare ajunge și pe email; aici rămâne o copie.',
  },
  defaultSort: '-createdAt',
  access: {
    create: () => false,
    read: loggedIn,
    update: () => false,
    delete: adminOnly,
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nume', required: true },
    { name: 'email', type: 'email', label: 'Email', required: true },
    { name: 'phone', type: 'text', label: 'Telefon' },
    { name: 'company', type: 'text', label: 'Companie' },
    { name: 'projectType', type: 'text', label: 'Tip proiect' },
    { name: 'message', type: 'textarea', label: 'Mesaj' },
    {
      name: 'lang',
      type: 'text',
      label: 'Limba site-ului',
      admin: { position: 'sidebar' },
    },
    {
      name: 'emailStatus',
      type: 'select',
      label: 'Email către firmă',
      defaultValue: 'pending',
      options: [
        { label: 'În curs', value: 'pending' },
        { label: 'Trimis', value: 'sent' },
        { label: 'Netrimis (verifică mesajul aici)', value: 'failed' },
      ],
      admin: { position: 'sidebar' },
    },
    // Salted hash of the sender's IP address, used only to limit repeated submissions. Never the IP itself.
    { name: 'ipHash', type: 'text', index: true, admin: { hidden: true } },
  ],
}
