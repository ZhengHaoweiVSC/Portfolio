import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight } from '@phosphor-icons/react/ArrowUpRight'
import { GithubLogo } from '@phosphor-icons/react/GithubLogo'
import { ArrowLeft } from '@phosphor-icons/react/ArrowLeft'
import { Circle } from '@phosphor-icons/react/Circle'
import { mountScene } from './scene/controller'
import { cycle, units } from './scene/orbit'
import profile from './portfolio/profile.json'
import experience from './portfolio/experience.html?raw'
import moon from './portfolio/moon.html?raw'
import projects from './portfolio/projects.html?raw'

const sections = [
  { label: 'Experience', html: experience },
  { label: 'Projects', html: projects },
  { label: 'Moon · How I built this site', html: moon },
]

function Countdown() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    let id
    function tick() {
      const time=Date.now()
      setNow(time)
      id=setTimeout(tick, 1000-time%1000+5)
    }
    const sync=()=>{ clearTimeout(id); tick() }
    document.addEventListener('visibilitychange',sync)
    tick()
    return () => {
      clearTimeout(id)
      document.removeEventListener('visibilitychange',sync)
    }
  }, [])
  const { left, end } = cycle(now, matchMedia('(prefers-reduced-motion: reduce)').matches)
  const clock = units(left)
  return (
    <div className="countdown" role="timer" title={new Date(end).toUTCString()}>
      <p className="eyebrow"><Circle size={7} weight="fill" aria-hidden="true"/>Time to impact</p>
      <div className="timer">
        {Object.entries(clock).map(([unit,value]) => (
          <span key={unit} data-unit={unit}>{value}<small>{unit}</small></span>
        ))}
      </div>
    </div>
  )
}

function Inspection({ index, onClose, memory }) {
  const dialog = useRef(null)
  const identity = <div className="identity">
    <h2>{profile.name}</h2>
    <p>{profile.bio}</p>
  </div>
  useLayoutEffect(() => {
    const panel = dialog.current
    const scroller = panel.querySelector('.scroll')
    const details = [...scroller.querySelectorAll('details')]
    const saved = memory.current[index]
    panel.showModal()
    if (saved) {
      details.forEach((row,i) => { row.open = saved.expanded[i] })
      scroller.scrollTop = saved.scroll
    }
    return () => {
      memory.current[index] = { scroll:scroller.scrollTop, expanded:details.map(row=>row.open) }
      panel.close()
    }
  }, [memory,index])
  return (
    <dialog className={index===0 ? "right" : "left"} ref={dialog} aria-label={sections[index].label}
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === dialog.current) onClose() }}>
      {index !== 2 && identity}
      <div className="reader">
        <nav>
          <button onClick={onClose} autoFocus><ArrowLeft aria-hidden="true"/>Return to orbit</button>
          <a href={profile.github} target="_blank" rel="noopener"><GithubLogo weight="fill" aria-hidden="true"/>GitHub<ArrowUpRight aria-hidden="true"/></a>
        </nav>
        <div className="scroll" tabIndex="0" role="region" aria-label={sections[index].label}>
          {index === 0 && identity}
          {/* Trusted, versioned HTML fragments only. */}
          <div dangerouslySetInnerHTML={{ __html: sections[index].html }} />
        </div>
      </div>
    </dialog>
  )
}

export function App() {
  const stage = useRef(null)
  const memory = useRef([])
  const [active, setActive] = useState(null)
  const [closing, setClosing] = useState(false)
  useEffect(() => mountScene(stage.current), [])
  useLayoutEffect(() => {
    if (!closing) return
    // Keep the modal and its focus trap until the fade ends. Reduced motion
    // has no transitions, so focus returns immediately in that case.
    const panel = stage.current.querySelector('dialog')
    const fades = panel.getAnimations().map(animation => animation.finished)
    Promise.allSettled(fades).then(() => {
      setActive(null)
      setClosing(false)
    })
  }, [closing])
  return (
    <main ref={stage} data-inspect={closing ? null : active}>
      <canvas className="space" aria-hidden="true"/>
      <canvas className="debris" hidden aria-hidden="true"/>
      <header>
        <div>
          <h1>{profile.name}</h1>
          <a className="email" href={'mailto:' + profile.email}>{profile.email}</a>
        </div>
        <Countdown/>
      </header>
      {sections.map(({ label },i) => (
        <button key={label} className={'globe globe-' + i} onClick={e => { e.currentTarget.focus({preventScroll:true}); setActive(i) }}
          aria-haspopup="dialog" aria-label={label} aria-describedby="keys">
          {i===2 ? <span className="lunar-caption">Build log <ArrowUpRight aria-hidden="true"/></span> :
          <span className="callout">
            <span className="section-name">{label}<ArrowUpRight weight="regular" aria-hidden="true"/></span>
            <span className="leader"><Circle weight="fill" aria-hidden="true"/></span>
          </span>}
        </button>
      ))}
      <p className="sr" id="keys">Use the arrow keys to rotate. Press Enter to inspect. Escape returns to orbit.</p>
      {active!==null && <Inspection memory={memory} index={active} onClose={() => setClosing(true)} />}
    </main>
  )
}
