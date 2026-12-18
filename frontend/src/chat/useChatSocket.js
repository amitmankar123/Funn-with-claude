import { useCallback, useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import { readSession } from '../api/sessions'

/**
 * Keeps one STOMP connection open while `enabled`, and reconnects by itself.
 * kind: 'member' or 'admin', which decides the login used and the channel heard.
 */
export default function useChatSocket({ kind, enabled, onEvent, onError, onConnect }) {
  const [connected, setConnected] = useState(false)
  const client = useRef(null)
  const handlers = useRef({})
  useEffect(() => {
    handlers.current = { onEvent, onError, onConnect }
  })

  useEffect(() => {
    if (!enabled) return undefined
    const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const c = new Client({
      brokerURL: `${scheme}://${window.location.host}/ws`,
      reconnectDelay: 3000,
      beforeConnect: () => {
        c.connectHeaders = { Authorization: `Bearer ${readSession(kind)?.token ?? ''}` }
      },
      onConnect: () => {
        c.subscribe('/user/queue/chat-errors', (f) => handlers.current.onError?.(JSON.parse(f.body).message))
        c.subscribe(kind === 'admin' ? '/topic/admin/chat' : '/user/queue/chat', (f) =>
          handlers.current.onEvent?.(JSON.parse(f.body)),
        )
        setConnected(true)
        handlers.current.onConnect?.()
      },
      onWebSocketClose: () => setConnected(false),
    })
    client.current = c
    c.activate()
    return () => {
      setConnected(false)
      c.deactivate()
    }
  }, [kind, enabled])

  const publish = useCallback((destination, body) => {
    if (!client.current?.connected) return false
    client.current.publish({
      destination,
      body: JSON.stringify(body),
      headers: { 'content-type': 'application/json' },
    })
    return true
  }, [])

  return { connected, publish }
}
