import { describe, it, expect } from 'vitest'
import { isVerificationCode } from './auto-reply'

describe('verification codes', () => {
  it('are recognised and customers are not', () => {
    expect(isVerificationCode('13633 is your Facebook confirmation code')).toBe(true)
    expect(isVerificationCode('Your OTP is 448210')).toBe(true)
    expect(isVerificationCode('What is the postal code for my company?')).toBe(false)
    expect(isVerificationCode('My capital is 10000000')).toBe(false)
  })
})
