import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { IncidentScene } from './components/IncidentScene'
import { useSimulationStore } from './state/simulationStore'
import './App.css'
import type { SimulationSpeed } from './simulation/IncidentSimulation'

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainder = Math.floor(seconds % 60)
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
}

function parseSimulationSpeed(value: string): SimulationSpeed | null {
  const speed = Number(value)
  return speed === 1 || speed === 2 || speed === 4 ? speed : null
}

function App() {
  const snapshot = useSimulationStore((state) => state.snapshot)
  const advance = useSimulationStore((state) => state.advance)
  const dispatch = useSimulationStore((state) => state.dispatch)
  const [command, setCommand] = useState('')
  const [commandError, setCommandError] = useState('')
  const previousFrame = useRef<number | null>(null)

  useEffect(() => {
    let frameId = 0

    const frame = (timestamp: number) => {
      if (previousFrame.current !== null) {
        advance((timestamp - previousFrame.current) / 1000)
      }
      previousFrame.current = timestamp
      frameId = window.requestAnimationFrame(frame)
    }

    frameId = window.requestAnimationFrame(frame)
    return () => {
      window.cancelAnimationFrame(frameId)
      previousFrame.current = null
    }
  }, [advance])

  const runCommand = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalized = command.trim().toLowerCase()

    if (normalized.includes('report') || normalized.includes('status')) {
      dispatch({ type: 'request_status' })
      setCommandError('')
      setCommand('')
      return
    }

    if (normalized.includes('hose') || normalized.includes('external attack')) {
      dispatch({ type: 'start_hose_attack' })
      setCommandError('')
      setCommand('')
      return
    }

    setCommandError('Command not recognised. Try “deploy hose reel” or “request status”.')
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">IC</div>
          <div>
            <p className="eyebrow">COMMAND SIMULATOR <span>·</span> DEVELOPMENT</p>
            <h1>Residential fire</h1>
          </div>
        </div>
        <div className="incident-meta">
          <span className={`live-indicator${snapshot.paused ? ' paused' : ''}`}><i /> SIMULATION {snapshot.paused ? 'PAUSED' : 'LIVE'}</span>
          <span className="meta-divider" />
          <span>INCIDENT <strong>IC-001</strong></span>
          <span className="meta-divider" />
          <span>WILLOW ROAD, NORTHFIELD</span>
        </div>
        <div className="clock-block">
          <span className="eyebrow">ELAPSED</span>
          <strong>{formatTime(snapshot.elapsedSeconds)}</strong>
        </div>
      </header>

      <section className="workspace">
        <div className="scene-column">
          <div className="scene-frame">
            <IncidentScene />
            <div className="scene-overlay scene-location">
              <span className="status-dot" />
              <div>
                <strong>WILLOW ROAD</strong>
                <span>Residential area · Northfield</span>
              </div>
            </div>
            <div className="scene-overlay scene-controls">
              <span>DRAG TO ORBIT</span>
              <span className="control-separator">·</span>
              <span>SCROLL TO ZOOM</span>
            </div>
            <div className="scene-overlay north-marker" aria-label="North">
              <span>N</span><i />
            </div>
            <div className="scene-overlay scene-caption">
              <span className="caption-dot" />
              <span>VIEWPOINT · INCIDENT GROUND</span>
            </div>
          </div>

          <div className="command-bar">
            <div className="command-label">
              <span className="command-icon">⌘</span>
              <div>
                <strong>COMMAND</strong>
                <span>Issue a crew instruction</span>
              </div>
            </div>
            <form onSubmit={runCommand} className="command-form">
              <input
                aria-label="Incident command"
                value={command}
                onChange={(event) => setCommand(event.target.value)}
                placeholder="e.g. Deploy hose reel to the front entrance"
              />
              <button type="submit">SEND <span>↗</span></button>
            </form>
            {commandError && <p className="command-error" role="alert">{commandError}</p>}
          </div>

          <div className="quick-actions" aria-label="Quick commands">
            <button type="button" onClick={() => dispatch({ type: 'start_hose_attack' })}>
              <span className="action-symbol">↗</span>
              Deploy hose reel
            </button>
            <button type="button" onClick={() => dispatch({ type: 'request_status' })}>
              <span className="action-symbol">≋</span>
              Request crew report
            </button>
            <span className="action-note">Commands are interpreted locally; no external AI service is used.</span>
          </div>
        </div>

        <aside className="side-panel">
          <section className="panel-section incident-section">
            <div className="section-heading">
              <span className="section-kicker">01 / INCIDENT</span>
              <span className="incident-type">FIRE</span>
            </div>
            <h2>Domestic property</h2>
            <p className="incident-subtitle">Two-storey semi-detached · Persons reported</p>
            <div className="incident-data">
              <div><span>TACTICAL MODE</span><strong>Not recorded</strong></div>
              <div><span>COMMAND</span><strong>Incident Commander</strong></div>
              <div><span>VISIBILITY</span><strong>Smoke affecting frontage</strong></div>
            </div>
            <div className="status-line"><span className="fire-status" />{snapshot.task?.stage === 'applying' ? 'Water application underway' : snapshot.task?.stage === 'complete' ? snapshot.task.stageLabel : 'Fire developing'}<span className="status-right">OBSERVED</span></div>
          </section>

          <section className="panel-section resource-section">
            <div className="section-heading">
              <span className="section-kicker">02 / RESOURCES</span>
              <button className="text-button" type="button" onClick={() => dispatch({ type: 'request_status' })}>REQUEST UPDATE ↗</button>
            </div>
            <div className="resource-row">
              <div className="resource-icon">P</div>
              <div className="resource-main"><strong>Northfield 1</strong><span>Water tender · On scene</span></div>
              <span className={`resource-status ${snapshot.task && snapshot.task.stage !== 'complete' ? 'tasked' : 'available'}`}>
                {snapshot.task ? snapshot.task.stage === 'complete' ? 'TASK COMPLETE' : 'TASKED' : 'AVAILABLE'}
              </span>
            </div>
            <div className="resource-row">
              <div className="resource-icon secondary">P</div>
              <div className="resource-main"><strong>Northfield 2</strong><span>Water tender · On scene</span></div>
              <span className="resource-status available">AVAILABLE</span>
            </div>
            <div className="resource-footer"><span>PERSONNEL</span><strong>2 tracked in prototype</strong></div>
          </section>

          <section className="panel-section task-section">
            <div className="section-heading">
              <span className="section-kicker">03 / TASKING</span>
              <span className="task-count">{snapshot.task ? '01 ACTIVE' : 'NO ACTIVE TASKS'}</span>
            </div>
            {snapshot.task ? (
              <div className="active-task">
                <div className="task-indicator"><i /></div>
                <div className="task-copy">
                  <strong>{snapshot.task.title}</strong>
                  <span>{snapshot.task.stageLabel}</span>
                  <div className="task-progress"><i style={{ width: `${Math.round(snapshot.task.progress * 100)}%` }} /></div>
                </div>
              </div>
            ) : (
              <p className="empty-state">No crew instructions issued. Assign an objective to begin task execution.</p>
            )}
          </section>

          <section className="panel-section communications-section">
            <div className="section-heading">
              <span className="section-kicker">04 / COMMUNICATIONS</span>
              <span className="radio-live"><i /> LIVE</span>
            </div>
            <div className="message-list" aria-live="polite">
              {snapshot.messages.slice(-4).reverse().map((message) => (
                <article className="message" key={message.id}>
                  <div className="message-meta"><strong>{message.sender}</strong><time>{formatTime(message.timeSeconds)}</time></div>
                  <p>{message.text}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="panel-section playback-section">
            <div className="section-heading"><span className="section-kicker">SIMULATION CONTROL</span></div>
            <div className="playback-controls">
              <button type="button" className="pause-button" onClick={() => dispatch({ type: snapshot.paused ? 'resume' : 'pause' })}>
                {snapshot.paused ? '▶  RESUME' : 'Ⅱ  PAUSE'}
              </button>
              <label>
                <span>SPEED</span>
                <select
                  aria-label="Simulation speed"
                  value={snapshot.speed}
                  onChange={(event) => {
                    const speed = parseSimulationSpeed(event.target.value)
                    if (speed) dispatch({ type: 'set_speed', speed })
                  }}
                >
                  <option value={1}>1×</option>
                  <option value={2}>2×</option>
                  <option value={4}>4×</option>
                </select>
              </label>
            </div>
          </section>
        </aside>
      </section>

      <footer className="bottom-bar">
        <span><i className="footer-dot" /> DEVELOPMENT BUILD <b>0.1.0</b></span>
        <span>SIMPLIFIED EDUCATIONAL MODEL · NOT OPERATIONAL GUIDANCE</span>
        <span>LOCAL SIMULATION <i className="local-indicator" /></span>
      </footer>
    </main>
  )
}

export default App
