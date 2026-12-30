import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { data } from './data.js'
import { Branch, Chandelier, Garland, Table, Urn, preload } from './components/Art.jsx'
import Envelope from './components/Envelope.jsx'

const EASE = [0.22, 1, 0.36, 1]
const couple = `${data.bride} & ${data.groom}`
const mapQ = encodeURIComponent(data.venue.mapQuery)

// Hero lines come into focus one after another when the page loads.
const Intro = ({ at, as = 'div', ...p }) => {
  const M = motion[as]
  return <M initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: at, duration: 0.9, ease: EASE }} {...p} />
}

const Reveal = (p) => (
  <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.9, ease: EASE }} {...p} />
)

const Diamond = () => <i className="diamond" aria-hidden="true" />
const Rule = () => <div className="rule"><span /><Diamond /><span /></div>
const Heading = ({ eyebrow, children }) => (
  <Reveal className="heading">
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h2>{children}</h2>
  </Reveal>
)
const Icon = ({ d }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)

function Hero() {
  return (
    <header className="hero linen">
      <motion.div className="garland" initial={{ y: '-100%' }} animate={{ y: 0 }} transition={{ delay: 0.3, duration: 1.3, ease: EASE }}><Garland /></motion.div>
      <motion.div className="chandelier" initial={{ y: -90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1, duration: 1.4, ease: EASE }}><div className="sway"><Chandelier /></div></motion.div>
      <div className="hero-text">
        <Intro at={2.3} as="p" className="eyebrow">You are invited to</Intro>
        <Intro at={2.5} as="p" className="eyebrow">the wedding of</Intro>
        <h1 aria-label={couple}>
          <Intro at={2.8} as="span">{data.bride}<small>{data.brideParents}</small></Intro>
          <Intro at={3.1} as="em">&amp;</Intro>
          <Intro at={3.4} as="span">{data.groom}<small>{data.groomParents}</small></Intro>
        </h1>
        <Intro at={4.4}><Rule /></Intro>
        <Intro at={4.8} as="p" className="hero-date">{data.dateLabel}</Intro>
        <Intro at={4.95} as="p" className="hijri">{data.hijri}</Intro>
        <Intro at={5.1} as="p" className="eyebrow venue-line">{data.venue.name} · {data.venue.city}</Intro>
      </div>
      <motion.div className="table" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6, duration: 1.1, ease: EASE }}><Table /></motion.div>
    </header>
  )
}

function Countdown() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const s = Math.max(0, Math.floor((new Date(data.start) - now) / 1000))
  const parts = [['Days', Math.floor(s / 86400)], ['Hours', Math.floor(s / 3600) % 24], ['Minutes', Math.floor(s / 60) % 60], ['Seconds', s % 60]]
  return (
    <section className="linen countdown">
      <Reveal className="frame">
        <h2>Save the Date</h2>
        <p className="message">{data.message}</p>
        <div className="clock" role="timer">
          {parts.map(([label, n]) => <div key={label}><b>{String(n).padStart(2, '0')}</b><small>{label}</small></div>)}
        </div>
        <Diamond />
        <div className="branch"><Branch /></div>
      </Reveal>
    </section>
  )
}

function saveCalendar() {
  const f = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, '')
  const esc = (t) => t.replace(/[\\,;]/g, '\\$&')
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invitation//EN', 'BEGIN:VEVENT', `UID:${f(data.start)}@wedding-invitation`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(data.start)}`, `DTEND:${f(data.end)}`, `SUMMARY:${esc(`Wedding of ${couple}`)}`, `LOCATION:${esc(`${data.venue.name}, ${data.venue.address}`)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  Object.assign(document.createElement('a'), { href: url, download: 'wedding.ics' }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function Venue() {
  return (
    <section className="plain">
      <Heading eyebrow="Where we’ll celebrate our love">The Venue</Heading>
      <Reveal className="column venue">
        <div className="map"><iframe title="Map of the venue" loading="lazy" src={`https://www.google.com/maps?q=${mapQ}&output=embed`} /></div>
        <h3>{data.venue.name}</h3>
        <p>{data.venue.address}<br /><span>{data.venue.city}</span></p>
        <a className="button" target="_blank" rel="noreferrer" href={data.venue.link}><Icon d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />Get directions</a>
        <button className="button" onClick={saveCalendar}><Icon d="M20 12V6H4v14h8M4 10h16M8 3v4M16 3v4M18 15v6M15 18h6" />Add to calendar</button>
      </Reveal>
    </section>
  )
}

function Schedule() {
  return (
    <section className="linen">
      <div className="column arch">
        <Reveal><p className="eyebrow">Wedding day</p><h2>{data.dateLong}</h2><p className="arch-hijri">{data.hijri}</p></Reveal>
        <ol>
          {data.schedule.map(([time, title, text]) => (
            <li key={time + title}><Reveal><time>{time}</time><h3>{title}</h3>{text && <p>{text}</p>}</Reveal></li>
          ))}
        </ol>
        <Diamond />
        <div className="urn"><Urn /></div>
      </div>
    </section>
  )
}

function Story() {
  return (
    <section className="plain story">
      <Heading eyebrow="How it all began">Our Love Story</Heading>
      <div className="branch"><Branch /></div>
      <ol className="column">
        {data.story.map(([date, title, text]) => (
          <li key={title}><Diamond /><Reveal><time>{date}</time><h3>{title}</h3><p>{text}</p></Reveal></li>
        ))}
      </ol>
    </section>
  )
}

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="linen">
      <Heading eyebrow="Good to know">Questions &amp; Answers</Heading>
      <Reveal className="frame faq">
        {data.faq.map(([q, a], i) => (
          <div key={q}>
            <h3><button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{q}<Diamond /></button></h3>
            <AnimatePresence initial={false}>
              {open === i && <motion.div className="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}><p>{a}</p></motion.div>}
            </AnimatePresence>
          </div>
        ))}
      </Reveal>
    </section>
  )
}

function Rsvp() {
  const [going, setGoing] = useState(true)
  const [status, setStatus] = useState('')
  const submit = (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    const lines = [`RSVP: ${couple}`, `Name: ${f.name}`, f.email && `Email: ${f.email}`, `Attending: ${going ? 'Yes' : 'No'}`, going && `Guests: ${f.guests}`, f.diet && `Dietary: ${f.diet}`, f.message && `Message: ${f.message}`]
    window.open(`https://wa.me/${data.whatsapp}?text=${encodeURIComponent(lines.filter(Boolean).join('\n'))}`, '_blank', 'noopener')
    setStatus('WhatsApp is opening. Press send there to complete your RSVP.')
  }
  return (
    <section className="linen">
      <Reveal className="heading"><h2>Confirm your presence</h2>{data.rsvpBy && <p className="eyebrow">Kindly respond by {data.rsvpBy}</p>}</Reveal>
      <motion.form className="frame" onSubmit={submit} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.9, ease: EASE }}>
        <label>Full name<input name="name" required autoComplete="name" placeholder="Your name" /></label>
        <label>Email<input name="email" type="email" autoComplete="email" placeholder="your.email@example.com" /></label>
        <fieldset>
          <legend>Will you be attending?</legend>
          <label><input type="radio" name="attending" checked={going} onChange={() => setGoing(true)} />Joyfully Accept</label>
          <label><input type="radio" name="attending" checked={!going} onChange={() => setGoing(false)} />Regretfully Decline</label>
        </fieldset>
        {going && <>
          <label>Number of guests<input name="guests" type="number" min="1" max="20" defaultValue="1" required /></label>
          <label>Dietary restrictions<input name="diet" placeholder="Any dietary requirements?" /></label>
        </>}
        <label>Message (optional)<textarea name="message" rows="3" placeholder="Share a message or song request" /></label>
        <button className="button solid">Send RSVP</button>
        <p className="status" role="status">{status}</p>
      </motion.form>
    </section>
  )
}

function Music() {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  // Opening the envelope counts as a tap, so browsers allow the music to start here.
  useEffect(() => { ref.current?.play().catch(() => {}) }, [])
  const toggle = () => (on ? ref.current.pause() : ref.current.play().catch(() => setOn(false)))
  if (!data.music) return null
  return (
    <>
      {data.music && <audio ref={ref} src={data.music} loop preload="none" onPlay={() => setOn(true)} onPause={() => setOn(false)} />}
      <button className="music" onClick={toggle} aria-label={on ? 'Mute music' : 'Play music'}>
        <Icon d={on ? 'M4 9v6h4l5 4V5L8 9ZM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11' : 'M4 9v6h4l5 4V5L8 9ZM17 10l4 4M21 10l-4 4'} />
      </button>
    </>
  )
}

export default function App() {
  const [opened, setOpened] = useState(false)
  const [sealed, setSealed] = useState(true)
  useEffect(preload, [])
  return (
    <MotionConfig reducedMotion="user">
      <div className="stage linen">{opened && <Invitation />}</div>
      {sealed && <Envelope onOpen={() => setOpened(true)} onDone={() => setSealed(false)} />}
    </MotionConfig>
  )
}

function Invitation() {
  return (
    <>
      <Hero />
      <main><Countdown /><Venue /><Schedule />{data.story.length > 0 && <Story />}{data.faq.length > 0 && <Faq />}{data.whatsapp && <Rsvp />}</main>
      <footer>
        <Reveal>
          <div className="footer-light"><Chandelier /></div>
          <h2>{couple}</h2>
          <Rule />
          <p className="eyebrow">{data.closing}</p>
          {data.email && <><p className="eyebrow">For any questions, please get in touch</p><a href={`mailto:${data.email}`}>{data.email}</a></>}
        </Reveal>
        {data.instagram && (
          <a className="credit" href={`https://www.instagram.com/${data.instagram}/`} target="_blank" rel="noreferrer" aria-label={`Invitation designed by ${data.instagram} on Instagram`}>
            <span>Invitation by</span>
            <Icon d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM17.2 6.800h.01" />
            <span>@{data.instagram}</span>
          </a>
        )}
      </footer>
      <Music />
    </>
  )
}
