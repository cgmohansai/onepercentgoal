import React, { useEffect, useRef, useState } from 'react'

const STEPS = [
  { page: 'Overview', target: '.aurora-quick-widget', title: 'Your sprint at a glance', text: 'See your current sprint and what is left to do. The plus button is a quick way to add a goal.' },
  { page: 'Goals', target: '.goals-page-custom .goals-title-action-row', title: 'Set a sprint goal', text: 'Choose Create Sprint Goal to add a small target. Update its progress as you work, then mark it complete.' },
  { page: 'Rote', target: '.rote-page-custom .goals-title-action-row', title: 'Make room for routines', text: 'Use Add Routine Rote for recurring tasks. Check them off each day or pass them to tomorrow.' },
  { page: 'Notes', target: '.notes-page-custom .goals-title-action-row', title: 'Keep your notes together', text: 'Create a private note here. You can also link notes to goals and routines.' },
  { page: 'Timeline', target: '.timeline-page-custom .timeline-page-header', title: 'Look back at your sprints', text: 'Explore the timeline to see past sprints and open a sprint for its details.' },
  { page: 'Profile', target: '.profile-action-btns', title: 'Make it yours', text: 'Edit your profile and share your progress. You can return to this guide from your profile whenever you need it.' },
]

export function OnboardingModal({ onClose, setActive }) {
  const [index, setIndex] = useState(0)
  const [rect, setRect] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const cardRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const step = STEPS[index]

  useEffect(() => {
    setActive(step.page)
    setRect(null)
    let frame = 0
    let scrolled = false
    let stopped = false
    const update = () => {
      if (stopped) return
      setDialogOpen(Boolean(document.querySelector('.modal-backdrop')))
      const target = document.querySelector(step.target)
      if (!target) return
      if (!scrolled) {
        scrolled = true
        target.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' })
      }
      const box = target.getBoundingClientRect()
      if (!box.width || !box.height) return
      const next = { top: box.top, left: box.left, width: box.width, height: box.height }
      setRect(previous => previous && Object.keys(next).every(key => Math.abs(previous[key] - next[key]) < 1) ? previous : next)
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true })
    window.addEventListener('resize', schedule)
    document.addEventListener('scroll', schedule, true)
    const timer = setTimeout(schedule, 200)
    schedule()
    return () => {
      stopped = true
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', schedule)
      document.removeEventListener('scroll', schedule, true)
    }
  }, [index, setActive, step.page, step.target])

  useEffect(() => {
    cardRef.current?.focus()
    const onKeyDown = event => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const cardOnTop = rect && rect.top + rect.height / 2 > window.innerHeight * 0.6
  if (dialogOpen) return null
  return (
    <div className="tour-layer">
      {rect && <div className="tour-highlight" aria-hidden="true" style={{ top: rect.top - 6, left: rect.left - 6, width: rect.width + 12, height: rect.height + 12 }} />}
      <section ref={cardRef} tabIndex={-1} className={`tour-card${cardOnTop ? ' tour-card-top' : ''}`} role="dialog" aria-label="Getting started guide" aria-describedby="tour-description">
        <div className="tour-topline">
          <span>GETTING STARTED · {index + 1} / {STEPS.length}</span>
          <button type="button" className="tour-skip" onClick={onClose}>Skip tour</button>
        </div>
        <h2>{step.title}</h2>
        <p id="tour-description" aria-live="polite">{step.text}</p>
        <div className="tour-actions">
          {index > 0 && <button type="button" className="tour-back" onClick={() => setIndex(index - 1)}>Back</button>}
          <button type="button" className="tour-next" onClick={() => index === STEPS.length - 1 ? onClose() : setIndex(index + 1)}>
            {index === STEPS.length - 1 ? 'Finish tour' : `Next: ${STEPS[index + 1].page}`}
          </button>
        </div>
      </section>
    </div>
  )
}

export default OnboardingModal
