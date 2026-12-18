import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import ChatThread from './ChatThread'
import useChatSocket from './useChatSocket'
import usePageVisible from './usePageVisible'
import { applyEvent, failPending, hasUnread, mergeMessages, pendingMessage } from './messages'
import { memberApi } from '../api/endpoints'
import { GYM_PHONE_LABEL, GYM_PHONE_LINK } from '../utils/gym'

/** Floating chat for members with an active membership. */
export default function MemberChat() {
  const { pathname } = useLocation()
  const [canChat, setCanChat] = useState(false)
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [error, setError] = useState('')
  const visible = usePageVisible()

  // Checked on each page change until it's unlocked, so chat appears right after buying a plan.
  useEffect(() => {
    if (!canChat) memberApi.chatState().then((s) => setCanChat(s.canChat)).catch(() => {})
  }, [pathname, canChat])

  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener('chat:open', show)
    return () => window.removeEventListener('chat:open', show)
  }, [])

  const load = useCallback(() => {
    memberApi.chatMessages().then((h) => setMessages((l) => mergeMessages(l, h))).catch(() => {})
  }, [])

  const { connected, publish } = useChatSocket({
    kind: 'member',
    enabled: canChat,
    onConnect: load,
    onEvent: (e) => setMessages((l) => applyEvent(l, e)),
    onError: (msg) => {
      setError(msg)
      setMessages(failPending)
    },
  })

  const unread = messages.filter((m) => m.id && m.senderRole === 'ADMIN' && !m.readAt).length
  const shouldRead = open && visible && connected && hasUnread(messages, 'ADMIN')
  useEffect(() => {
    if (shouldRead) publish('/app/chat.read', {})
  }, [shouldRead, publish])

  const send = (content) => {
    setError('')
    const m = pendingMessage(content, 'CUSTOMER')
    if (!publish('/app/chat.send', { content, clientRef: m.clientRef })) return false
    setMessages((l) => [...l, m])
    return true
  }

  if (!canChat) return null

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 md:bottom-6 md:right-6">
      {open && (
        <section
          aria-label="Chat with the gym team"
          className="flex h-[min(34rem,calc(100svh-8rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-chuna/15 bg-laterite-2 shadow-2xl"
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        >
          <header className="flex items-center justify-between gap-3 border-b border-chuna/10 px-5 py-3">
            <div>
              <h2 className="text-xl">Gym team</h2>
              <p className="text-sm text-chuna-dim">We reply during opening hours</p>
            </div>
            <a href={GYM_PHONE_LINK} className="btn-ghost px-4 py-1.5 text-sm" aria-label={`Call the gym on ${GYM_PHONE_LABEL}`}>Call</a>
          </header>
          <ChatThread
            messages={messages}
            mySide="CUSTOMER"
            connected={connected}
            error={error}
            empty="Ask about training, your diet or your membership. The gym team will reply here."
            onSend={send}
          />
        </section>
      )}
      <button type="button" className="btn-primary relative shadow-xl" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? 'Close chat' : 'Chat with us'}
        {!open && unread > 0 && (
          <span className="absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-kumkum px-1.5 text-sm text-chuna">
            {unread}<span className="sr-only"> unread</span>
          </span>
        )}
      </button>
    </div>
  )
}
