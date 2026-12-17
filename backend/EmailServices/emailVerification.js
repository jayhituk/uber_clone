import { Resend } from 'resend'
import crypto from 'crypto'

export const generateVerificationCode = () =>
  crypto.randomInt(100000, 1000000).toString()

export const hashVerificationCode = (code) =>
  crypto
    .createHmac('sha256', process.env.JWT_SECRET)
    .update(code)
    .digest('hex')

export const matchesVerificationCode = (code, storedHash) => {
  if (!storedHash || !/^\d{6}$/.test(code)) {
    return false
  }

  const expectedHash = Buffer.from(storedHash, 'hex')
  const actualHash = Buffer.from(hashVerificationCode(code), 'hex')

  return (
    expectedHash.length === actualHash.length &&
    crypto.timingSafeEqual(expectedHash, actualHash)
  )
}

export const sendVerificationEmail = async (email, code, role) => {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    const error = new Error('Email delivery is not configured.')
    error.statusCode = 503
    throw error
  }

  try {
    const resend = new Resend(apiKey)
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'noreply@codingspark.in',
      to: email,
      subject: `Verify your ${role} account`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto;">
          <h2>Email verification</h2>
          <p>Use this code to verify your ${role.toLowerCase()} account. It expires in <strong>5 minutes</strong>.</p>
          <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 12px 0;">
            ${code}
          </div>
        </div>
      `
    })

    if (error) {
      throw error
    }

    return data
  } catch (cause) {
    console.error('Verification email delivery failed:', cause)
    const error = new Error('Verification email could not be sent.')
    error.statusCode = 503
    throw error
  }
}
