/**
 * A Sahyadri ridge with fort ramparts, bastions and a flag on the highest tower.
 * Drawn in code so it scales cleanly at any width.
 */
const W = 1440
const H = 200
const WALL = 132

function crenellations(x0, x1, top) {
  let d = ''
  for (let x = x0; x < x1; x += 26) {
    const w = Math.min(14, x1 - x)
    d += `M${x} ${top} h${w} v-11 h-${w} Z `
  }
  return d
}

function bastion(cx, r, top) {
  const base = WALL + 4
  return (
    `M${cx - r} ${base} V${top + r * 0.45} ` +
    `Q${cx - r} ${top} ${cx} ${top} Q${cx + r} ${top} ${cx + r} ${top + r * 0.45} V${base} Z ` +
    crenellations(cx - r + 6, cx + r - 6, top + 2)
  )
}

const ridge =
  `M0 ${H} V120 C120 86 210 70 320 92 C420 112 470 58 600 48 C720 40 780 88 900 80 ` +
  `C1010 72 1080 30 1200 38 C1310 46 1380 84 ${W} 96 V${H} Z`

const wall = `M0 ${H} V${WALL} H${W} V${H} Z ` + crenellations(0, W, WALL)
const bastions = [bastion(170, 48, 96), bastion(560, 62, 74), bastion(940, 46, 98), bastion(1270, 54, 88)].join(' ')
const gate = `M520 ${H} V158 Q560 126 600 158 V${H} Z`

export default function FortSkyline({ className = '', ridgeColor = '#3A1A12', wallColor = '#1F0D09', showFlag = true }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <path d={ridge} fill={ridgeColor} />
      <path d={wall} fill={wallColor} />
      <path d={bastions} fill={wallColor} />
      <path d={gate} fill="#E9B23F" opacity="0.08" />
      {showFlag && (
        <g transform="translate(556 22)">
          <rect x="0" y="0" width="3" height="54" fill={wallColor} />
          <path d="M3 2 L34 12 L3 21 Z" fill="#F2711C">
            <animate attributeName="d" dur="3s" repeatCount="indefinite"
              values="M3 2 L34 12 L3 21 Z;M3 2 L33 14 L3 21 Z;M3 2 L34 12 L3 21 Z" />
          </path>
          <path d="M3 17 L28 24 L3 31 Z" fill="#C9520B" />
        </g>
      )}
    </svg>
  )
}
