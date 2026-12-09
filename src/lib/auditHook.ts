import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

export const createAuditAfterChange = (collectionLabel: string): CollectionAfterChangeHook => {
  return async ({ doc, operation, req }) => {
    if (!req.user) return doc
    await req.payload.create({
      collection: 'audit-logs',
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: operation === 'create' ? 'CREATE' : 'UPDATE',
        module: collectionLabel,
        targetTitle: doc.title || doc.name || doc.label || String(doc.id),
        ipAddress: req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'internal',
      },
    })
    return doc
  }
}

export const createAuditAfterDelete = (collectionLabel: string): CollectionAfterDeleteHook => {
  return async ({ doc, req }) => {
    if (!req.user) return doc
    await req.payload.create({
      collection: 'audit-logs',
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'DELETE',
        module: collectionLabel,
        targetTitle: doc.title || doc.name || String(doc.id),
        ipAddress: req.headers.get('cf-connecting-ip') || 'internal',
      },
    })
    return doc
  }
}
