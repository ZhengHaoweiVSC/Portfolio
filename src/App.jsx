import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight } from '@phosphor-icons/react/ArrowUpRight'
import { Record } from '@phosphor-icons/react/Record'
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
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [])
  const { left, end } = cycle(now, matchMedia('(prefers-reduced-motion: reduce)').matches)
  const clock = units(left)
  return (
    <div className="countdown" role="timer" title={new Date(end).toUTCString()}>
      <p className="eyebrow"><Circle size={7} weight="fill"/>{left ? 'Time to impact' : 'Impact'}</p>
      <div className="timer">
        {clock.map((value,i) => (
          <span key={i}>{value}<small>{'dhms'[i]}</small></span>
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
    <dialog className={index ? "left" : "right"} ref={dialog} aria-label={sections[index].label} onCancel={onClose}
      onClick={event => { if (event.target === dialog.current) onClose() }}>
      {index !== 2 && identity}
      <div className="reader">
        <nav>
          <button onClick={onClose} autoFocus><ArrowLeft/>Return to orbit</button>
          <a href={profile.github} target="_blank" rel="noopener"><GithubLogo weight="fill"/>GitHub<ArrowUpRight/></a>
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
  useEffect(() => mountScene(stage.current), [])
  return (
    <main ref={stage} data-inspect={active}>
      <canvas className="space" aria-hidden="true"/>
      <canvas className="debris" hidden aria-hidden="true"/>
      <header>
        <h1>{profile.name}</h1>
        <Countdown/>
      </header>
      {sections.map(({ label },i) => (
        <button key={label} className={'globe globe-' + i} onClick={e => { e.currentTarget.focus({preventScroll:true}); setActive(i) }}
          aria-haspopup="dialog" aria-label={label} aria-describedby="keys">
          {i===2 ? <span className="lunar-caption">Build log <ArrowUpRight/></span> :
          <span className="callout">
            <span className="caption">
              <span className="eyebrow">Earth 0{i+1}</span>
              <span className="section-name">{label}<ArrowUpRight weight="regular"/></span>
            </span>
            <span className="leader"><Record weight="duotone"/></span>
          </span>}
        </button>
      ))}
      <p className="sr" id="keys">Use the arrow keys to rotate. Press Enter to inspect. Escape returns to orbit.</p>
      {active!==null && <Inspection memory={memory} index={active} onClose={() => setActive(null)} />}
    </main>
  )
}
