import { describe, expect, it } from 'vitest'
import { parseLocalCommand } from './localCommandParser'

describe('parseLocalCommand', () => {
  it('recognises the supported hose deployment and crew report phrases', () => {
    expect(parseLocalCommand('Deploy hose reel to the front entrance')).toEqual({ type: 'start_hose_attack' })
    expect(parseLocalCommand('Please request crew report.')).toEqual({ type: 'request_status' })
  })

  it('does not turn negated or unrelated instructions into actions', () => {
    expect(parseLocalCommand('Do not deploy the hose reel')).toBeNull()
    expect(parseLocalCommand('Please do not request a status report')).toBeNull()
    expect(parseLocalCommand('Brief the crew about priorities')).toBeNull()
  })
})
