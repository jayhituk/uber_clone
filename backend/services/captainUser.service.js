import captainModel from '../models/captain.model.js'
import {
  generateVerificationCode,
  hashVerificationCode,
  matchesVerificationCode,
  sendVerificationEmail
} from '../EmailServices/emailVerification.js'

const VERIFICATION_CODE_TTL_MS = 5 * 60 * 1000
const MAX_VERIFICATION_ATTEMPTS = 5

const createCaptain = async ({ email, password, fullName, vehicle }) => {
  if (
    !email ||
    !password ||
    !fullName?.firstname ||
    !vehicle?.color ||
    !vehicle?.plateNumber ||
    !vehicle?.capacity ||
    !vehicle?.vehicleType
  ) {
    throw new Error('All fields are required')
  }

  const normalizedEmail = email.trim().toLowerCase()
  const code = generateVerificationCode()
  const captain = await captainModel.create({
    fullName: {
      firstname: fullName.firstname.trim(),
      lastname: fullName.lastname?.trim()
    },
    email: normalizedEmail,
    password,
    vehicle: {
      color: vehicle.color.trim(),
      plateNumber: vehicle.plateNumber.trim(),
      capacity: vehicle.capacity,
      vehicleType: vehicle.vehicleType
    },
    verificationCode: hashVerificationCode(code),
    verificationCodeExpires: new Date(Date.now() + VERIFICATION_CODE_TTL_MS),
    verificationAttempts: 0
  })

  await sendVerificationEmail(normalizedEmail, code, 'Captain')
  return captain
}

const verifyCaptainEmail = async ({ email, code }) => {
  const captain = await captainModel
    .findOne({ email: email.trim().toLowerCase() })
    .select('+verificationCode +verificationCodeExpires +verificationAttempts')

  if (!captain || captain.isVerified || !captain.verificationCode) {
    return null
  }

  if (
    !captain.verificationCodeExpires ||
    captain.verificationCodeExpires <= new Date() ||
    captain.verificationAttempts >= MAX_VERIFICATION_ATTEMPTS
  ) {
    return null
  }

  if (!matchesVerificationCode(code, captain.verificationCode)) {
    captain.verificationAttempts = (captain.verificationAttempts || 0) + 1
    await captain.save()
    return null
  }

  captain.isVerified = true
  captain.verificationCode = undefined
  captain.verificationCodeExpires = undefined
  captain.verificationAttempts = 0
  await captain.save()

  return { captain, token: captain.generateAuthToken() }
}

const resendCaptainVerification = async (email) => {
  const normalizedEmail = email.trim().toLowerCase()
  const captain = await captainModel.findOne({ email: normalizedEmail })

  if (!captain || captain.isVerified) {
    return
  }

  const code = generateVerificationCode()
  captain.verificationCode = hashVerificationCode(code)
  captain.verificationCodeExpires = new Date(Date.now() + VERIFICATION_CODE_TTL_MS)
  captain.verificationAttempts = 0
  await captain.save()

  await sendVerificationEmail(normalizedEmail, code, 'Captain')
}

export default {
  createCaptain,
  verifyCaptainEmail,
  resendCaptainVerification
}
