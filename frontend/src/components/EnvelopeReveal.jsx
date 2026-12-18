import { useEffect, useRef, useState } from 'react'
import { motion, useAnimate, useMotionValue, useSpring } from 'motion/react'
import { toPng } from 'html-to-image'
import { CardBack, CardFront } from './MemberCard'
import { prefersReducedMotion } from '../utils/format'

/*
 * The I-card arrives sealed in an envelope. Breaking the wax seal lifts the flap,
 * the card slides out, the envelope drops away and marigold petals fall.
 * Afterwards the card tilts with the pointer and can be flipped or downloaded.
 *
 * Layout: an "anchor" box has the card's final size and position. The envelope
 * parts are siblings of the card (not its parent), so the card can sit between
 * the envelope's back and its front pocket.
 */

const PETAL_COLORS = ['#F2711C', '#E9B23F', '#F59E0B', '#C9520B']

function Petals() {
  const petals = useRef(
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 520,
      y: 180 + Math.random() * 260,
      lift: -(60 + Math.random() * 160),
      rotate: (Math.random() - 0.5) * 720,
      delay: Math.random() * 0.25,
      color: PETAL_COLORS[i % PETAL_COLORS.length],
      size: 8 + Math.random() * 8,
    })),
  ).current
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 z-30" aria-hidden="true">
      {petals.map((p) => (
        <motion.span
          key={p.id}
          className="absolute block rounded-[60%_10%_60%_10%]"
          style={{ width: p.size, height: p.size * 1.5, background: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
          animate={{ x: p.x, y: [0, p.lift, p.y], opacity: [1, 1, 0], rotate: p.rotate, scale: 1 }}
          transition={{ duration: 2.4, delay: p.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

export default function EnvelopeReveal({ card }) {
  const reduced = prefersReducedMotion()
  const [scope, animate] = useAnimate()
  const [stage, setStage] = useState(reduced ? 'done' : 'sealed') // sealed | opening | done
  const [flipped, setFlipped] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const [run, setRun] = useState(0)
  const frontRef = useRef(null)

  const tiltX = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 })
  const tiltY = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 })

  useEffect(() => {
    setFlipped(false)
  }, [run])

  const open = async () => {
    if (stage !== 'sealed') return
    setStage('opening')
    await animate('.seal', { scale: [1, 1.3, 0], opacity: [1, 1, 0] }, { duration: 0.45 })
    await animate('.flap', { rotateX: 180 }, { duration: 0.6, ease: [0.6, 0.05, 0.3, 1] })
    animate('.flap', { zIndex: 1 }, { duration: 0 })
    await animate('.card-wrap', { y: '-18%' }, { duration: 0.8, ease: [0.2, 0.8, 0.2, 1] })
    animate('.card-wrap', { zIndex: 20 }, { duration: 0 })
    animate('.env', { y: 260, opacity: 0, rotate: -3 }, { duration: 0.7, ease: 'easeIn' })
    await animate('.card-wrap', { y: '0%', scale: 1 }, { type: 'spring', stiffness: 110, damping: 13 })
    setStage('done')
  }

  const replay = () => {
    if (reduced) return
    setStage('sealed')
    setRun((r) => r + 1)
  }

  const onMove = (e) => {
    if (stage !== 'done' || reduced) return
    const r = e.currentTarget.getBoundingClientRect()
    tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 18)
    tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 14)
  }
  const onLeave = () => {
    tiltX.set(0)
    tiltY.set(0)
  }

  const download = async () => {
    setDownloadError('')
    try {
      const url = await toPng(frontRef.current, { pixelRatio: 3, cacheBust: true })
      const a = document.createElement('a')
      a.href = url
      a.download = `${card.memberCode}-icard.png`
      a.click()
    } catch {
      setDownloadError("The card couldn't be saved as an image. Take a screenshot instead.")
    }
  }

  const sealed = stage !== 'done'

  return (
    <div className="flex flex-col items-center">
      <div
        key={run}
        ref={scope}
        className="relative w-[min(440px,84vw)] [perspective:1400px] transition-[margin] duration-700"
        style={{
          aspectRatio: '1.586',
          containerType: 'inline-size',
          marginBottom: sealed ? 'calc(min(440px, 84vw) / 1.586 * 0.9)' : '0px',
        }}
      >
        {/* envelope back */}
        <div className="env absolute left-[-6%] top-[62%] z-[1] h-[122%] w-[112%] rounded-[2cqw] bg-[linear-gradient(180deg,#5a1a12,#46140e)] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]" />

        {/* the card */}
        <motion.div
          className="card-wrap absolute inset-0 z-[2]"
          initial={reduced ? false : { y: '74%', scale: 0.94 }}
          style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' }}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
        >
          <motion.div
            className="relative h-full w-full"
            style={{ transformStyle: 'preserve-3d' }}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 80, damping: 14 }}
          >
            <CardFront ref={frontRef} card={card} />
            <CardBack card={card} />
          </motion.div>
        </motion.div>

        {/* envelope front pocket */}
        <div
          className="env absolute left-[-6%] top-[62%] z-[3] h-[122%] w-[112%] rounded-b-[2cqw] bg-[linear-gradient(170deg,#7a2617,#5e1c12)]"
          style={{ clipPath: 'polygon(0 0, 50% 50%, 100% 0, 100% 100%, 0 100%)' }}
        >
          <p className="absolute bottom-[12%] w-full text-center font-display text-[4cqw] text-haldi/70">
            For {card.memberName}
          </p>
        </div>

        {/* envelope flap */}
        <div
          className="env flap absolute left-[-6%] top-[62%] z-[4] h-[66%] w-[112%] origin-top bg-[linear-gradient(180deg,#8a2c1a,#6b2014)]"
          style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
        />

        {/* wax seal */}
        {stage !== 'done' && (
          <button
            type="button"
            onClick={open}
            disabled={stage !== 'sealed'}
            className="env seal absolute left-1/2 top-[118%] z-[5] grid h-[17cqw] w-[17cqw] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#d23a2c,#a3201a_55%,#6e130f)] font-display text-[7cqw] text-haldi shadow-[0_6px_18px_rgba(0,0,0,0.5),inset_0_-3px_6px_rgba(0,0,0,0.35)] ring-[1cqw] ring-[#8c1b16]"
            aria-label="Break the seal and open your I-card"
          >
            <span lang="mr" aria-hidden="true">शि</span>
          </button>
        )}

        {stage === 'done' && !reduced && <Petals />}
      </div>

      <div className="mt-8 flex min-h-12 flex-wrap items-center justify-center gap-3">
        {stage === 'sealed' && <p className="text-chuna-dim">Tap the wax seal to open your I-card.</p>}
        {stage === 'done' && (
          <>
            <button type="button" className="btn-primary" onClick={() => setFlipped((f) => !f)}>
              {flipped ? 'Show the front' : 'Flip the card'}
            </button>
            <button type="button" className="btn-ghost" onClick={download} disabled={flipped}>
              Download as image
            </button>
            {!reduced && (
              <button type="button" className="btn-ghost" onClick={replay}>
                Seal it again
              </button>
            )}
          </>
        )}
      </div>
      {downloadError && <p role="alert" className="mt-3 text-sm text-bhagwa">{downloadError}</p>}
    </div>
  )
}
