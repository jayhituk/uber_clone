import userModel from '../models/user.models.js'
import {
  generateVerificationCode,
  hashVerificationCode,
  matchesVerificationCode,
  sendVerificationEmail
} from '../EmailServices/emailVerification.js'

const VERIFICATION_CODE_TTL_MS = 5 * 60 * 1000
const MAX_VERIFICATION_ATTEMPTS = 5

const createUser = async ({ fullName, email, password }) => {
  if (!fullName?.firstname || !email || !password) {
    throw new Error('All fields are required')
  }

  const normalizedEmail = email.trim().toLowerCase()
  const code = generateVerificationCode()
  const user = await userModel.create({
    fullName: {
      firstname: fullName.firstname.trim(),
      lastname: fullName.lastname?.trim()
    },
    email: normalizedEmail,
    password,
    verificationCode: hashVerificationCode(code),
    verificationCodeExpires: new Date(Date.now() + VERIFICATION_CODE_TTL_MS),
    verificationAttempts: 0
  })

  await sendVerificationEmail(normalizedEmail, code, 'User')
  return user
}

const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new Error('All fields are required')
  }

  const user = await userModel
    .findOne({ email: email.trim().toLowerCase() })
    .select('+password')

  if (!user || !(await user.comparePassword(password))) {
    return null
  }

  if (!user.isVerified) {
    return { requiresVerification: true }
  }

  return { user, token: user.generateAuthToken() }
}

const getUserProfile = async (userId) => {
  const user = await userModel.findById(userId).select('-password')
  if (!user) {
    throw new Error('User not found')
  }
  return user
}

const verifyUserEmail = async ({ email, code }) => {
  const user = await userModel
    .findOne({ email: email.trim().toLowerCase() })
    .select('+verificationCode +verificationCodeExpires +verificationAttempts')

  if (!user || user.isVerified || !user.verificationCode) {
    return null
  }

  if (
    !user.verificationCodeExpires ||
    user.verificationCodeExpires <= new Date() ||
    user.verificationAttempts >= MAX_VERIFICATION_ATTEMPTS
  ) {
    return null
  }

  if (!matchesVerificationCode(code, user.verificationCode)) {
    user.verificationAttempts = (user.verificationAttempts || 0) + 1
    await user.save()
    return null
  }

  user.isVerified = true
  user.verificationCode = undefined
  user.verificationCodeExpires = undefined
  user.verificationAttempts = 0
  await user.save()

  return { user, token: user.generateAuthToken() }
}

const resendUserVerification = async (email) => {
  const normalizedEmail = email.trim().toLowerCase()
  const user = await userModel.findOne({ email: normalizedEmail })

  if (!user || user.isVerified) {
    return
  }

  const code = generateVerificationCode()
  user.verificationCode = hashVerificationCode(code)
  user.verificationCodeExpires = new Date(Date.now() + VERIFICATION_CODE_TTL_MS)
  user.verificationAttempts = 0
  await user.save()

  await sendVerificationEmail(normalizedEmail, code, 'User')
}

export default {
  createUser,
  loginUser,
  getUserProfile,
  verifyUserEmail,
  resendUserVerification
}
