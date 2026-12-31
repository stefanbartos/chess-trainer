import { describe, expect, it } from 'vitest'
import en from './en.json'
import { pickLanguage } from './language'
import sk from './sk.json'
import { translationIssues } from './translationIssues'

describe('translations', () => {
  it('are complete in both languages', () => {
    expect(translationIssues({ en, sk })).toEqual([])
  })

  it('report missing keys, empty texts and missing Slovak plural forms', () => {
    const issues = translationIssues({
      en: { a: 'A', nested: { b: 'B' }, n_one: '1', n_other: 'n' },
      sk: { a: ' ', extra: 'X', n_one: '1', n_few: '2', n_other: 'n' },
    })
    expect(issues.toSorted()).toEqual(['en: extra', 'sk: a', 'sk: n_many', 'sk: nested.b'])
  })
})

describe('pickLanguage', () => {
  it.each([
    ['en', ['sk-SK'], 'en'],
    ['system', ['sk-SK', 'en'], 'sk'],
    ['system', ['de', 'en-GB', 'sk'], 'en'],
    ['system', ['cs-CZ', 'en'], 'sk'],
    ['system', ['de'], 'en'],
    ['toString', [], 'en'],
  ])('choice %s with system languages %j gives %s', (choice, preferred, expected) => {
    expect(pickLanguage(choice, preferred)).toBe(expected)
  })
})
