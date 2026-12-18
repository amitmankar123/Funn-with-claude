import { useEffect, useId, useRef } from 'react'
import { prefersReducedMotion } from '../utils/format'

/**
 * Wraps content in an SVG displacement filter that ripples like liquid when the
 * pointer arrives (or keyboard focus lands), then settles. With `sustain` it keeps
 * rippling for as long as it is hovered. At rest the filter is removed, so text stays crisp.
 */
export default function Liquid({ as: Tag = 'div', strength = 22, sustain = false, className = '', children, ...rest }) {
  const filterId = `liquid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const el = useRef(null)
  const turb = useRef(null)
  const disp = useRef(null)
  const state = useRef({ scale: 0, target: 0, frame: 0, settle: 0, t: Math.random() * 100 })

  useEffect(() => {
    const s = state.current
    return () => {
      cancelAnimationFrame(s.frame)
      clearTimeout(s.settle)
    }
  }, [])

  const tick = () => {
    const s = state.current
    s.t += 0.016
    s.scale += (s.target - s.scale) * 0.09
    const fx = 0.008 + Math.sin(s.t * 1.7) * 0.004
    const fy = 0.018 + Math.cos(s.t * 1.3) * 0.006
    turb.current?.setAttribute('baseFrequency', `${fx.toFixed(4)} ${fy.toFixed(4)}`)
    disp.current?.setAttribute('scale', s.scale.toFixed(2))
    if (s.target === 0 && s.scale < 0.2) {
      if (el.current) el.current.style.filter = ''
      s.frame = 0
      return
    }
    s.frame = requestAnimationFrame(tick)
  }

  const start = () => {
    if (prefersReducedMotion()) return
    const s = state.current
    s.target = strength
    if (el.current) el.current.style.filter = `url(#${filterId})`
    if (!s.frame) s.frame = requestAnimationFrame(tick)
    clearTimeout(s.settle)
    if (!sustain) s.settle = setTimeout(() => (s.target = 0), 420)
  }
  const stop = () => {
    clearTimeout(state.current.settle)
    state.current.target = 0
  }

  return (
    <Tag
      ref={el}
      className={className}
      onPointerEnter={start}
      onPointerLeave={stop}
      onFocus={start}
      onBlur={stop}
      {...rest}
    >
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence ref={turb} type="fractalNoise" baseFrequency="0.01 0.02" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap ref={disp} in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {children}
    </Tag>
  )
}
