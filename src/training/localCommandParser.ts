import type { SimulationCommand } from '../simulation/IncidentSimulation'

export type LocalCommand = Extract<SimulationCommand, { type: 'start_hose_attack' | 'request_status' }>

export function parseLocalCommand(input: string): LocalCommand | null {
  const command = input.trim().toLowerCase().replace(/[.!?]+$/, '').trim()
  if (/^(please\s+)?(request\s+(a\s+|crew\s+)?(status|report|progress)(\s+report)?|(crew\s+)?(status|report))$/.test(command)) {
    return { type: 'request_status' }
  }
  if (/^(please\s+)?(deploy|set up|establish)\s+(a\s+)?(hose reel|hose-reel)(\s+.*)?$/.test(command)) {
    return { type: 'start_hose_attack' }
  }
  if (/^(please\s+)?(start\s+(an?\s+)?)?external attack$/.test(command)) {
    return { type: 'start_hose_attack' }
  }
  return null
}
