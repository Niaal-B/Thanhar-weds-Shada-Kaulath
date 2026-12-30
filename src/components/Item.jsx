import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const HIDDEN = {
  up: { opacity: 0, y: 28, filter: 'blur(6px)' },
  left: { opacity: 0, x: -44 },
  right: { opacity: 0, x: 60 },
  rise: { opacity: 0, y: 50 },
  zoom: { opacity: 0, scale: 0.93 },
  fade: { opacity: 0 },
  wide: { opacity: 0, scaleX: 0 },
  spin: { opacity: 0, scale: 0, rotate: -180 },
}
const SHOWN = { opacity: 1, x: 0, y: 0, scale: 1, scaleX: 1, rotate: 0, filter: 'blur(0px)' }
const GAP = 160 // ms between one item and the next
const MAX_WAIT = 1100 // never keep a fast scroller waiting longer than this

// Shared queue: things that scroll into view together still appear one after another.
let nextSlot = 0
const takeSlot = () => {
  const now = performance.now()
  const at = Math.min(Math.max(now, nextSlot), now + MAX_WAIT)
  nextSlot = at + GAP
  return (at - now) / 1000
}

// Stays hidden until the guest scrolls to it, then animates in when its turn comes.
export default function Item({ as = 'div', from = 'up', ...props }) {
  const ref = useRef(null)
  const delay = useRef(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -50px 0px' })
  if (seen && delay.current === null) delay.current = takeSlot()
  const M = motion[as]
  const hidden = HIDDEN[from]
  const shown = Object.fromEntries(Object.keys(hidden).map((k) => [k, SHOWN[k]]))
  return <M ref={ref} initial={hidden} animate={seen ? shown : hidden} transition={{ delay: delay.current ?? 0, duration: 0.95, ease: [0.22, 1, 0.36, 1] }} {...props} />
}
