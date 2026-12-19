export type ExerciseMode = 'Quick' | 'Full' | 'Instructor-led' | 'Unassisted' | 'Sandbox'

export interface DecisionNote {
  timeSeconds: number
  rationale: string
}

export interface ExerciseRecord {
  id: string
  completedAt: string
  title: string
  mode: ExerciseMode
  durationSeconds: number
  learningFocus: string
  reflection: string
  alternativeApproach: string
  developmentTheme: string
  decisions: DecisionNote[]
  communications: string[]
}

export interface GuidanceReference {
  id: string
  title: string
  url: string
}

export interface TrainingData {
  records: ExerciseRecord[]
  references: GuidanceReference[]
  defaultSpeed: 1 | 2 | 4
}

export interface TrainingDataResult {
  data: TrainingData
  error: string | null
}

const STORAGE_KEY = 'incident-command-training-v1'

export function emptyTrainingData(): TrainingData {
  return { records: [], references: [], defaultSpeed: 1 }
}

function isTrainingData(value: unknown): value is TrainingData {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<TrainingData>
  return Array.isArray(data.records)
    && data.records.every(isExerciseRecord)
    && Array.isArray(data.references)
    && data.references.every(isGuidanceReference)
    && (data.defaultSpeed === 1 || data.defaultSpeed === 2 || data.defaultSpeed === 4)
}

function isExerciseRecord(value: unknown): value is ExerciseRecord {
  if (!value || typeof value !== 'object') return false
  const record = value as Partial<ExerciseRecord>
  return typeof record.id === 'string'
    && typeof record.completedAt === 'string'
    && typeof record.title === 'string'
    && (record.mode === 'Quick' || record.mode === 'Full' || record.mode === 'Instructor-led' || record.mode === 'Unassisted' || record.mode === 'Sandbox')
    && typeof record.durationSeconds === 'number'
    && typeof record.learningFocus === 'string'
    && typeof record.reflection === 'string'
    && typeof record.alternativeApproach === 'string'
    && typeof record.developmentTheme === 'string'
    && Array.isArray(record.decisions)
    && record.decisions.every((note) => Boolean(note && typeof note.timeSeconds === 'number' && typeof note.rationale === 'string'))
    && Array.isArray(record.communications)
    && record.communications.every((line) => typeof line === 'string')
}

function isGuidanceReference(value: unknown): value is GuidanceReference {
  if (!value || typeof value !== 'object') return false
  const reference = value as Partial<GuidanceReference>
  if (typeof reference.id !== 'string' || typeof reference.title !== 'string' || typeof reference.url !== 'string') return false
  try {
    const url = new URL(reference.url)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export function readTrainingData(): TrainingDataResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { data: emptyTrainingData(), error: null }
    const parsed: unknown = JSON.parse(raw)
    if (!isTrainingData(parsed)) {
      return {
        data: emptyTrainingData(),
        error: 'Saved training data has an unsupported format. Existing data was not overwritten.',
      }
    }
    return { data: parsed, error: null }
  } catch {
    return {
      data: emptyTrainingData(),
      error: 'Training data could not be read from this browser. Check storage permissions before saving.',
    }
  }
}

export function writeTrainingData(data: TrainingData): string | null {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return null
  } catch {
    return 'Training data could not be saved in this browser. Your current entry remains on screen but will not persist.'
  }
}
