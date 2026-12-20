import React, { useState, useEffect, useMemo, Suspense } from 'react'
import { lazyWithStaleRetry } from '../utils/lazyStaleRetry'
const Silk = lazyWithStaleRetry(() => import('../Silk'))
import SpecularButton from '../SpecularButton'
import MorphText from './MorphText'
import LiveYearNumber from './LiveYearNumber'
import LiquidMetalButton from './LiquidMetalButton'
import UrgencyConsole from './UrgencyConsole'
import AppFooter from './AppFooter'
import { DAY, getISTDate, getYearData } from '../utils/dateUtils'

export function LandingPage({ onGetStarted, onSignIn, serverSprint }) {
  const [mockNow, setMockNow] = useState(getISTDate())

  useEffect(() => {
    const timer = setInterval(() => {
      setMockNow(getISTDate())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const yearData = useMemo(() => {
    if (serverSprint) {
      const startTs = Date.UTC(serverSprint.year, 0, 1, 0, 0, 0) - (5.5 * 3600 * 1000)
      const elapsed = Math.max(0, mockNow.getTime() - startTs)
      // Live fraction (full precision) so the 6-decimal readout visibly ticks
      // with the clock; the backend snapshot is rounded to 2 decimals and static.
      const livePercentage = Math.min(100, Math.max(0, (elapsed / (serverSprint.days_in_year * DAY)) * 100))
      return {
        year: serverSprint.year,
        total: serverSprint.days_in_year,
        elapsed,
        percentage: livePercentage,
        sprint: serverSprint.sprint_number,
        sprint_number: serverSprint.sprint_number,
        sprint_start: serverSprint.sprint_start,
        sprint_end: serverSprint.sprint_end,
        checkpointEnd: new Date(serverSprint.sprint_end),
        sprintStart: new Date(serverSprint.sprint_start),
      }
    }
    return getYearData(mockNow)
  }, [serverSprint, mockNow])

  const day = Math.floor(yearData.elapsed / DAY) + 1
  const start = yearData.sprintStart || new Date(yearData.checkpointEnd.getTime() - (yearData.total * DAY / 100))
  const sprintEnd = yearData.checkpointEnd
  const nextSprintMs = Math.max(0, sprintEnd.getTime() - mockNow.getTime())
  const secondsLeft = Math.floor(nextSprintMs / 1000)
  const daysLeft = Math.floor(secondsLeft / 86400)
  const hoursLeft = Math.floor((secondsLeft % 86400) / 3600)
  const minutesLeft = Math.floor((secondsLeft % 3600) / 60)
  const secsLeft = secondsLeft % 60

  return (
    <div className="landing-page">
      {/* Hero Card */}
      <section className="aurora-hero-wrapper landing-hero">
        <div className="silk-bg-container" aria-hidden="true">
          <Suspense fallback={null}>
            <Silk
              speed={5}
              scale={1}
              color="#366cf3"
              noiseIntensity={1.5}
              rotation={0}
            />
          </Suspense>
        </div>
        <div className="aurora-content">
          <div className="aurora-text-group">
            <h1 className="h1-scalingSize">
              <span className="hero-heading-intro">Make this</span>
              <span className="hero-heading-finish"><MorphText /><span>count.</span></span>
            </h1>
            <p className="billboard-subtitle" style={{ color: '#fff', opacity: 0.82, margin: '16px 0 0', maxWidth: '640px', lineHeight: 1.55 }}>
              Get 1% better every day. Set small goals, stay consistent, and see how far you can go.
            </p>
          </div>
          
          <div className="aurora-action-group" style={{ flexShrink: 0 }}>
            <LiquidMetalButton size="lg" onClick={onGetStarted}>
              <span className="start-sprint-btn-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '20px', fontSize: '20px', fontWeight: '600' }}>
                Start Your First Sprint
                <span className="start-sprint-btn-arrow" style={{
                  borderRadius: '9999px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#242721',
                  width: '40px',
                  height: '40px',
                  color: '#c9f36a',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)',
                  fontSize: '22px',
                  lineHeight: 1
                }}>→</span>
              </span>
            </LiquidMetalButton>
          </div>
        </div>
      </section>

      {/* Compounding Visual Banner */}
      <section className="compounding-banner-visual card landing-compounding-banner">
        <div className="compounding-watermark">COMPOUNDING</div>
        <div className="compounding-glow"></div>
        <div className="compounding-banner-inner">
          <div className="compounding-visuals-left">
            <div className="compounding-eq-row">
              <span className="eq-term font-instrument-italic">1 Sprint</span>
              <span className="eq-operator">=</span>
              <span className="eq-result color-lime">1% of Year</span>
            </div>
            <div className="compounding-eq-row">
              <span className="eq-term font-instrument-italic">1 Sprint</span>
              <span className="eq-operator">=</span>
              <span className="eq-result color-lime">3.6 Days</span>
            </div>
          </div>
          <div className="compounding-actions-right">
            <p className="compounding-cta-text">
              Break your annual goals down into bite-sized 3.6-day active sprint directives. Track progress, rollover leftovers, and build unstoppable momentum.
            </p>
            <SpecularButton
              size="lg"
              radius={9999}
              tint="#ffffff"
              tintOpacity={0}
              blur={0}
              textColor="#f5f5f5"
              lineColor="#ffffff"
              baseColor="#525252"
              intensity={1}
              shineSize={10}
              shineFade={40}
              thickness={1}
              speed={0.35}
              followMouse
              proximity={250}
              autoAnimate={false}
              onClick={onGetStarted}
            >
              Start Your Journey
            </SpecularButton>
          </div>
        </div>
      </section>

      {/* Temporal Urgency Console */}
      <UrgencyConsole data={{ ...yearData, day }} now={mockNow} />

      {/* Landing Page Features Grid (Visualizing the experience) */}
      <section className="landing-features-grid">
        <article className="card landing-feature-card">
          <h3>1. 3.6-Day Sprints</h3>
          <p className="feature-desc">Stop looking at overwhelming annual resolutions. Focus purely on what you can achieve in the next 86 hours. Repeat 100 times.</p>
        </article>
        
        <article className="card landing-feature-card">
          <h3>2. Automatic Rollovers</h3>
          <p className="feature-desc">Any incomplete directives automatically rollover to the next sprint boundary. Keep your record clear, learn, and adapt dynamically.</p>
        </article>

        <article className="card landing-feature-card">
          <h3>3. Compounding Analytics</h3>
          <p className="feature-desc">Visualize your progress with live sub-second counters, historical timelines, and customizable profiles to showcase your consistency.</p>
        </article>
      </section>

      {/* Call to action footer */}
      <footer className="landing-footer">
        <div className="profile-brand-header-row">
          <div className="profile-brand-logo-wrap">
            <img src="/favicon.ico" alt="OnePercentGoal" className="profile-brand-logo-img" />
          </div>
          <span className="profile-brand-title">OnePercentGoal</span>
        </div>
        <p className="landing-footer-quote">Make every 1% count.</p>
        <SpecularButton
          size="md"
          radius={9999}
          tint="#ffffff"
          tintOpacity={0}
          blur={0}
          textColor="#f5f5f5"
          lineColor="#ffffff"
          baseColor="#525252"
          intensity={1}
          shineSize={10}
          shineFade={40}
          thickness={1}
          speed={0.35}
          followMouse
          proximity={250}
          autoAnimate={false}
          onClick={onGetStarted}
        >
          Initialize Your Console
        </SpecularButton>
      </footer>
      <AppFooter year={2026} />
    </div>
  )
}

export default LandingPage
