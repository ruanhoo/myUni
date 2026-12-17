import { describe, expect, it } from 'vitest'
import { categorizeCollege, familyOf } from './taxonomy'

describe('categorizeCollege', () => {
  it.each([
    ['School of Engineering', 'Engineering'],
    ['John A. Paulson School of Engineering and Applied Sciences', 'Engineering'],
    ['The Wharton School', 'Business'],
    ['Tepper School of Business', 'Business'],
    ['School of Computer Science', 'Computing'],
    ['School of Humanities and Sciences', 'Arts & Sciences'],
    ['College of Arts and Sciences', 'Arts & Sciences'],
    ['Harvard College (Arts & Sciences)', 'Arts & Sciences'],
    ['School of Nursing', 'Nursing & Health'],
    ['Kaufman School of Dance', 'Arts'],
    ['School of Foreign Service', 'Public Policy & Affairs'],
  ])('%s -> %s', (name, cat) => expect(categorizeCollege(name)).toBe(cat))
})
describe('familyOf', () => {
  it('maps CIP codes', () => { expect(familyOf('1107')).toBe('Computer & Information Sciences'); expect(familyOf('9999')).toBe('Other') })
})
