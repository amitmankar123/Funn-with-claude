const style = {
  ACTIVE: 'bg-haldi/15 text-haldi',
  EXPIRED: 'bg-chuna/10 text-chuna-dim',
  CANCELLED: 'bg-bhagwa/15 text-bhagwa',
  NONE: 'bg-chuna/5 text-chuna-dim',
}
const text = { ACTIVE: 'Active', EXPIRED: 'Expired', CANCELLED: 'Cancelled', NONE: 'No plan' }

export default function Status({ value }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-sm ${style[value]}`}>{text[value]}</span>
}
