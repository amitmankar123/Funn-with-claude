import { useEffect, useRef, useState } from 'react'

const time = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })
const day = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

function dayLabel(iso) {
  const d = new Date(iso)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return day.format(d)
}

/** One grey tick: sent. Two grey: delivered. Two blue: seen. */
function Ticks({ message }) {
  if (message.failed) return <span className="font-semibold text-bhagwa">Not sent</span>
  if (!message.id) return <span>Sending…</span>
  const label = message.readAt ? 'Seen' : message.deliveredAt ? 'Delivered' : 'Sent'
  return (
    <span title={label} className={`inline-flex transition-colors duration-300 ${message.readAt ? 'text-[#53bdeb]' : 'text-chuna-dim'}`}>
      <span className="sr-only">{label}</span>
      <svg viewBox="0 0 22 14" className="h-3.5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 7.5l4 4 8-9" />
        {(message.deliveredAt || message.readAt) && <path d="M10 11l.7.6 8-9" />}
      </svg>
    </span>
  )
}

/** Message list and composer, shared by the member window and the admin panel. */
export default function ChatThread({ messages, mySide, connected, error, empty, onSend }) {
  const [text, setText] = useState('')
  const list = useRef(null)
  const count = messages.length

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight })
  }, [count])

  const submit = (e) => {
    e?.preventDefault()
    const content = text.trim()
    if (content && connected && onSend(content)) setText('')
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col text-left">
      <div ref={list} className="grain flex-1 space-y-2 overflow-y-auto overscroll-contain px-4 py-4" role="log" aria-live="polite" aria-label="Messages">
        {count === 0 && <p className="mx-auto max-w-[32ch] py-10 text-center text-chuna-dim">{empty}</p>}
        {messages.map((m, i) => {
          const mine = m.senderRole === mySide
          const label = dayLabel(m.createdAt)
          const newDay = i === 0 || label !== dayLabel(messages[i - 1].createdAt)
          return (
            <div key={m.id ?? m.clientRef}>
              {newDay && <p className="my-3 text-center text-sm text-chuna-dim">{label}</p>}
              <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[82%] rounded-2xl px-3.5 py-2 ${mine ? 'rounded-br-sm bg-laterite-3' : 'rounded-bl-sm bg-[#1f0d09]'}`}>
                  <p className="whitespace-pre-wrap break-words leading-snug">{m.content}</p>
                  <p className="mt-1 flex items-center justify-end gap-1.5 text-xs text-chuna-dim">
                    {time.format(new Date(m.createdAt))}
                    {mine && <Ticks message={m} />}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {error && <p role="alert" className="px-4 pt-2 text-sm text-bhagwa">{error}</p>}
      {!connected && <p role="status" className="px-4 pt-2 text-sm text-chuna-dim">Connecting to chat…</p>}
      <form onSubmit={submit} className="flex items-end gap-2 p-3">
        <textarea
          className="field max-h-32 min-h-12 flex-1 resize-none py-2.5"
          rows={1}
          maxLength={1000}
          aria-label="Message"
          placeholder="Type a message"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e)
          }}
        />
        <button type="submit" className="btn-primary h-12 px-5" disabled={!connected || !text.trim()}>Send</button>
      </form>
    </div>
  )
}
