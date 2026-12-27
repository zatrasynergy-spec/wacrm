import { describe, it, expect } from 'vitest'
import { parseChoices, choicesAsText, choiceKind } from './choices'

describe('choices', () => {
  const raw = 'Which one?\n\n[[CHOICES: Choose | Local | Foreign]]'
  it('splits body from choices', () => {
    expect(parseChoices(raw)).toEqual({
      body: 'Which one?',
      buttonLabel: 'Choose',
      choices: ['Local', 'Foreign'],
    })
  })
  it('picks buttons, list or text by Meta limits', () => {
    expect(choiceKind(parseChoices(raw))).toBe('buttons')
    expect(choiceKind(parseChoices('q [[CHOICES: C|a|b|c|d]]'))).toBe('list')
    expect(choiceKind(parseChoices(`q [[CHOICES: C|${'x'.repeat(25)}|b]]`))).toBe('text')
    expect(choiceKind(parseChoices('no marker'))).toBe('text')
  })
  it('falls back to numbered text', () => {
    expect(choicesAsText(raw)).toBe('Which one?\n\n1. Local\n2. Foreign')
  })
})
