import ChatThread from '../../chat/ChatThread'
import Status from './Status'
import { formatDate, initials } from '../../utils/format'

const time = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })
const shortTime = (iso) =>
  new Date(iso).toDateString() === new Date().toDateString() ? time.format(new Date(iso)) : formatDate(iso)

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-sm text-chuna-dim">{label}</dt>
      <dd className="break-words">{children}</dd>
    </div>
  )
}

export default function AdminChat({ chat }) {
  const { conversations, current, messages, error, connected, select, send } = chat

  return (
    <div className="panel grid h-[min(44rem,calc(100svh-14rem))] min-h-[30rem] overflow-hidden md:grid-cols-[18rem_1fr] xl:grid-cols-[18rem_1fr_17rem]">
      {/* conversations */}
      <div className={`min-h-0 overflow-y-auto border-chuna/10 md:block md:border-r ${current ? 'hidden' : ''}`}>
        {!conversations ? (
          <p className="p-5 text-chuna-dim">{error || 'Loading conversations…'}</p>
        ) : conversations.length === 0 ? (
          <p className="p-5 text-chuna-dim">No messages yet. Members with an active plan can write to you, or start a chat from the Members tab.</p>
        ) : (
          <ul>
            {conversations.map((c) => (
              <li key={c.memberId}>
                <button
                  type="button"
                  onClick={() => select(c)}
                  aria-current={current?.memberId === c.memberId ? 'true' : undefined}
                  className={`flex w-full items-center gap-3 border-b border-chuna/5 p-4 text-left transition-colors hover:bg-laterite-3/60 ${
                    current?.memberId === c.memberId ? 'bg-laterite-3' : ''
                  }`}
                >
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-bhagwa font-display text-laterite">
                    {initials(c.name)}
                    {c.online && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-laterite-2 bg-[#4caf6d]" title="Online" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate font-semibold">{c.name}</span>
                      <span className="shrink-0 text-xs text-chuna-dim">{shortTime(c.lastAt)}</span>
                    </span>
                    <span className="block text-sm text-haldi">{c.planName ? `${c.planName} member` : 'No plan'}</span>
                    <span className="flex items-center justify-between gap-2">
                      <span className={`truncate text-sm ${c.unread ? 'text-chuna' : 'text-chuna-dim'}`}>
                        {c.lastSenderRole === 'ADMIN' ? 'You: ' : ''}{c.lastMessage}
                      </span>
                      {c.unread > 0 && (
                        <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-bhagwa px-1.5 text-xs font-semibold text-laterite">
                          {c.unread}<span className="sr-only"> unread</span>
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* open conversation */}
      {current ? (
        <>
          <section className="flex min-h-0 min-w-0 flex-col" aria-label={`Chat with ${current.name}`}>
            <header className="flex items-center gap-3 border-b border-chuna/10 px-5 py-3">
              <button type="button" className="text-haldi md:hidden" onClick={() => select(null)}>Back</button>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-xl">{current.name}</h2>
                <p className="text-sm text-chuna-dim">
                  {current.online ? 'Online now' : 'Offline'}
                  {current.planName && <span className="xl:hidden">, {current.planName} member until {formatDate(current.validUntil)}</span>}
                </p>
              </div>
              <span className="xl:hidden"><Status value={current.membershipStatus} /></span>
            </header>
            <ChatThread
              key={current.memberId}
              messages={messages}
              mySide="ADMIN"
              connected={connected}
              error={error}
              empty={`No messages with ${current.name} yet.`}
              onSend={send}
            />
          </section>
          <aside className="hidden overflow-y-auto border-l border-chuna/10 p-5 xl:block" aria-label="Member details">
            {current.planName ? (
              <>
                <p lang="mr" className="font-display text-4xl text-haldi">{current.planMarathiName}</p>
                <p className="mb-3 mt-1 font-display text-xl">{current.planName} member</p>
              </>
            ) : (
              <p className="mb-3 font-display text-xl">No plan yet</p>
            )}
            <Status value={current.membershipStatus} />
            <dl className="mt-5 space-y-3">
              {current.memberCode && <Detail label="Member code">{current.memberCode}</Detail>}
              {current.validUntil && <Detail label="Valid until">{formatDate(current.validUntil)}</Detail>}
              <Detail label="Age">{current.age}</Detail>
              <Detail label="Email">{current.email}</Detail>
              <Detail label="Joined">{formatDate(current.joinedAt)}</Detail>
            </dl>
          </aside>
        </>
      ) : (
        <p className="hidden place-self-center p-8 text-center text-chuna-dim md:block xl:col-span-2">Choose a conversation to read and reply.</p>
      )}
    </div>
  )
}
