import { describe, expect, it } from 'vitest'
import { IncidentSimulation } from './IncidentSimulation'

function advanceFor(simulation: IncidentSimulation, duration: number) {
  let remaining = duration
  while (remaining > 0) {
    const frame = Math.min(remaining, 0.25)
    simulation.advanceFrame(frame)
    remaining -= frame
  }
}

describe('IncidentSimulation', () => {
  it('advances with fixed simulation time and stops while paused', () => {
    const simulation = new IncidentSimulation()
    simulation.advanceFrame(2)
    const beforePause = simulation.getSnapshot().elapsedSeconds
    simulation.dispatch({ type: 'pause' })
    simulation.advanceFrame(10)

    expect(beforePause).toBeCloseTo(0.25)
    expect(simulation.getSnapshot().elapsedSeconds).toBe(beforePause)
  })

  it('applies the selected simulation speed', () => {
    const simulation = new IncidentSimulation()
    simulation.dispatch({ type: 'set_speed', speed: 2 })
    simulation.advanceFrame(0.2)

    expect(simulation.getSnapshot().elapsedSeconds).toBeCloseTo(0.4)
  })

  it('resets the scenario to its initial state', () => {
    const simulation = new IncidentSimulation()
    simulation.dispatch({ type: 'start_hose_attack' })
    advanceFor(simulation, 4.5)
    simulation.dispatch({ type: 'reset' })

    expect(simulation.getSnapshot().elapsedSeconds).toBe(0)
    expect(simulation.getSnapshot().task).toBeNull()
    expect(simulation.getSnapshot().crew[0].x).toBe(-3.1)
  })

  it('moves a crew through collection and deployment before water affects fire', () => {
    const simulation = new IncidentSimulation()
    simulation.dispatch({ type: 'start_hose_attack' })
    const initialIntensity = simulation.getSnapshot().fireIntensity

    advanceFor(simulation, 4.1)
    expect(simulation.getSnapshot().task?.stage).toBe('deploying')
    expect(simulation.getSnapshot().crew[0].x).not.toBe(-3.1)
    expect(simulation.getSnapshot().fireIntensity).toBeGreaterThan(initialIntensity)

    advanceFor(simulation, 3.2)
    expect(simulation.getSnapshot().task?.stage).toBe('applying')
    const beforeSuppression = simulation.getSnapshot().fireIntensity
    const waterBeforeSuppression = simulation.getSnapshot().waterRemainingLitres
    advanceFor(simulation, 2)

    expect(simulation.getSnapshot().fireIntensity).toBeLessThan(beforeSuppression)
    expect(simulation.getSnapshot().waterRemainingLitres).toBeLessThan(waterBeforeSuppression)
  })

  it('does not assign a second active task to the same crew', () => {
    const simulation = new IncidentSimulation()
    simulation.dispatch({ type: 'start_hose_attack' })
    simulation.dispatch({ type: 'start_hose_attack' })

    expect(simulation.getSnapshot().messages.at(-1)?.text).toContain('already committed')
    expect(simulation.getSnapshot().task?.stage).toBe('collecting')
  })

  it('produces the same state for identical commands and elapsed time', () => {
    const run = () => {
      const simulation = new IncidentSimulation()
      simulation.dispatch({ type: 'start_hose_attack' })
      advanceFor(simulation, 6.5)
      return simulation.getSnapshot()
    }

    expect(run()).toEqual(run())
  })
})
