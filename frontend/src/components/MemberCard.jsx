import { forwardRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import FlagMark from './FlagMark'
import FortSkyline from './FortSkyline'
import { formatDate, initials } from '../utils/format'

/*
 * The member I-card. Sizes use container-query units (cqw), so the card keeps its
 * proportions at any width. The parent must set `container-type: inline-size`.
 */

const face =
  'absolute inset-0 text-left overflow-hidden rounded-[4.5cqw] border border-haldi/40 [backface-visibility:hidden] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]'

export const CardFront = forwardRef(function CardFront({ card }, ref) {
  return (
    <div ref={ref} className={`${face} bg-[linear-gradient(135deg,#4d2418_0%,#2a120d_55%,#1f0d09_100%)]`}>
      <FortSkyline className="absolute inset-x-0 bottom-0 h-[38%] w-full opacity-60" ridgeColor="#3a1a12" wallColor="#2e140e" showFlag={false} />
      <div className="absolute inset-[2.2cqw] rounded-[3cqw] border border-haldi/25" />
      <span className="card-sheen pointer-events-none absolute inset-0" />

      <div className="relative flex h-full flex-col p-[5.5cqw]">
        <div className="flex items-start justify-between gap-[3cqw]">
          <div className="flex items-center gap-[2.2cqw]">
            <FlagMark className="h-[9cqw] w-[7.5cqw]" />
            <div className="leading-tight">
              <p className="font-display text-[4.2cqw] text-chuna">Chhatrapati Shivaji Gym</p>
              <p lang="mr" className="text-[2.8cqw] text-chuna-dim">छत्रपती शिवाजी व्यायामशाळा</p>
            </div>
          </div>
          <p className="rounded-full border border-haldi/60 px-[2.6cqw] py-[0.6cqw] text-[3.2cqw] text-haldi" lang="mr">
            {card.planMarathiName || card.planName}
          </p>
        </div>

        <div className="mt-[5cqw] flex items-center gap-[4cqw]">
          <div className="grid h-[17cqw] w-[17cqw] shrink-0 place-items-center rounded-full bg-bhagwa font-display text-[7cqw] text-laterite ring-[0.8cqw] ring-haldi/50">
            {initials(card.memberName)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-[6.6cqw] leading-none text-chuna">{card.memberName}</p>
            <p className="mt-[1.4cqw] text-[3.1cqw] text-chuna-dim">
              Age {card.memberAge} <span className="mx-[1.2cqw] text-haldi/60">/</span> {card.planName} member
            </p>
            <p className="mt-[0.6cqw] text-[3.6cqw] font-semibold tracking-[0.12em] text-haldi tabular-nums">{card.memberCode}</p>
          </div>
        </div>

        <dl className="mt-auto grid grid-cols-2 gap-[3cqw] text-[2.6cqw]">
          <div>
            <dt className="text-chuna-dim">Valid from</dt>
            <dd className="text-[3.4cqw] text-chuna">{formatDate(card.startDate)}</dd>
          </div>
          <div>
            <dt className="text-chuna-dim">Valid until</dt>
            <dd className="text-[3.4cqw] text-chuna">{formatDate(card.endDate)}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
})

export function CardBack({ card }) {
  const qrValue = `CSG|${card.memberCode}|${card.memberName}|${card.endDate}`
  return (
    <div className={`${face} bg-[linear-gradient(160deg,#2a120d,#1f0d09)] [transform:rotateY(180deg)]`}>
      <div className="absolute inset-[2.2cqw] rounded-[3cqw] border border-haldi/25" />
      <div className="relative flex h-full gap-[5cqw] p-[6cqw]">
        <div className="flex flex-col items-center justify-center">
          <div className="rounded-[2.4cqw] bg-chuna p-[2cqw]">
            <QRCodeSVG value={qrValue} size={256} bgColor="#F4E7D0" fgColor="#2A120D" className="h-[26cqw] w-[26cqw]" />
          </div>
          <p className="mt-[2cqw] text-[2.8cqw] tracking-[0.1em] text-haldi tabular-nums">{card.memberCode}</p>
        </div>
        <div className="flex min-w-0 flex-1 flex-col text-[2.9cqw] text-chuna-dim">
          <p className="font-display text-[4.4cqw] text-chuna">Show this card at the front desk</p>
          <ul className="mt-[2.4cqw] space-y-[1.2cqw]">
            <li>Valid only for the member named on the front.</li>
            <li>Re-rack your weights and wipe down the bench.</li>
            <li>If found, return it to the gym at Shivaji Nagar, Pune.</li>
          </ul>
          <p lang="mr" className="mt-auto font-display text-[3.8cqw] text-bhagwa">॥ जय भवानी, जय शिवाजी ॥</p>
        </div>
      </div>
    </div>
  )
}
