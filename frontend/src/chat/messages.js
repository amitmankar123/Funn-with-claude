/* Pure helpers for a list of chat messages. */

/** Adds saved messages, replacing the "sending" bubble they confirm. */
export function mergeMessages(list, incoming) {
  const byId = new Map(list.filter((m) => m.id).map((m) => [m.id, m]))
  const confirmed = new Set()
  for (const m of incoming) {
    byId.set(m.id, m)
    if (m.clientRef) confirmed.add(m.clientRef)
  }
  const saved = [...byId.values()].sort((a, b) => a.id - b.id)
  const pending = list.filter((m) => !m.id && !confirmed.has(m.clientRef))
  return [...saved, ...pending]
}

/** Applies a WebSocket event to one conversation. */
export function applyEvent(list, event) {
  if (event.type === 'MESSAGE') return mergeMessages(list, [event.message])
  if (event.type !== 'READ' && event.type !== 'DELIVERED') return list
  // A receipt covers everything written by the side that isn't the recipient.
  return list.map((m) => {
    if (!m.id || m.senderRole === event.recipientRole) return m
    return {
      ...m,
      deliveredAt: m.deliveredAt ?? event.at,
      readAt: event.type === 'READ' ? (m.readAt ?? event.at) : m.readAt,
    }
  })
}

export const pendingMessage = (content, senderRole) => ({
  clientRef: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  content,
  senderRole,
  createdAt: new Date().toISOString(),
})

export const failPending = (list) => list.map((m) => (m.id ? m : { ...m, failed: true }))

export const hasUnread = (list, fromRole) => list.some((m) => m.id && m.senderRole === fromRole && !m.readAt)
