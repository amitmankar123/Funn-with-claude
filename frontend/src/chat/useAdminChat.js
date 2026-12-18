import { useCallback, useEffect, useRef, useState } from 'react'
import useChatSocket from './useChatSocket'
import usePageVisible from './usePageVisible'
import { applyEvent, failPending, hasUnread, mergeMessages, pendingMessage } from './messages'
import { adminApi } from '../api/endpoints'
import { errorMessage } from '../api/client'

/** All chat state for the admin panel. Lives above the tabs so the unread count is always current. */
export default function useAdminChat(chatVisible) {
  const [conversations, setConversations] = useState(null)
  const [selected, setSelected] = useState(null) // the member being chatted with
  const [messages, setMessages] = useState([])
  const [error, setError] = useState('')
  const pageVisible = usePageVisible()
  const refreshTimer = useRef(0)
  const selectedId = selected?.memberId
  const currentId = useRef(null)

  const refresh = useCallback(() => {
    clearTimeout(refreshTimer.current)
    refreshTimer.current = setTimeout(() => {
      adminApi.conversations().then(setConversations).catch((e) => setError(errorMessage(e)))
    }, 120)
  }, [])
  useEffect(() => () => clearTimeout(refreshTimer.current), [])

  const loadThread = useCallback((id) => {
    if (!id) return
    adminApi
      .chatMessages(id)
      .then((h) => currentId.current === id && setMessages((l) => mergeMessages(l, h)))
      .catch((e) => setError(errorMessage(e)))
  }, [])

  const { connected, publish } = useChatSocket({
    kind: 'admin',
    enabled: true,
    onConnect: () => {
      refresh()
      loadThread(currentId.current)
    },
    onEvent: (e) => {
      if (e.memberId === currentId.current) setMessages((l) => applyEvent(l, e))
      refresh()
    },
    onError: (msg) => {
      setError(msg)
      setMessages(failPending)
    },
  })

  const select = useCallback((member) => {
    currentId.current = member?.memberId ?? null
    setSelected(member)
    setMessages([])
    setError('')
    loadThread(currentId.current)
  }, [loadThread])

  const shouldRead = chatVisible && pageVisible && connected && !!selectedId && hasUnread(messages, 'CUSTOMER')
  useEffect(() => {
    if (shouldRead) publish('/app/chat.read', { memberId: selectedId })
  }, [shouldRead, selectedId, publish])

  const send = (content) => {
    setError('')
    const m = pendingMessage(content, 'ADMIN')
    if (!publish('/app/chat.send', { memberId: selectedId, content, clientRef: m.clientRef })) return false
    setMessages((l) => [...l, m])
    return true
  }

  // Prefer the live row (fresh status and presence) over the copy taken when it was clicked.
  const current = conversations?.find((c) => c.memberId === selectedId) ?? selected
  const unread = (conversations ?? []).reduce((n, c) => n + c.unread, 0)

  return { conversations, current, messages, error, connected, unread, select, send }
}
