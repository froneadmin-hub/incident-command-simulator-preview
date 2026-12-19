import { create } from 'zustand'
import {
  IncidentSimulation,
  type IncidentSnapshot,
  type SimulationCommand,
} from '../simulation/IncidentSimulation'

interface SimulationStore {
  snapshot: IncidentSnapshot
  advance: (deltaSeconds: number) => void
  dispatch: (command: SimulationCommand) => void
}

const simulation = new IncidentSimulation()

export const useSimulationStore = create<SimulationStore>((set) => ({
  snapshot: simulation.getSnapshot(),
  advance: (deltaSeconds) => {
    simulation.advanceFrame(deltaSeconds)
    set({ snapshot: simulation.getSnapshot() })
  },
  dispatch: (command) => {
    simulation.dispatch(command)
    set({ snapshot: simulation.getSnapshot() })
  },
}))
