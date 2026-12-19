import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { IncidentScene } from './components/IncidentScene'
import { useSimulationStore } from './state/simulationStore'
import {
  readTrainingData,
  writeTrainingData,
  type ExerciseMode,
  type ExerciseRecord,
  type GuidanceReference,
  type TrainingData,
} from './training/trainingData'
import { parseLocalCommand } from './training/localCommandParser'
import type { SimulationSpeed } from './simulation/IncidentSimulation'
import './App.css'

type Section = 'overview' | 'exercises' | 'skills' | 'sandbox' | 'guidance' | 'development' | 'settings' | 'exercise'

interface ActiveExercise {
  title: string
  mode: ExerciseMode
  learningFocus: string
  startedAt: string
}

const navigation: { id: Section; label: string; icon: string }[] = [
  { id: 'overview', label: 'My Overview', icon: '⌂' },
  { id: 'exercises', label: 'Incident Exercises', icon: '◫' },
  { id: 'skills', label: 'Command Skills', icon: '◎' },
  { id: 'sandbox', label: 'Tactical Sandbox', icon: '⌖' },
  { id: 'guidance', label: 'Knowledge & Guidance', icon: '▤' },
  { id: 'development', label: 'My Development', icon: '↗' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
]

const focusOptions = [
  'Situational awareness',
  'Information gathering',
  'Communication',
  'Delegation',
  'Resource management',
  'Review and adaptation',
  'Reflective practice',
]

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainder = Math.floor(seconds % 60)
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value))
}

function parseSimulationSpeed(value: string): SimulationSpeed | null {
  const speed = Number(value)
  return speed === 1 || speed === 2 || speed === 4 ? speed : null
}

function pageTitle(section: Section) {
  return navigation.find((item) => item.id === section)?.label ?? 'My Overview'
}

function App() {
  const snapshot = useSimulationStore((state) => state.snapshot)
  const advance = useSimulationStore((state) => state.advance)
  const dispatch = useSimulationStore((state) => state.dispatch)
  const [initialLoad] = useState(readTrainingData)
  const [section, setSection] = useState<Section>('overview')
  const [trainingData, setTrainingData] = useState<TrainingData>(initialLoad.data)
  const [storageMessage, setStorageMessage] = useState(initialLoad.error ?? '')
  const [activeExercise, setActiveExercise] = useState<ActiveExercise | null>(null)
  const [isDebrief, setIsDebrief] = useState(false)
  const [reflectionSubmitted, setReflectionSubmitted] = useState(false)
  const [debriefError, setDebriefError] = useState('')
  const [reflection, setReflection] = useState('')
  const [alternativeApproach, setAlternativeApproach] = useState('')
  const [developmentTheme, setDevelopmentTheme] = useState(focusOptions[0])
  const [rationale, setRationale] = useState('')
  const [decisionNotes, setDecisionNotes] = useState<ExerciseRecord['decisions']>([])
  const [command, setCommand] = useState('')
  const [commandError, setCommandError] = useState('')
  const [referenceTitle, setReferenceTitle] = useState('')
  const [referenceUrl, setReferenceUrl] = useState('')
  const [referenceError, setReferenceError] = useState('')
  const [lastSavedRecordId, setLastSavedRecordId] = useState<string | null>(null)
  const previousFrame = useRef<number | null>(null)

  const persistTrainingData = (nextData: TrainingData) => {
    if (initialLoad.error) {
      setStorageMessage(`${initialLoad.error} Saving is disabled to avoid replacing unreadable data.`)
      return false
    }
    const error = writeTrainingData(nextData)
    if (error) {
      setStorageMessage(error)
      return false
    }
    setTrainingData(nextData)
    setStorageMessage('')
    return true
  }

  useEffect(() => {
    if (section !== 'exercise' || !activeExercise || isDebrief) {
      previousFrame.current = null
      return
    }

    let frameId = 0
    const frame = (timestamp: number) => {
      if (previousFrame.current !== null) advance((timestamp - previousFrame.current) / 1000)
      previousFrame.current = timestamp
      frameId = window.requestAnimationFrame(frame)
    }
    frameId = window.requestAnimationFrame(frame)
    return () => {
      window.cancelAnimationFrame(frameId)
      previousFrame.current = null
    }
  }, [activeExercise, advance, isDebrief, section])

  const startExercise = (title: string, mode: ExerciseMode, learningFocus: string) => {
    setIsDebrief(false)
    setReflectionSubmitted(false)
    setDebriefError('')
    setReflection('')
    setAlternativeApproach('')
    setRationale('')
    setDecisionNotes([])
    setLastSavedRecordId(null)
    setCommand('')
    setCommandError('')
    setActiveExercise({ title, mode, learningFocus, startedAt: new Date().toISOString() })
    dispatch({ type: 'reset' })
    dispatch({ type: 'set_speed', speed: trainingData.defaultSpeed })
    setSection('exercise')
  }

  const runCommand = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsed = parseLocalCommand(command)
    if (parsed) {
      dispatch(parsed)
      setCommandError('')
      setCommand('')
      return
    }
    setCommandError('This local exercise recognises “deploy hose reel” and “request crew report”. Other instructions are not yet implemented.')
  }

  const recordRationale = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = rationale.trim()
    if (!trimmed) return
    setDecisionNotes((notes) => [...notes, { timeSeconds: snapshot.elapsedSeconds, rationale: trimmed }])
    setRationale('')
  }

  const finishExercise = () => {
    dispatch({ type: 'pause' })
    setIsDebrief(true)
    setReflectionSubmitted(false)
    setDebriefError('')
    setReflection('')
    setAlternativeApproach('')
    setSection('exercise')
  }

  const saveExerciseRecord = () => {
    if (!activeExercise || !reflectionSubmitted) return
    const record: ExerciseRecord = {
      id: `${Date.now()}`,
      completedAt: new Date().toISOString(),
      title: activeExercise.title,
      mode: activeExercise.mode,
      durationSeconds: snapshot.elapsedSeconds,
      learningFocus: activeExercise.learningFocus,
      reflection: reflection.trim(),
      alternativeApproach: alternativeApproach.trim(),
      developmentTheme,
      decisions: decisionNotes,
      communications: snapshot.messages.map((message) => `${formatTime(message.timeSeconds)} · ${message.sender}: ${message.text}`),
    }
    const nextData = { ...trainingData, records: [record, ...trainingData.records] }
    if (persistTrainingData(nextData)) {
      setLastSavedRecordId(record.id)
      setActiveExercise(null)
      setIsDebrief(false)
      setSection('development')
    }
  }

  const continueDebrief = () => {
    if (!reflection.trim()) {
      setDebriefError('Write a short reflection before continuing to the event review.')
      return
    }
    setDebriefError('')
    setReflectionSubmitted(true)
  }

  const addReference = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    let parsedUrl: URL
    try {
      parsedUrl = new URL(referenceUrl.trim())
    } catch {
      setReferenceError('Enter a complete web address beginning with https://.')
      return
    }
    if ((parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') || !referenceTitle.trim()) {
      setReferenceError('Add a title and an HTTP or HTTPS address.')
      return
    }
    const reference: GuidanceReference = {
      id: `${Date.now()}`,
      title: referenceTitle.trim(),
      url: parsedUrl.toString(),
    }
    if (persistTrainingData({ ...trainingData, references: [reference, ...trainingData.references] })) {
      setReferenceTitle('')
      setReferenceUrl('')
      setReferenceError('')
    }
  }

  const changeSpeed = (value: string) => {
    const speed = parseSimulationSpeed(value)
    if (!speed) return
    const nextData = { ...trainingData, defaultSpeed: speed }
    if (persistTrainingData(nextData) && section === 'exercise') {
      dispatch({ type: 'set_speed', speed })
    }
  }

  const deleteReference = (id: string) => {
    persistTrainingData({ ...trainingData, references: trainingData.references.filter((reference) => reference.id !== id) })
  }

  const resumeExercise = () => {
    setIsDebrief(false)
    setSection('exercise')
    dispatch({ type: 'resume' })
  }

  const themes = Array.from(new Set(trainingData.records.map((record) => record.developmentTheme)))
  const latestRecord = trainingData.records[0]

  if (section === 'exercise' && activeExercise && isDebrief) {
    return (
      <main className="training-app">
        <TrainingHeader title="Exercise debrief" onHome={() => setSection('overview')} />
        <div className="debrief-page">
          <div className="page-intro">
            <p className="eyebrow">REFLECTIVE REVIEW · {activeExercise.mode.toUpperCase()}</p>
            <h1>{activeExercise.title}</h1>
            <p>Separate what was observed from what was inferred. The simulation is simplified and this review is not an operational assessment.</p>
          </div>
          <div className="debrief-grid">
            <section className="training-panel reflection-panel">
              <span className="section-kicker">01 / YOUR REFLECTION</span>
              <h2>How did the incident feel from your perspective?</h2>
              <p>What were you trying to achieve? What information influenced your approach? What would you like to explore further?</p>
              <textarea aria-label="Your exercise reflection" value={reflection} onChange={(event) => { setReflection(event.target.value); setDebriefError('') }} placeholder="Write your reflection before reviewing the event record…" />
              <label className="field-label" htmlFor="development-theme">Theme you want to develop</label>
              <select id="development-theme" value={developmentTheme} onChange={(event) => setDevelopmentTheme(event.target.value)}>
                {focusOptions.map((focus) => <option key={focus}>{focus}</option>)}
              </select>
              {debriefError && <p className="form-error" role="alert">{debriefError}</p>}
              {!reflectionSubmitted ? <button type="button" className="primary-button debrief-continue" onClick={continueDebrief}>CONTINUE TO INCIDENT REVIEW ↗</button> : <p className="reflection-confirmed">Reflection recorded for this debrief. Continue with the event record and decision review.</p>}
            </section>
            {reflectionSubmitted ? <>
              <section className="training-panel">
                <span className="section-kicker">02 / INCIDENT RECONSTRUCTION</span>
                <h2>Recorded communications</h2>
                <p>These are the communications produced by this prototype; they are not a complete incident timeline.</p>
                <ol className="debrief-timeline">
                  {snapshot.messages.map((message) => (
                    <li key={message.id}><time>{formatTime(message.timeSeconds)}</time><strong>{message.sender}</strong><span>{message.text}</span></li>
                  ))}
                </ol>
              </section>
              <section className="training-panel">
                <span className="section-kicker">03 / DECISION REVIEW</span>
                <h2>Your recorded rationale</h2>
                {decisionNotes.length ? (
                  <ol className="decision-list">
                    {decisionNotes.map((note, index) => <li key={`${note.timeSeconds}-${index}`}><time>{formatTime(note.timeSeconds)}</time><p>{note.rationale}</p></li>)}
                  </ol>
                ) : <p className="muted-copy">No decision rationale was recorded during this exercise.</p>}
                <label className="field-label" htmlFor="alternative-approach">Alternative approaches to reflect on</label>
                <textarea id="alternative-approach" value={alternativeApproach} onChange={(event) => setAlternativeApproach(event.target.value)} placeholder="What other options might have been available with the information you had?" />
              </section>
              <section className="training-panel debrief-caveat">
                <span className="section-kicker">04 / MODEL LIMITATIONS</span>
                <h2>Review the evidence, not just the outcome</h2>
                <p>The prototype records instructions, crew messages, elapsed time, and your notes. It does not evaluate command competence, validate tactics, or model all operational risks. A simulated result is not proof that a decision was right or wrong.</p>
                <div className="debrief-summary"><span>EXERCISE DURATION</span><strong>{formatTime(snapshot.elapsedSeconds)}</strong><span>LEARNING FOCUS</span><strong>{activeExercise.learningFocus}</strong></div>
              </section>
            </> : <section className="training-panel debrief-locked"><span className="section-kicker">NEXT / INCIDENT RECONSTRUCTION</span><h2>First, reflect on your own experience.</h2><p>The recorded communications and decision review will appear after you have written your initial reflection.</p></section>}
          </div>
          {storageMessage && <p className="storage-message" role="alert">{storageMessage}</p>}
          <div className="debrief-actions">
            <button type="button" className="secondary-button" onClick={resumeExercise}>Return to exercise</button>
            <button type="button" className="primary-button" onClick={saveExerciseRecord} disabled={!reflectionSubmitted}>Save reflection and finish</button>
          </div>
        </div>
      </main>
    )
  }

  if (section === 'exercise' && activeExercise) {
    return (
      <main className="app-shell exercise-shell">
        <header className="topbar exercise-topbar">
          <button type="button" className="back-to-suite" onClick={() => setSection('overview')}>← TRAINING SUITE</button>
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">IC</div>
            <div><p className="eyebrow">INCIDENT EXERCISE · {activeExercise.mode.toUpperCase()}</p><h1>{activeExercise.title}</h1></div>
          </div>
          <div className="incident-meta">
            <span className={`live-indicator${snapshot.paused ? ' paused' : ''}`}><i /> EXERCISE {snapshot.paused ? 'PAUSED' : 'LIVE'}</span>
            <span className="meta-divider" /><span>WILLOW ROAD, NORTHFIELD</span>
          </div>
          <div className="clock-block"><span className="eyebrow">ELAPSED</span><strong>{formatTime(snapshot.elapsedSeconds)}</strong></div>
        </header>

        <section className="workspace">
          <div className="scene-column">
            <div className="scene-frame">
              <IncidentScene />
              <div className="scene-overlay scene-location"><span className="status-dot" /><div><strong>WILLOW ROAD</strong><span>Residential area · Northfield</span></div></div>
              <div className="scene-overlay scene-controls"><span>DRAG TO ORBIT</span><span className="control-separator">·</span><span>SCROLL TO ZOOM</span></div>
              <div className="scene-overlay north-marker" aria-label="North"><span>N</span><i /></div>
              <div className="scene-overlay scene-caption"><span className="caption-dot" /><span>VIEWPOINT · INCIDENT GROUND</span></div>
            </div>
            <div className="command-bar">
              <div className="command-label"><span className="command-icon">⌘</span><div><strong>COMMUNICATE</strong><span>Local typed command prototype</span></div></div>
              <form onSubmit={runCommand} className="command-form">
                <input aria-label="Incident command" value={command} onChange={(event) => setCommand(event.target.value)} placeholder="Try “deploy hose reel” or “request crew report”" />
                <button type="submit">SEND <span>↗</span></button>
              </form>
              {commandError && <p className="command-error" role="alert">{commandError}</p>}
            </div>
            <div className="quick-actions" aria-label="Quick commands">
              <button type="button" onClick={() => dispatch({ type: 'start_hose_attack' })}><span className="action-symbol">↗</span>Deploy hose reel</button>
              <button type="button" onClick={() => dispatch({ type: 'request_status' })}><span className="action-symbol">≋</span>Request crew report</button>
              <span className="action-note">External AI and voice are not enabled.</span>
              <button type="button" className="finish-exercise-button" onClick={finishExercise}>End exercise &amp; reflect</button>
            </div>
          </div>
          <aside className="side-panel">
            <section className="panel-section incident-section">
              <div className="section-heading"><span className="section-kicker">EXERCISE FOCUS</span><span className="incident-type">FIRE</span></div>
              <h2>{activeExercise.learningFocus}</h2><p className="incident-subtitle">{activeExercise.mode} · Willow Road residential scenario</p>
              <div className="incident-data"><div><span>TACTICAL MODE</span><strong>Not recorded</strong></div><div><span>COMMAND</span><strong>Incident Commander</strong></div><div><span>INFORMATION</span><strong>Seek and confirm through reports</strong></div></div>
              <div className="status-line"><span className="fire-status" />{snapshot.task?.stage === 'applying' ? 'Water application underway' : snapshot.task?.stage === 'complete' ? snapshot.task.stageLabel : 'Conditions developing'}<span className="status-right">OBSERVED</span></div>
            </section>
            <section className="panel-section resource-section">
              <div className="section-heading"><span className="section-kicker">RESOURCES · SCENARIO FIXTURE</span><button className="text-button" type="button" onClick={() => dispatch({ type: 'request_status' })}>REQUEST UPDATE ↗</button></div>
              <div className="resource-row"><div className="resource-icon">P</div><div className="resource-main"><strong>Northfield 1</strong><span>Water tender · On scene</span></div><span className={`resource-status ${snapshot.task && snapshot.task.stage !== 'complete' ? 'tasked' : 'available'}`}>{snapshot.task ? 'TASKED' : 'AVAILABLE'}</span></div>
              <div className="resource-row"><div className="resource-icon secondary">P</div><div className="resource-main"><strong>Northfield 2</strong><span>Water tender · On scene</span></div><span className="resource-status available">AVAILABLE</span></div>
              <div className="resource-footer"><span>PERSONNEL</span><strong>2 tracked in prototype</strong></div>
            </section>
            <section className="panel-section task-section">
              <div className="section-heading"><span className="section-kicker">TASK PROGRESSION</span><span className="task-count">{snapshot.task ? '01 ACTIVE' : 'NO ACTIVE TASKS'}</span></div>
              {snapshot.task ? <div className="active-task"><div className="task-indicator"><i /></div><div className="task-copy"><strong>{snapshot.task.title}</strong><span>{snapshot.task.stageLabel}</span><div className="task-progress"><i style={{ width: `${Math.round(snapshot.task.progress * 100)}%` }} /></div></div></div> : <p className="empty-state">No crew instruction issued. Choose a command and observe the response.</p>}
            </section>
            <section className="panel-section communications-section">
              <div className="section-heading"><span className="section-kicker">COMMUNICATIONS</span><span className="radio-live"><i /> LIVE</span></div>
              <div className="message-list" aria-live="polite">{snapshot.messages.slice(-5).reverse().map((message) => <article className="message" key={message.id}><div className="message-meta"><strong>{message.sender}</strong><time>{formatTime(message.timeSeconds)}</time></div><p>{message.text}</p></article>)}</div>
            </section>
            <section className="panel-section notebook-section">
              <div className="section-heading"><span className="section-kicker">COMMAND NOTEBOOK</span><span className="task-count">{decisionNotes.length} NOTES</span></div>
              <form onSubmit={recordRationale} className="notebook-form">
                <label htmlFor="decision-rationale">Record the reason for a decision</label>
                <textarea id="decision-rationale" value={rationale} onChange={(event) => setRationale(event.target.value)} placeholder="What information shaped your decision?" />
                <button type="submit" className="text-button">ADD TO EXERCISE RECORD ↗</button>
              </form>
              {decisionNotes.slice(-2).map((note, index) => <p className="notebook-note" key={`${note.timeSeconds}-${index}`}><time>{formatTime(note.timeSeconds)}</time>{note.rationale}</p>)}
            </section>
            <section className="panel-section playback-section">
              <div className="section-heading"><span className="section-kicker">SIMULATION CONTROL</span></div>
              <div className="playback-controls"><button type="button" className="pause-button" onClick={() => dispatch({ type: snapshot.paused ? 'resume' : 'pause' })}>{snapshot.paused ? '▶  RESUME' : 'Ⅱ  PAUSE'}</button><label><span>SPEED</span><select aria-label="Simulation speed" value={snapshot.speed} onChange={(event) => { const speed = parseSimulationSpeed(event.target.value); if (speed) dispatch({ type: 'set_speed', speed }) }}><option value={1}>1×</option><option value={2}>2×</option><option value={4}>4×</option></select></label></div>
            </section>
          </aside>
        </section>
        <footer className="bottom-bar"><span><i className="footer-dot" /> TRAINING PROTOTYPE</span><span>SIMPLIFIED EDUCATIONAL MODEL · NOT OPERATIONAL GUIDANCE</span><span>LOCAL EXERCISE <i className="local-indicator" /></span></footer>
      </main>
    )
  }

  return (
    <main className="training-app">
      <aside className="suite-sidebar">
        <button type="button" className="suite-brand" onClick={() => setSection('overview')}><span className="brand-mark">IC</span><span><strong>COMMAND</strong><small>TRAINING SUITE</small></span></button>
        <span className="nav-caption">YOUR WORKSPACE</span>
        <nav className="suite-nav" aria-label="Training suite">
          {navigation.map((item) => <button key={item.id} type="button" className={section === item.id ? 'selected' : ''} onClick={() => setSection(item.id)}><span className="nav-icon">{item.icon}</span>{item.label}</button>)}
        </nav>
        <div className="sidebar-note"><span className="sidebar-note-dot" /><p>Personal learning space</p><small>Not an accredited assessment system</small></div>
      </aside>
      <section className="suite-main">
        <header className="suite-topbar">
          <div><span className="eyebrow">INCIDENT COMMAND · PERSONAL TRAINING</span><h1>{pageTitle(section)}</h1></div>
          <div className="topbar-tools">{activeExercise && <button type="button" className="resume-chip" onClick={resumeExercise}>CONTINUE EXERCISE <span>↗</span></button>}<span className="local-chip"><i /> SAVED ON THIS DEVICE</span></div>
        </header>
        {storageMessage && <div className="storage-message suite-storage-message" role="alert">{storageMessage}</div>}
        <div className="suite-content">
          {section === 'overview' && <OverviewPage records={trainingData.records} latestRecord={latestRecord} activeExercise={activeExercise} onStart={startExercise} onNavigate={setSection} />}
          {section === 'exercises' && <ExercisesPage onStart={startExercise} />}
          {section === 'skills' && <SkillsPage onStart={startExercise} />}
          {section === 'sandbox' && <SandboxPage onStart={startExercise} />}
          {section === 'guidance' && <GuidancePage references={trainingData.references} title={referenceTitle} url={referenceUrl} error={referenceError} onTitle={setReferenceTitle} onUrl={setReferenceUrl} onAdd={addReference} onDelete={deleteReference} />}
          {section === 'development' && <DevelopmentPage records={trainingData.records} themes={themes} lastSavedRecordId={lastSavedRecordId} onStart={startExercise} />}
          {section === 'settings' && <SettingsPage speed={trainingData.defaultSpeed} onSpeedChange={changeSpeed} />}
        </div>
        <footer className="suite-footer"><span>SIMPLIFIED EDUCATIONAL MODEL · NOT OPERATIONAL GUIDANCE</span><span>Local-first · no paid AI service required</span></footer>
      </section>
    </main>
  )
}

function TrainingHeader({ title, onHome }: { title: string; onHome: () => void }) {
  return <header className="debrief-topbar"><button type="button" className="back-to-suite" onClick={onHome}>← TRAINING SUITE</button><span className="eyebrow">{title.toUpperCase()}</span></header>
}

function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return <div className="page-intro"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2>{children && <p>{children}</p>}</div>
}

function OverviewPage({
  records,
  latestRecord,
  activeExercise,
  onStart,
  onNavigate,
}: {
  records: ExerciseRecord[]
  latestRecord?: ExerciseRecord
  activeExercise: ActiveExercise | null
  onStart: (title: string, mode: ExerciseMode, focus: string) => void
  onNavigate: (section: Section) => void
}) {
  return (
    <div className="overview-page">
      <section className="welcome-row">
        <div><p className="eyebrow">YOUR COMMAND PRACTICE</p><h2>Build your confidence through reflection.</h2><p>Practise decisions in a developing incident, then review what you knew and why you acted.</p></div>
        <div className="welcome-mark" aria-hidden="true">IC<span>·</span></div>
      </section>
      <div className="overview-actions">
        {activeExercise ? <button type="button" className="continue-card" onClick={() => onNavigate('exercise')}><span className="action-overline">IN PROGRESS · {activeExercise.mode.toUpperCase()}</span><strong>Continue {activeExercise.title}</strong><span>{activeExercise.learningFocus} <b>↗</b></span></button> : <button type="button" className="continue-card" onClick={() => onStart('Willow Road · Initial command', 'Quick', 'Initial information and situational awareness')}><span className="action-overline">QUICK EXERCISE · ABOUT 5–10 MIN</span><strong>Start an exercise</strong><span>Begin with an incomplete incident picture <b>↗</b></span></button>}
        <button type="button" className="overview-secondary" onClick={() => onNavigate('exercises')}><span className="secondary-icon">◫</span><strong>Browse incident exercises</strong><span>Explore the available scenario</span><b>→</b></button>
      </div>
      <div className="overview-columns">
        <section className="content-block">
          <div className="block-heading"><div><p className="eyebrow">PRACTISE</p><h3>Choose a way to train</h3></div><button type="button" className="subtle-link" onClick={() => onNavigate('skills')}>COMMAND SKILLS ↗</button></div>
          <div className="practice-list">
            <button type="button" onClick={() => onStart('Willow Road · Full incident', 'Full', 'Situational awareness and review')}><span className="practice-number">01</span><span><strong>Full incident exercise</strong><small>Command a developing residential fire scenario</small></span><span className="practice-duration">20–45 MIN</span><b>↗</b></button>
            <button type="button" onClick={() => onNavigate('sandbox')}><span className="practice-number">02</span><span><strong>Tactical sandbox</strong><small>Explore a decision and compare your reflections</small></span><span className="practice-duration">OPEN</span><b>↗</b></button>
          </div>
        </section>
        <section className="content-block activity-block">
          <div className="block-heading"><div><p className="eyebrow">YOUR PRACTICE</p><h3>Recent activity</h3></div><button type="button" className="subtle-link" onClick={() => onNavigate('development')}>VIEW HISTORY ↗</button></div>
          {latestRecord ? <button type="button" className="recent-item" onClick={() => onNavigate('development')}><span className="recent-date">{formatDate(latestRecord.completedAt)}</span><strong>{latestRecord.title}</strong><span>{latestRecord.mode} · {latestRecord.learningFocus}</span><b>→</b></button> : <div className="empty-activity"><span>01</span><p>Your completed exercise reflections will appear here.</p><button type="button" className="subtle-link" onClick={() => onStart('Willow Road · Initial command', 'Quick', 'Initial information and situational awareness')}>START YOUR FIRST EXERCISE ↗</button></div>}
          <div className="activity-count"><span>EXERCISES RECORDED</span><strong>{records.length}</strong></div>
        </section>
      </div>
      <div className="overview-bottom">
        <section className="learning-prompt"><span className="prompt-mark">↗</span><div><p className="eyebrow">A REFLECTIVE PRACTICE</p><h3>Review the decision, not just the outcome.</h3><p>Record the information you had and the rationale behind your choices. This prototype does not score competence.</p></div></section>
        <button type="button" className="guidance-shortcut" onClick={() => onNavigate('guidance')}><span className="eyebrow">YOUR MATERIALS</span><strong>Keep supplied guidance close</strong><span>Add links to your own approved reference material ↗</span></button>
      </div>
      <button type="button" className="development-priority" onClick={() => onStart(`Follow-up practice · ${latestRecord?.developmentTheme ?? 'initial command'}`, 'Quick', latestRecord?.developmentTheme ?? 'Initial information and situational awareness')}>
        <span><span className="eyebrow">SUGGESTED FOLLOW-UP · SELF-IDENTIFIED</span><strong>{latestRecord ? `Practise ${latestRecord.developmentTheme.toLowerCase()}` : 'Choose a focus after your first exercise'}</strong><small>{latestRecord ? `Suggested because you selected “${latestRecord.developmentTheme}” as a development theme in your last reflection.` : 'Complete a short exercise and select a development theme that matters to you.'}</small></span>
        <b>{latestRecord ? 'START FOLLOW-UP ↗' : 'START FIRST EXERCISE ↗'}</b>
      </button>
    </div>
  )
}

function ExercisesPage({ onStart }: { onStart: (title: string, mode: ExerciseMode, focus: string) => void }) {
  return <div className="standard-page"><PageIntro eyebrow="INCIDENT EXERCISES · UK FIRE & RESCUE CONTEXT" title="Practise command in a developing incident.">Choose a mode. The first exercise uses the existing residential fire prototype; its scenario facts and fire behaviour are illustrative, not validated.</PageIntro><div className="exercise-mode-grid"><ExerciseModeCard number="01" title="Quick exercise" duration="5–10 MIN" description="Focus on initial information, communication and early command priorities." onStart={() => onStart('Willow Road · Initial command', 'Quick', 'Initial information and situational awareness')} /><ExerciseModeCard number="02" title="Full incident" duration="20–45 MIN" description="Work through a longer exercise, record decisions and reflect at the end." onStart={() => onStart('Willow Road · Full incident', 'Full', 'Situational awareness and review')} /><ExerciseModeCard number="03" title="Unassisted" duration="SELF-PACED" description="No prompts during the exercise. Review your own notes afterwards." onStart={() => onStart('Willow Road · Unassisted', 'Unassisted', 'Independent command practice')} /></div><p className="model-note">Only the residential fire exercise is currently implemented. Additional incident disciplines and instructor-led adaptation are planned, not available yet.</p></div>
}

function ExerciseModeCard({ number, title, duration, description, onStart }: { number: string; title: string; duration: string; description: string; onStart: () => void }) {
  return <article className="mode-card"><span className="mode-number">{number}</span><span className="mode-duration">{duration}</span><h3>{title}</h3><p>{description}</p><button type="button" className="text-action" onClick={onStart}>START THIS EXERCISE <b>↗</b></button></article>
}

function SkillsPage({ onStart }: { onStart: (title: string, mode: ExerciseMode, focus: string) => void }) {
  return <div className="standard-page"><PageIntro eyebrow="SHORT, FOCUSED PRACTICE" title="Command skills">Each practice is an entry point into the same local incident exercise, framed around a different area for reflection. No competence score is generated.</PageIntro><div className="skills-list">{[['Initial information', 'Separate confirmed facts from assumptions.', 'Information gathering'], ['Briefing and delegation', 'Record what you want to communicate and why.', 'Communication'], ['Review and adaptation', 'Notice developing conditions and reflect on how your plan responds.', 'Review and adaptation']].map(([title, description, focus], index) => <article className="skill-row" key={title}><span className="practice-number">0{index + 1}</span><div><h3>{title}</h3><p>{description}</p></div><button type="button" className="secondary-button" onClick={() => onStart(`Command skill · ${title}`, 'Quick', focus)}>PRACTISE ↗</button></article>)}</div><p className="model-note">These are reflective prompts only. Operational criteria must be based on supplied and appropriately reviewed guidance.</p></div>
}

function SandboxPage({ onStart }: { onStart: (title: string, mode: ExerciseMode, focus: string) => void }) {
  return <div className="standard-page"><PageIntro eyebrow="EXPERIMENT WITHOUT A SCORE" title="Tactical sandbox">Try the current scenario, record your rationale, then start another run with a different approach. Runs are not automatically compared or judged.</PageIntro><section className="sandbox-panel"><div><span className="eyebrow">AVAILABLE SCENARIO</span><h3>Willow Road residential fire</h3><p>Procedural 3D street, two fixed appliances, a small crew task loop and an abstract fire response. Hidden information, branchable events and state comparison are not implemented yet.</p></div><button type="button" className="primary-button" onClick={() => onStart('Willow Road · Tactical sandbox', 'Sandbox', 'Experiment with alternative decisions')}>START SANDBOX ↗</button></section></div>
}

function GuidancePage({ references, title, url, error, onTitle, onUrl, onAdd, onDelete }: { references: GuidanceReference[]; title: string; url: string; error: string; onTitle: (value: string) => void; onUrl: (value: string) => void; onAdd: (event: FormEvent<HTMLFormElement>) => void; onDelete: (id: string) => void }) {
  return <div className="standard-page"><PageIntro eyebrow="USER-SUPPLIED REFERENCES" title="Knowledge & guidance">Save links to guidance and training material you have permission to use. This page does not provide authoritative operational content.</PageIntro><form className="reference-form" onSubmit={onAdd}><label><span>REFERENCE TITLE</span><input value={title} onChange={(event) => onTitle(event.target.value)} placeholder="e.g. Local command training notes" /></label><label><span>WEB ADDRESS</span><input value={url} onChange={(event) => onUrl(event.target.value)} placeholder="https://…" /></label><button type="submit" className="primary-button">SAVE LINK ↗</button></form>{error && <p className="form-error" role="alert">{error}</p>}<section className="reference-list"><h3>Saved references <span>{references.length}</span></h3>{references.length ? references.map((reference) => <article key={reference.id} className="reference-row"><span className="reference-icon">↗</span><div><a href={reference.url} target="_blank" rel="noreferrer">{reference.title}</a><small>{reference.url}</small></div><button type="button" className="remove-link" onClick={() => onDelete(reference.id)} aria-label={`Remove ${reference.title}`}>REMOVE</button></article>) : <p className="muted-copy">No links saved yet. Your references stay in this browser.</p>}</section></div>
}

function DevelopmentPage({ records, themes, lastSavedRecordId, onStart }: { records: ExerciseRecord[]; themes: string[]; lastSavedRecordId: string | null; onStart: (title: string, mode: ExerciseMode, focus: string) => void }) {
  return <div className="standard-page"><PageIntro eyebrow="PRIVATE TO THIS BROWSER" title="My development">Review your reflections and the evidence you chose to record. Themes are self-identified; the platform does not calculate competence or certify operational readiness.</PageIntro><section className="development-summary"><div><span>EXERCISES RECORDED</span><strong>{records.length}</strong></div><div><span>SELF-IDENTIFIED THEMES</span><strong>{themes.length}</strong></div><div><span>STORAGE</span><strong>THIS DEVICE</strong></div></section>{themes.length > 0 && <section className="theme-section"><h3>Your development themes</h3><div className="theme-chips">{themes.map((theme) => <span key={theme}>{theme}</span>)}</div><p>Based on the themes you selected during debrief—not an automated competency judgement.</p></section>}<section className="record-list"><div className="block-heading"><h3>Exercise history</h3><button type="button" className="subtle-link" onClick={() => onStart('Willow Road · Follow-up practice', 'Quick', 'Review and adaptation')}>NEW PRACTICE ↗</button></div>{records.length ? records.map((record) => <article key={record.id} className={`record-card${record.id === lastSavedRecordId ? ' recently-saved' : ''}`}><div className="record-meta"><span>{formatDate(record.completedAt)}</span><span>{record.mode} · {formatTime(record.durationSeconds)}</span></div><h4>{record.title}</h4><p className="record-focus">Learning focus: {record.learningFocus} · Self-identified theme: {record.developmentTheme}</p>  <p className="record-reflection">{record.reflection || 'No reflection text was entered.'}</p>
  {record.alternativeApproach && <p className="record-alternative"><strong>Alternative approach considered:</strong> {record.alternativeApproach}</p>}<details><summary>Review recorded decisions and communications</summary>{record.decisions.length ? <ul>{record.decisions.map((decision, index) => <li key={`${decision.timeSeconds}-${index}`}>{formatTime(decision.timeSeconds)} · {decision.rationale}</li>)}</ul> : <p>No decision rationale was recorded.</p>}<ol>{record.communications.map((line, index) => <li key={`${record.id}-${index}`}>{line}</li>)}</ol></details></article>) : <div className="empty-history"><p>Completed exercise reflections will be saved here on this device.</p><button type="button" className="primary-button" onClick={() => onStart('Willow Road · Initial command', 'Quick', 'Initial information and situational awareness')}>START A QUICK EXERCISE ↗</button></div>}</section></div>
}

function SettingsPage({ speed, onSpeedChange }: { speed: SimulationSpeed; onSpeedChange: (value: string) => void }) {
  return <div className="standard-page"><PageIntro eyebrow="EXERCISE PREFERENCES" title="Settings">Preferences are stored locally in this browser. Voice and external language-model services are not configured.</PageIntro><section className="settings-list"><label className="setting-row"><span><strong>Default simulation speed</strong><small>Applies to new exercises and can be changed during an exercise.</small></span><select aria-label="Default simulation speed" value={speed} onChange={(event) => onSpeedChange(event.target.value)}><option value={1}>1× · Real time</option><option value={2}>2×</option><option value={4}>4×</option></select></label><div className="setting-row"><span><strong>Exercise data</strong><small>Reflections and reference links are kept in browser local storage.</small></span><span className="local-chip"><i /> DEVICE ONLY</span></div><div className="setting-row"><span><strong>Voice interaction</strong><small>Not implemented. Commands currently use a small local phrase matcher.</small></span><span className="setting-status">NOT AVAILABLE</span></div><div className="setting-row"><span><strong>AI integration</strong><small>No provider, API key, or external AI service is configured.</small></span><span className="setting-status">NOT CONNECTED</span></div></section></div>
}

export default App
