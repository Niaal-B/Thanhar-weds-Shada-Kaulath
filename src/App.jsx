import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { data } from './data.js'
import { Branch, Chandelier, Garland, Table, Urn, preload } from './components/Art.jsx'
import Item from './components/Item.jsx'
import Envelope from './components/Envelope.jsx'
import { useYouTubeAudio } from './hooks/useYouTubeAudio.js'

const EASE = [0.22, 1, 0.36, 1]
const couple = `${data.groom} & ${data.bride}`
const mapQ = encodeURIComponent(data.venue.mapQuery)

// Hero lines come into focus one after another when the page loads.
const Intro = ({ at, as = 'div', ...p }) => {
  const M = motion[as]
  return <M initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: at, duration: 0.9, ease: EASE }} {...p} />
}

const Diamond = () => <i className="diamond" aria-hidden="true" />
const ItemDiamond = () => <Item as="span" from="spin" className="pop"><Diamond /></Item>
const ItemRule = () => <div className="rule"><Item as="span" from="wide" /><ItemDiamond /><Item as="span" from="wide" /></div>
const Rule = () => <div className="rule"><span /><Diamond /><span /></div>
const Heading = ({ eyebrow, children }) => (
  <div className="heading">
    {eyebrow && <Item as="p" className="eyebrow">{eyebrow}</Item>}
    <Item as="h2">{children}</Item>
  </div>
)
const Icon = ({ d }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)

function Hero() {
  return (
    <header className="hero linen">
      <motion.div className="garland" initial={{ y: '-100%' }} animate={{ y: 0 }} transition={{ delay: 0.3, duration: 1.3, ease: EASE }}><Garland /></motion.div>
      <motion.div className="chandelier" initial={{ y: -90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8, duration: 1.3, ease: EASE }}><div className="sway"><Chandelier /></div></motion.div>
      <div className="hero-text">
        <Intro at={1.4} as="p" className="bismi" lang="ar" dir="rtl">{data.bismi}</Intro>
        <Intro at={1.8} as="p" className="bismi-meaning">{data.bismiMeaning}</Intro>
        <Intro at={2.4} as="p" className="eyebrow">You are invited to the wedding of</Intro>
        <h1 aria-label={couple}>
          <Intro at={2.9} as="span">{data.groom}<small>{data.groomParents}</small></Intro>
          <Intro at={3.2} as="em">&amp;</Intro>
          <Intro at={3.5} as="span">{data.bride}<small>{data.brideParents}</small></Intro>
        </h1>
        <Intro at={4.5}><Rule /></Intro>
        <Intro at={4.9} as="p" className="hero-date">{data.dateLabel}</Intro>
        <Intro at={5.05} as="p" className="hijri">{data.hijri}</Intro>
        <Intro at={5.2} as="p" className="eyebrow venue-line">{data.venue.name} · {data.venue.city}</Intro>
      </div>
      <motion.div className="table" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6, duration: 1.1, ease: EASE }}><Table /></motion.div>
    </header>
  )
}

// Shown at the bottom of the first screen once the opening animation is over, hidden as soon as the guest scrolls.
function ScrollCue() {
  const [ready, setReady] = useState(false)
  const [atTop, setAtTop] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 5600)
    const onScroll = () => setAtTop(window.scrollY < 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { clearTimeout(timer); window.removeEventListener('scroll', onScroll) }
  }, [])
  const next = () => document.querySelector('main').scrollIntoView({ behavior: 'smooth' })
  return (
    <AnimatePresence>
      {ready && atTop && (
        <motion.button className="scroll-cue" onClick={next} initial={{ opacity: 0, y: 16, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 16, x: '-50%' }} transition={{ duration: 0.5, ease: EASE }}>
          Scroll down<Icon d="M6 5l6 6 6-6M6 12l6 6 6-6" />
        </motion.button>
      )}
    </AnimatePresence>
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
      <Item from="zoom" className="frame">
        <Item as="h2">Save the Date</Item>
        <Item as="p" className="message">{data.message}</Item>
        <div className="clock" role="timer">
          {parts.map(([label, n]) => <Item key={label}><b>{String(n).padStart(2, '0')}</b><small>{label}</small></Item>)}
        </div>
        <ItemDiamond />
        <Item from="right" className="branch"><Branch /></Item>
      </Item>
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
      <div className="column venue">
        <Item from="zoom" className="map"><iframe title="Map of the venue" loading="lazy" src={`https://www.google.com/maps?q=${mapQ}&output=embed`} /></Item>
        <Item as="h3">{data.venue.name}</Item>
        <Item as="p">{data.venue.address}<br /><span>{data.venue.city}</span></Item>
        <Item><a className="button" target="_blank" rel="noreferrer" href={data.venue.link}><Icon d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />Get directions</a></Item>
        <Item><button className="button" onClick={saveCalendar}><Icon d="M20 12V6H4v14h8M4 10h16M8 3v4M16 3v4M18 15v6M15 18h6" />Add to calendar</button></Item>
      </div>
    </section>
  )
}

function Schedule() {
  return (
    <section className="linen">
      <Item from="zoom" className="column arch">
        <Item as="p" className="eyebrow">Wedding day</Item>
        <Item as="h2">{data.dateLong}</Item>
        <Item as="p" className="arch-hijri">{data.hijri}</Item>
        <ol>
          {data.schedule.map(([time, title, text]) => (
            <Item as="li" from="fade" key={time + title}><Item as="time">{time}</Item><Item as="h3">{title}</Item>{text && <Item as="p">{text}</Item>}</Item>
          ))}
        </ol>
        <ItemDiamond />
        <Item from="rise" className="urn"><Urn /></Item>
      </Item>
    </section>
  )
}

function Story() {
  return (
    <section className="plain story">
      <Heading eyebrow="How it all began">Our Love Story</Heading>
      <Item from="right" className="branch"><Branch /></Item>
      <ol className="column">
        {data.story.map(([date, title, text], i) => (
          <li key={title}><Diamond /><Item from={i % 2 ? 'right' : 'left'}><time>{date}</time><h3>{title}</h3><p>{text}</p></Item></li>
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
      <Item className="frame faq">
        {data.faq.map(([q, a], i) => (
          <div key={q}>
            <h3><button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{q}<Diamond /></button></h3>
            <AnimatePresence initial={false}>
              {open === i && <motion.div className="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}><p>{a}</p></motion.div>}
            </AnimatePresence>
          </div>
        ))}
      </Item>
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
      <Item className="heading"><h2>Confirm your presence</h2>{data.rsvpBy && <p className="eyebrow">Kindly respond by {data.rsvpBy}</p>}</Item>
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

function MusicButton({ song }) {
  return (
    <button className="music" onClick={song.toggle} aria-label={song.playing ? 'Pause music' : 'Play music'}>
      <Icon d={song.playing ? 'M4 9v6h4l5 4V5L8 9ZM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11' : 'M4 9v6h4l5 4V5L8 9ZM17 10l4 4M21 10l-4 4'} />
    </button>
  )
}

export default function App() {
  const [opened, setOpened] = useState(false)
  const [sealed, setSealed] = useState(true)
  const song = useYouTubeAudio(data.music.youtubeId, data.music.startSeconds)
  useEffect(() => {
    preload()
    document.fonts?.load('29px Amiri', data.bismi) // ready before the envelope opens
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <div className="stage linen">{opened && <Invitation />}</div>
      <div className="song" ref={song.host} aria-hidden="true" />
      {opened && data.music.youtubeId && <MusicButton song={song} />}
      {sealed && <Envelope onTap={song.play} onOpen={() => setOpened(true)} onDone={() => setSealed(false)} />}
    </MotionConfig>
  )
}

function Invitation() {
  return (
    <>
      <Hero />
      <ScrollCue />
      <main><Countdown /><Schedule /><Venue />{data.story.length > 0 && <Story />}{data.faq.length > 0 && <Faq />}{data.whatsapp && <Rsvp />}</main>
      <footer>
        <div>
          <Item as="h2">{couple}</Item>
          <ItemRule />
          <Item as="p" className="eyebrow">{data.closing}</Item>
          {data.email && <><p className="eyebrow">For any questions, please get in touch</p><a href={`mailto:${data.email}`}>{data.email}</a></>}
        </div>
        {data.instagram && (
          <a className="credit" href={`https://www.instagram.com/${data.instagram}/`} target="_blank" rel="noreferrer" aria-label={`Invitation designed by ${data.instagram} on Instagram`}>
            <span>Invitation by</span>
            <Icon d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM17.2 6.800h.01" />
            <span>@{data.instagram}</span>
          </a>
        )}
      </footer>
    </>
  )
}
