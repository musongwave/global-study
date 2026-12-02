import { describe, it, expect } from 'vitest'
import { monogram } from './monogram'

describe('monogram', () => {
  it('инициалы без служебных слов', () => {
    expect(monogram('Politecnico di Milano')).toBe('PM')
    expect(monogram('Technical University of Munich')).toBe('TUM')
    expect(monogram('University of Toronto')).toBe('UT')
  })
  it('не длиннее трёх букв', () => {
    expect(monogram('Seoul National University')).toBe('SNU')
    expect(monogram('A B C D')).toBe('ABC')
  })
})
