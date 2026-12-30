import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { data } from '../data.js'
import seal from '../assets/seal.webp'

const FOLD = [0.6, 0.02, 0.2, 1]

// Sealed envelope covering the page. onTap fires inside the tap itself (browsers only allow sound from there), onOpen as the flaps part, onDone once they are gone.
export default function Envelope({ onTap, onOpen, onDone }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    document.documentElement.classList.add('locked')
    return () => document.documentElement.classList.remove('locked')
  }, [])

  useEffect(() => {
    if (!open) return
    const a = setTimeout(onOpen, 1000)
    const b = setTimeout(onDone, 2500)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [open])

  const flap = (name, to, delay, duration) => (
    <motion.div className={`flap ${name}`} initial={false} animate={open ? to : {}} transition={{ delay, duration, ease: FOLD }}><i><b /></i></motion.div>
  )

  return (
    <motion.div className="envelope" onClick={() => { if (!open) { onTap(); setOpen(true) } }} animate={{ opacity: open ? 0 : 1 }} transition={{ delay: 1.9, duration: 0.5 }}>
      {flap('bottom', { y: '105%' }, 0.9, 1.3)}
      {flap('top', { rotateX: 178 }, 0.4, 1.2)}
      <motion.button className="seal" disabled={open} aria-label="Open the invitation"
        animate={open ? { scale: [1, 0.92, 1.25], opacity: [1, 1, 0] } : { scale: [1, 1.035, 1] }}
        transition={open ? { duration: 0.6, times: [0, 0.3, 1] } : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}>
        <img src={seal} alt="" draggable="false" />
      </motion.button>
      <motion.div className="envelope-text" animate={{ opacity: open ? 0 : 1 }} transition={{ duration: 0.3 }}>
        <p>{data.groom}<em>&amp;</em>{data.bride}</p>
        <small>Tap to open</small>
      </motion.div>
    </motion.div>
  )
}
