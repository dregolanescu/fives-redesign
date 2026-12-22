import type { Access } from 'payload'

/**
 * Shared access rules for the content collections.
 * An administrator manages everything; an editor writes and publishes content but cannot delete it
 * (to take something off the site, an editor sets it back to Draft).
 */
export const isAdmin = (user: unknown): boolean => (user as { role?: string } | null)?.role === 'admin'
export const adminOnly: Access = ({ req: { user } }) => isAdmin(user)
