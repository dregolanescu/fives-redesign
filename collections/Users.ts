import { createHash } from 'crypto'
import { APIError } from 'payload'
import type { Access, CollectionConfig, FieldAccess, PayloadRequest } from 'payload'

// Roles: an administrator manages every account; an editor manages content and only their own account.
const isAdmin = (user: unknown): boolean => (user as { role?: string } | null)?.role === 'admin'
const adminOnly: Access = ({ req: { user } }) => isAdmin(user)
const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isAdmin(user)) return true
  return { id: { equals: user.id } }
}
const adminOnlyField: FieldAccess = ({ req: { user } }) => isAdmin(user)

// Never let the last administrator disappear (deleted or demoted), or nobody could manage accounts.
async function assertAnotherAdmin(req: PayloadRequest, excludeId: number | string) {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: { and: [{ role: { equals: 'admin' } }, { id: { not_equals: excludeId } }] },
    req,
    overrideAccess: true,
  })
  if (totalDocs === 0) {
    throw new APIError('Trebuie să rămână cel puțin un administrator.', 400, undefined, true)
  }
}

// Password-reset requests are open to anyone, so they are limited: per sender and per address.
// Counters live in Payload's key-value store, keyed by a salted hash (never the IP or the email itself).
const RESET_WINDOW_MS = 60 * 60 * 1000
const RESET_MAX_PER_SENDER = 5
const RESET_MAX_PER_ADDRESS = 3

async function underResetLimit(req: PayloadRequest, kind: string, value: string, max: number): Promise<boolean> {
  const key = `reset-limit:${kind}:${createHash('sha256').update(`${value}|${process.env.PAYLOAD_SECRET || ''}`).digest('hex').slice(0, 32)}`
  const now = Date.now()
  const current = await req.payload.kv.get<{ count: number; resetAt: number }>(key)
  const next = !current || current.resetAt <= now ? { count: 1, resetAt: now + RESET_WINDOW_MS } : { count: current.count + 1, resetAt: current.resetAt }
  await req.payload.kv.set(key, next)
  return next.count <= max
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)

const resetEmailHTML = ({ token, user }: { token?: string; user?: { name?: string | null; email?: string | null } }) => {
  const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'https://fives-preview.advanguard.ro'
  const resetURL = `${serverURL}/admin/reset/${token}`
  const userName = escapeHtml(String(user?.name || user?.email || 'utilizator'))

  return `
<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Resetare parolă | FIVE'S Admin</title>
</head>
<body style="margin:0;padding:0;background-color:#242422;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#242422;padding:40px 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="520" cellpadding="0" cellspacing="0" style="max-width:520px;width:100%;">

          <!-- Logo -->
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <img src="${serverURL}/email/fives-logo-white.png" alt="FIVE'S" width="160" height="46" style="display:block;border:0;" />
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background-color:#2E2E2B;border-radius:8px;border-top:3px solid #d4a843;padding:40px 36px;">

              <!-- Heading -->
              <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;color:#F2F0EA;letter-spacing:-0.01em;">
                Resetare parolă
              </h1>
              <p style="margin:0 0 24px;font-size:14px;color:#85827A;line-height:1.5;">
                Admin Panel
              </p>

              <!-- Body -->
              <p style="margin:0 0 16px;font-size:15px;color:#B8B5AD;line-height:1.6;">
                Salut, <strong style="color:#F2F0EA;">${userName}</strong>.
              </p>
              <p style="margin:0 0 28px;font-size:15px;color:#B8B5AD;line-height:1.6;">
                Am primit o cerere de resetare a parolei pentru contul tău. Apasă butonul de mai jos pentru a-ți seta o parolă nouă:
              </p>

              <!-- CTA Button -->
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
                <tr>
                  <td align="center" style="background-color:#d4a843;border-radius:6px;">
                    <a href="${resetURL}" target="_blank" style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:600;color:#1c1917;text-decoration:none;letter-spacing:0.01em;">
                      Resetează parola
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Fallback link -->
              <p style="margin:0 0 24px;font-size:13px;color:#85827A;line-height:1.5;">
                Dacă butonul nu funcționează, copiază și lipește acest link în browser:
              </p>
              <p style="margin:0 0 24px;font-size:12px;color:#d4a843;line-height:1.4;word-break:break-all;">
                ${resetURL}
              </p>

              <!-- Divider -->
              <hr style="border:none;border-top:1px solid #474741;margin:24px 0;" />

              <!-- Disclaimer -->
              <p style="margin:0;font-size:13px;color:#85827A;line-height:1.5;">
                Dacă nu ai solicitat resetarea parolei, poți ignora acest email. Parola ta va rămâne neschimbată.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top:28px;">
              <p style="margin:0;font-size:12px;color:#85827A;letter-spacing:0.05em;">
                FIVE'S &middot; PRODUCȚIE TEHNICĂ DE EVENIMENTE
              </p>
              <p style="margin:4px 0 0;font-size:11px;color:#57564f;">
                Acest email a fost trimis automat. Nu răspunde la acest mesaj.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'name',
    // Editors reach their own account from the avatar menu; the accounts list is for administrators.
    hidden: ({ user }) => !isAdmin(user),
  },
  access: {
    create: adminOnly,
    read: adminOrSelf,
    update: adminOrSelf,
    delete: adminOnly,
    unlock: adminOnly,
  },
  auth: {
    // Five wrong passwords lock the account for 15 minutes; an administrator can unlock it sooner.
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    forgotPassword: {
      generateEmailHTML: (args) => resetEmailHTML({ token: args?.token, user: args?.user }),
      generateEmailSubject: () => "Resetare parolă | FIVE'S Admin",
    },
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nume' },
    {
      name: 'role',
      type: 'select',
      label: 'Rol',
      defaultValue: 'editor',
      // Only an administrator can give or change a role, so an editor cannot promote themselves.
      access: { create: adminOnlyField, update: adminOnlyField },
      options: [
        { label: 'Administrator', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
    },
  ],
  hooks: {
    beforeOperation: [
      async ({ args, operation, req }) => {
        if (operation !== 'forgotPassword') return args
        let allowed = true
        try {
          const sender = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
          const address = String((args as { data?: { email?: unknown } })?.data?.email ?? '').trim().toLowerCase()
          const bySender = await underResetLimit(req, 'sender', sender, RESET_MAX_PER_SENDER)
          const byAddress = address ? await underResetLimit(req, 'address', address, RESET_MAX_PER_ADDRESS) : true
          allowed = bySender && byAddress
        } catch (err) {
          // A problem with the counter must not lock editors out of resetting their password.
          req.payload.logger.error({ err }, "[FIVE'S] reset limit check failed")
        }
        if (!allowed) {
          throw new APIError('Prea multe cereri de resetare a parolei. Încearcă din nou peste o oră.', 429, undefined, true)
        }
        return args
      },
    ],
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (operation === 'create') {
          // The very first account of a fresh installation must be able to manage the others.
          const { totalDocs } = await req.payload.count({ collection: 'users', req, overrideAccess: true })
          if (totalDocs === 0) data.role = 'admin'
        }
        if (operation === 'update' && originalDoc?.role === 'admin' && data?.role && data.role !== 'admin') {
          await assertAnotherAdmin(req, originalDoc.id)
        }
        return data
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const doc = await req.payload.findByID({ collection: 'users', id, req, overrideAccess: true, depth: 0 })
        if (doc?.role === 'admin') await assertAnotherAdmin(req, id)
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation === 'create') {
          req.payload.logger.info(
            `[FIVE'S] Utilizator nou creat: ${doc.name} (${doc.email}), rol: ${doc.role}`
          )
        }
      },
    ],
  },
}
