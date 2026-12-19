export type TaskStage = 'collecting' | 'deploying' | 'applying' | 'complete'
export type SimulationSpeed = 1 | 2 | 4

export interface CrewMember {
  id: string
  callsign: string
  x: number
  z: number
  destination: { x: number; z: number } | null
}

export interface IncidentTask {
  title: string
  stage: TaskStage
  stageLabel: string
  progress: number
  stageElapsed: number
}

export interface RadioMessage {
  id: number
  timeSeconds: number
  sender: string
  text: string
}

export interface IncidentSnapshot {
  elapsedSeconds: number
  paused: boolean
  speed: SimulationSpeed
  fireIntensity: number
  waterRemainingLitres: number
  task: IncidentTask | null
  crew: CrewMember[]
  messages: RadioMessage[]
}

export type SimulationCommand =
  | { type: 'reset' }
  | { type: 'start_hose_attack' }
  | { type: 'request_status' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'set_speed'; speed: SimulationSpeed }

const FIXED_STEP_SECONDS = 1 / 20
const MAX_FRAME_SECONDS = 0.25
const CREW_SPEED_METRES_PER_SECOND = 1.15
const WATER_FLOW_LITRES_PER_SECOND = 3.3

function makeInitialSnapshot(): IncidentSnapshot {
  return {
    elapsedSeconds: 0,
    paused: false,
    speed: 1,
    fireIntensity: 0.38,
    waterRemainingLitres: 1800,
    task: null,
    crew: [
      { id: 'crew-1', callsign: 'Crew 1', x: -3.1, z: 3.8, destination: null },
      { id: 'crew-2', callsign: 'Crew 2', x: -2.35, z: 3.8, destination: null },
    ],
    messages: [
      { id: 1, timeSeconds: 0, sender: 'CONTROL', text: 'Two pumping appliances in attendance. Persons reported by caller.' },
    ],
  }
}

function cloneSnapshot(snapshot: IncidentSnapshot): IncidentSnapshot {
  return {
    ...snapshot,
    task: snapshot.task ? { ...snapshot.task } : null,
    crew: snapshot.crew.map((member) => ({
      ...member,
      destination: member.destination ? { ...member.destination } : null,
    })),
    messages: snapshot.messages.map((message) => ({ ...message })),
  }
}

export class IncidentSimulation {
  private snapshot = makeInitialSnapshot()
  private accumulator = 0
  private messageSequence = 1

  getSnapshot(): IncidentSnapshot {
    return cloneSnapshot(this.snapshot)
  }

  reset(): void {
    this.snapshot = makeInitialSnapshot()
    this.accumulator = 0
    this.messageSequence = 1
  }

  dispatch(command: SimulationCommand): void {
    switch (command.type) {
      case 'reset':
        this.reset()
        break
      case 'start_hose_attack':
        this.startHoseAttack()
        break
      case 'request_status':
        this.reportStatus()
        break
      case 'pause':
        this.snapshot.paused = true
        break
      case 'resume':
        this.snapshot.paused = false
        break
      case 'set_speed':
        this.snapshot.speed = command.speed
        break
    }
  }

  advanceFrame(realDeltaSeconds: number): void {
    if (this.snapshot.paused || realDeltaSeconds <= 0) return

    this.accumulator += Math.min(realDeltaSeconds, MAX_FRAME_SECONDS) * this.snapshot.speed
    while (this.accumulator >= FIXED_STEP_SECONDS) {
      this.step(FIXED_STEP_SECONDS)
      this.accumulator -= FIXED_STEP_SECONDS
    }
  }

  private step(deltaSeconds: number): void {
    this.snapshot.elapsedSeconds += deltaSeconds
    const task = this.snapshot.task

    if (!task || task.stage === 'complete') {
      this.snapshot.fireIntensity = Math.min(0.95, this.snapshot.fireIntensity + deltaSeconds * 0.0018)
      return
    }

    if (task.stage !== 'applying') {
      this.snapshot.fireIntensity = Math.min(0.95, this.snapshot.fireIntensity + deltaSeconds * 0.0018)
    }

    task.stageElapsed += deltaSeconds
    if (task.stage === 'collecting' && task.stageElapsed >= 4) {
      task.stage = 'deploying'
      task.stageLabel = 'Moving to the front of the property'
      task.stageElapsed = 0
      this.setCrewDestination({ x: -1.6, z: 0.9 })
      this.addMessage('CREW 1', 'Hose reel collected. Moving to the front entrance.')
    } else if (task.stage === 'deploying' && this.crewAtDestination()) {
      task.stage = 'applying'
      task.stageLabel = 'Applying water from the exterior'
      task.stageElapsed = 0
      this.addMessage('CREW 1', 'Hose reel deployed. Water being applied from outside.')
    }

    this.moveCrew(deltaSeconds)

    if (task.stage === 'applying') {
      this.snapshot.waterRemainingLitres = Math.max(
        0,
        this.snapshot.waterRemainingLitres - WATER_FLOW_LITRES_PER_SECOND * deltaSeconds,
      )
      this.snapshot.fireIntensity = Math.max(0, this.snapshot.fireIntensity - deltaSeconds * 0.012)
      task.progress = Math.min(1, (0.38 - this.snapshot.fireIntensity) / 0.38)
      if (this.snapshot.fireIntensity === 0 || this.snapshot.waterRemainingLitres === 0) {
        task.stage = 'complete'
        task.stageLabel = this.snapshot.fireIntensity === 0 ? 'External attack complete' : 'Water supply exhausted'
        task.progress = this.snapshot.fireIntensity === 0 ? 1 : task.progress
        this.addMessage('CREW 1', task.stageLabel + '.')
      }
    } else if (task.stage === 'deploying') {
      task.progress = this.averageDistanceProgress()
    } else {
      task.progress = Math.min(0.25, task.stageElapsed / 16)
    }
  }

  private startHoseAttack(): void {
    if (this.snapshot.task && this.snapshot.task.stage !== 'complete') {
      this.addMessage('CONTROL', 'Crew 1 is already committed to an active task.')
      return
    }
    if (this.snapshot.waterRemainingLitres <= 0) {
      this.addMessage('CONTROL', 'No water remains available on the appliance.')
      return
    }
    this.snapshot.task = {
      title: 'External hose-reel attack',
      stage: 'collecting',
      stageLabel: 'Collecting hose reel',
      progress: 0,
      stageElapsed: 0,
    }
    this.addMessage('COMMAND', 'Crew 1, deploy a hose reel to the front entrance and report.')
    this.addMessage('CREW 1', 'Instruction received. Collecting hose reel.')
  }

  private reportStatus(): void {
    const status = this.snapshot.task
      ? `${this.snapshot.task.title}: ${this.snapshot.task.stageLabel.toLowerCase()}.`
      : 'Crew 1 available at Northfield 1. No task currently assigned.'
    this.addMessage('CREW 1', status)
  }

  private setCrewDestination(destination: { x: number; z: number }): void {
    for (const member of this.snapshot.crew) member.destination = { ...destination }
  }

  private moveCrew(deltaSeconds: number): void {
    for (const member of this.snapshot.crew) {
      if (!member.destination) continue
      const dx = member.destination.x - member.x
      const dz = member.destination.z - member.z
      const distance = Math.hypot(dx, dz)
      const step = CREW_SPEED_METRES_PER_SECOND * deltaSeconds
      if (distance <= step) {
        member.x = member.destination.x
        member.z = member.destination.z
        member.destination = null
      } else {
        member.x += (dx / distance) * step
        member.z += (dz / distance) * step
      }
    }
  }

  private crewAtDestination(): boolean {
    return this.snapshot.crew.every((member) => member.destination === null)
  }

  private averageDistanceProgress(): number {
    const total = this.snapshot.crew.reduce((sum, member) => {
      if (!member.destination) return sum + 1
      const distance = Math.hypot(member.destination.x - member.x, member.destination.z - member.z)
      return sum + Math.max(0, 1 - distance / 4.5)
    }, 0)
    return Math.min(0.7, (total / this.snapshot.crew.length) * 0.7)
  }

  private addMessage(sender: string, text: string): void {
    this.snapshot.messages.push({
      id: ++this.messageSequence,
      timeSeconds: this.snapshot.elapsedSeconds,
      sender,
      text,
    })
    if (this.snapshot.messages.length > 100) this.snapshot.messages.shift()
  }
}
