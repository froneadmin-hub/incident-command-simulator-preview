import { afterEach, describe, expect, it, vi } from 'vitest'
import { readTrainingData, writeTrainingData } from './trainingData'

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>()

  get length() { return this.values.size }

  clear() { this.values.clear() }

  getItem(key: string) { return this.values.get(key) ?? null }

  key(index: number) { return Array.from(this.values.keys())[index] ?? null }

  removeItem(key: string) { this.values.delete(key) }

  setItem(key: string, value: string) { this.values.set(key, value) }
}

describe('training data persistence', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('round-trips saved exercise records and references', () => {
    const storage = new MemoryStorage()
    vi.stubGlobal('window', { localStorage: storage })
    const data = {
      records: [{
        id: 'exercise-1',
        completedAt: '2026-12-19T13:00:00.000Z',
        title: 'Willow Road',
        mode: 'Quick' as const,
        durationSeconds: 240,
        learningFocus: 'Situational awareness',
        reflection: 'I gathered information before briefing.',
        alternativeApproach: 'I could have requested a progress update earlier.',
        developmentTheme: 'Communication',
        decisions: [{ timeSeconds: 30, rationale: 'I wanted to confirm the crew status.' }],
        communications: ['00:00 · CONTROL: Initial attendance information.'],
      }],
      references: [{ id: 'reference-1', title: 'Training note', url: 'https://example.org/reference' }],
      defaultSpeed: 2 as const,
    }

    expect(writeTrainingData(data)).toBeNull()
    expect(readTrainingData()).toEqual({ data, error: null })
  })

  it('reports invalid saved data instead of accepting an unknown record shape', () => {
    const storage = new MemoryStorage()
    storage.setItem('incident-command-training-v1', JSON.stringify({
      records: [{ unexpected: true }],
      references: [],
      defaultSpeed: 1,
    }))
    vi.stubGlobal('window', { localStorage: storage })

    const result = readTrainingData()
    expect(result.error).toContain('unsupported format')
    expect(result.data.records).toEqual([])
  })

  it('rejects unsafe saved reference protocols', () => {
    const storage = new MemoryStorage()
    storage.setItem('incident-command-training-v1', JSON.stringify({
      records: [],
      references: [{ id: 'unsafe', title: 'Unsafe', url: 'javascript:alert(1)' }],
      defaultSpeed: 1,
    }))
    vi.stubGlobal('window', { localStorage: storage })

    expect(readTrainingData().error).toContain('unsupported format')
  })
})
