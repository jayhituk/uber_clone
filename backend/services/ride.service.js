import captainModel from '../models/captain.model.js'
import rideModel from '../models/ride.model.js'
import userModel from '../models/user.models.js'
import mapsServices from './maps.services.js'
import { emitToRideRoom, sendMessageToSocketId } from '../socket.js'
import {
  generateVerificationCode,
  hashVerificationCode,
  matchesVerificationCode
} from '../EmailServices/emailVerification.js'

const OTP_TTL_MS = 15 * 60 * 1000
const MAX_OTP_ATTEMPTS = 5
const ACTIVE_RIDE_STATUSES = ['accepted', 'in_progress']

const rideOptions = {
  'Uber Moto': { vehicleType: 'bike', perKilometer: 2 },
  Auto: { vehicleType: 'auto', perKilometer: 3 },
  'Uber Go': { vehicleType: 'car', perKilometer: 5 },
  Premier: { vehicleType: 'car', perKilometer: 5 },
  'Uber XL': { vehicleType: 'car', perKilometer: 5 }
}

const httpError = (message, statusCode) => {
  const error = new Error(message)
  error.statusCode = statusCode
  return error
}

const calculateFare = (option, route) => {
  const kilometers = route.distance.meters / 1000
  return Math.ceil(kilometers * option.perKilometer)
}

const getValidLocation = (loc) => {
  if (Number.isFinite(loc?.lat) && Number.isFinite(loc?.lng)) {
    return { lat: loc.lat, lng: loc.lng }
  }
  return null
}

const toPublicCaptainSummary = (captain) => {
  if (!captain) return null
  return {
    id: captain._id?.toString(),
    fullName: {
      firstname: captain.fullName?.firstname || '',
      lastname: captain.fullName?.lastname || ''
    },
    vehicle: captain.vehicle
      ? {
          color: captain.vehicle.color || '',
          plateNumber: captain.vehicle.plateNumber || '',
          capacity: captain.vehicle.capacity,
          vehicleType: captain.vehicle.vehicleType || ''
        }
      : null
  }
}
const toRad = (deg) => (deg * Math.PI) / 180

const calculateDistanceKm = (a, b) => {
  if (
    !Number.isFinite(a?.lat) ||
    !Number.isFinite(a?.lng) ||
    !Number.isFinite(b?.lat) ||
    !Number.isFinite(b?.lng)
  ) {
    return null
  }
  const R = 6371
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return Number((2 * R * Math.asin(Math.min(1, Math.sqrt(h)))).toFixed(1))
}

const sortByDistance = (a, b) => {
  if (a.distanceFromPickupKm == null && b.distanceFromPickupKm == null) return 0
  if (a.distanceFromPickupKm == null) return 1
  if (b.distanceFromPickupKm == null) return -1
  return a.distanceFromPickupKm - b.distanceFromPickupKm
}

const getFareEstimates = async (pickup, destination) => {
  if (
    typeof pickup !== 'string' ||
    !pickup.trim() ||
    typeof destination !== 'string' ||
    !destination.trim()
  ) {
    throw httpError('Pickup and dropoff are required.', 400)
  }

  const [route, activeCaptains] = await Promise.all([
    mapsServices.getDistanceTime(pickup, destination),
    captainModel
      .find({
        status: 'active',
        isVerified: true,
        currentRide: null,
        'vehicle.vehicleType': { $in: ['bike', 'auto', 'car'] }
      })
      .select('fullName vehicle location')
      .lean()
  ])

  let pickupCoords = null
  try {
    pickupCoords = await mapsServices.getAddressCoordinate(pickup)
  } catch {
    pickupCoords = null
  }

  const allOnlineCaptains = activeCaptains
    .filter((captain) => captain.vehicle?.vehicleType)
    .map((captain) => ({
      ...toPublicCaptainSummary(captain),
      distanceFromPickupKm: pickupCoords
        ? calculateDistanceKm(captain.location, pickupCoords)
        : null
    }))
    .sort(sortByDistance)

  const captainsByType = new Map()
  for (const summary of allOnlineCaptains) {
    const type = summary.vehicle.vehicleType
    if (!captainsByType.has(type)) {
      captainsByType.set(type, [])
    }
    captainsByType.get(type).push(summary)
  }

  const rides = Object.entries(rideOptions).map(([name, option]) => {
    const matchingCaptains = captainsByType.get(option.vehicleType) || []
    return {
      name,
      vehicleType: option.vehicleType,
      ratePerKilometer: option.perKilometer,
      fare: calculateFare(option, route),
      availableCaptainsCount: matchingCaptains.length,
      captainPreview: matchingCaptains[0] || null,
      availableCaptains: matchingCaptains
    }
  })

  return {
    distance: route.distance,
    duration: route.duration,
    onlineCaptainsCount: allOnlineCaptains.length,
    onlineCaptains: allOnlineCaptains,
    rides
  }
}



const toPublicRide = (ride) => ({
  id: ride._id.toString(),
  pickup: ride.pickup,
  dropoff: ride.dropoff,
  rideName: ride.rideName,
  vehicleType: ride.vehicleType,
  fare: ride.fare,
  ratePerKilometer: ride.ratePerKilometer,
  distance:
    ride.distanceMeters == null
      ? null
      : {
          meters: ride.distanceMeters,
          kilometers: Number((ride.distanceMeters / 1000).toFixed(2))
        },
  duration:
    ride.durationSeconds == null
      ? null
      : {
          seconds: ride.durationSeconds,
          minutes: Math.ceil(ride.durationSeconds / 60)
        },
  pickupTime: ride.pickupTime,
  status: ride.status,
  createdAt: ride.createdAt,
  acceptedAt: ride.acceptedAt,
  startedAt: ride.startedAt,
  completedAt: ride.completedAt,
  completedBy: ride.completedBy || null
})

const emitRideStatusUpdate = async (ride, extra = {}) => {
  try {
    const publicRide = toPublicRide(ride)
    const payload = {
      rideId: publicRide.id,
      status: publicRide.status,
      ride: publicRide,
      updatedAt: new Date().toISOString(),
      ...extra
    }

    emitToRideRoom(publicRide.id, 'ride-status-update', payload)

    const [rider, captain] = await Promise.all([
      ride.rider ? userModel.findById(ride.rider).select('socketId') : null,
      ride.captain ? captainModel.findById(ride.captain).select('socketId') : null
    ])

    if (rider?.socketId) {
      sendMessageToSocketId(rider.socketId, 'ride-status-update', payload)
    }
    if (captain?.socketId) {
      sendMessageToSocketId(captain.socketId, 'ride-status-update', payload)
    }
  } catch (err) {
    console.error('Failed to emit ride status update:', err)
  }
}

const releaseCaptain = async (captainId, rideId) => {
  const result = await captainModel.updateOne(
    { _id: captainId, currentRide: rideId },
    { $set: { currentRide: null } }
  )

  if (!result.modifiedCount) {
    throw httpError('Unable to release the captain from this ride.', 500)
  }
}

const requeueExpiredRide = async (ride, captainId) => {
  const requeuedRide = await rideModel.findOneAndUpdate(
    {
      _id: ride._id,
      captain: captainId,
      status: 'accepted',
      otpExpiresAt: { $lte: new Date() }
    },
    {
      $set: {
        captain: null,
        status: 'requested',
        otpExpiresAt: null,
        otpAttempts: 0
      },
      $unset: { acceptedAt: 1 }
    },
    { returnDocument: 'after' }
  )

  if (requeuedRide) {
    await releaseCaptain(captainId, ride._id)
    await emitRideStatusUpdate(requeuedRide, {
      captainLocation: null,
      captainInfo: null,
      reason: 'otp_expired'
    })
  }
}

const createRide = async ({
  riderId,
  pickup,
  dropoff,
  rideName,
  pickupTime
}) => {
  const option = rideOptions[rideName]
  if (!option) {
    throw httpError('Selected ride type is not available.', 400)
  }

  const route = await mapsServices.getDistanceTime(pickup, dropoff)
  const otp = generateVerificationCode()
  const ride = await rideModel.create({
    rider: riderId,
    pickup,
    dropoff,
    rideName,
    vehicleType: option.vehicleType,
    fare: calculateFare(option, route),
    ratePerKilometer: option.perKilometer,
    distanceMeters: route.distance.meters,
    durationSeconds: route.duration.seconds,
    pickupTime,
    otpHash: hashVerificationCode(otp),
    otpAttempts: 0
  })

  return { ride: toPublicRide(ride), otp }
}

const getCaptainRideBoard = async (captain) => {
  let [availableRides, currentRide] = await Promise.all([
    captain.status === 'active'
      ? rideModel
          .find({ status: 'requested', ignoredBy: { $ne: captain._id } })
          .sort({ createdAt: 1 })
          .limit(20)
          .select(
            'pickup dropoff rideName vehicleType fare ratePerKilometer distanceMeters durationSeconds pickupTime status createdAt'
          )
      : Promise.resolve([]),
    captain.currentRide
      ? rideModel
          .findOne({
            _id: captain.currentRide,
            captain: captain._id,
            status: { $in: ACTIVE_RIDE_STATUSES }
          })
          .select('+otpExpiresAt')
      : Promise.resolve(null)
  ])

  if (
    currentRide?.status === 'accepted' &&
    currentRide.otpExpiresAt <= new Date()
  ) {
    await requeueExpiredRide(currentRide, captain._id)
    currentRide = null
    availableRides =
      captain.status === 'active'
        ? await rideModel
            .find({ status: 'requested', ignoredBy: { $ne: captain._id } })
            .sort({ createdAt: 1 })
            .limit(20)
            .select(
              'pickup dropoff rideName vehicleType fare ratePerKilometer distanceMeters durationSeconds pickupTime status createdAt'
            )
        : []
  }

  return {
    availableRides: availableRides.map(toPublicRide),
    currentRide: currentRide ? toPublicRide(currentRide) : null
  }
}

const acceptRide = async ({ rideId, captainId }) => {
  const captain = await captainModel.findOneAndUpdate(
    { _id: captainId, status: 'active', currentRide: null },
    { $set: { currentRide: rideId } },
    { returnDocument: 'after' }
  )

  if (!captain) {
    throw httpError(
      'Go active and finish your current ride before accepting another request.',
      409
    )
  }

  let ride
  try {
    const now = new Date()
    ride = await rideModel.findOneAndUpdate(
      { _id: rideId, status: 'requested' },
      {
        $set: {
          captain: captainId,
          status: 'accepted',
          acceptedAt: now,
          otpExpiresAt: new Date(now.getTime() + OTP_TTL_MS),
          otpAttempts: 0
        }
      },
      { returnDocument: 'after', runValidators: true }
    )

    if (!ride) {
      throw httpError('This ride request is no longer available.', 409)
    }
  } catch (error) {
    await releaseCaptain(captainId, rideId)
    throw error
  }

  await emitRideStatusUpdate(ride, {
    captainInfo: toPublicCaptainSummary(captain),
    captainLocation: getValidLocation(captain.location)
  })

  return toPublicRide(ride)
}

const cancelAcceptedRide = async ({ rideId, captainId }) => {
  const ride = await rideModel.findOneAndUpdate(
    { _id: rideId, captain: captainId, status: 'accepted' },
    {
      $set: {
        captain: null,
        status: 'requested',
        otpExpiresAt: null,
        otpAttempts: 0
      },
      $unset: { acceptedAt: 1 },
      $addToSet: { ignoredBy: captainId }
    },
    { returnDocument: 'after', runValidators: true }
  )

  if (!ride) {
    const assignedRide = await rideModel
      .findOne({ _id: rideId, captain: captainId })
      .select('status')

    if (!assignedRide) {
      throw httpError('Accepted ride not found.', 404)
    }

    if (assignedRide.status === 'in_progress') {
      throw httpError('A ride in progress cannot be canceled.', 409)
    }

    throw httpError('This ride cannot be canceled in its current state.', 409)
  }

  await releaseCaptain(captainId, rideId)
  await emitRideStatusUpdate(ride, {
    captainInfo: null,
    captainLocation: null,
    reason: 'captain_cancelled'
  })

  return toPublicRide(ride)
}

const verifyRideOtp = async ({ rideId, captainId, otp }) => {
  const ride = await rideModel
    .findOne({ _id: rideId, captain: captainId, status: 'accepted' })
    .select('+otpHash +otpExpiresAt +otpAttempts')

  if (!ride) {
    throw httpError('Accepted ride not found.', 404)
  }

  if (!ride.otpExpiresAt || ride.otpExpiresAt <= new Date()) {
    await requeueExpiredRide(ride, captainId)
    throw httpError('The code expired. This ride is available again.', 410)
  }

  if (ride.otpAttempts >= MAX_OTP_ATTEMPTS) {
    throw httpError(
      'Too many incorrect codes. Try again after the code expires.',
      429
    )
  }

  if (!matchesVerificationCode(otp, ride.otpHash)) {
    const failedAttempt = await rideModel
      .findOneAndUpdate(
        {
          _id: rideId,
          captain: captainId,
          status: 'accepted',
          otpAttempts: { $lt: MAX_OTP_ATTEMPTS }
        },
        { $inc: { otpAttempts: 1 } },
        { returnDocument: 'after' }
      )
      .select('+otpAttempts')

    if (!failedAttempt) {
      throw httpError(
        'Too many incorrect codes. Try again after the code expires.',
        429
      )
    }

    if (failedAttempt.otpAttempts >= MAX_OTP_ATTEMPTS) {
      throw httpError(
        'Too many incorrect codes. Try again after the code expires.',
        429
      )
    }

    throw httpError('Invalid ride-start code.', 400)
  }

  const verifiedRide = await rideModel.findOneAndUpdate(
    {
      _id: rideId,
      captain: captainId,
      status: 'accepted',
      otpHash: ride.otpHash,
      otpExpiresAt: { $gt: new Date() },
      otpAttempts: { $lt: MAX_OTP_ATTEMPTS }
    },
    {
      $set: { status: 'in_progress', startedAt: new Date(), otpAttempts: 0 },
      $unset: { otpHash: 1, otpExpiresAt: 1 }
    },
    { returnDocument: 'after', runValidators: true }
  )

  if (!verifiedRide) {
    throw httpError('This code is no longer valid for the accepted ride.', 409)
  }

  await emitRideStatusUpdate(verifiedRide)

  return toPublicRide(verifiedRide)
}

const completeRide = async ({ rideId, captainId }) => {
  const ride = await rideModel.findOneAndUpdate(
    { _id: rideId, captain: captainId, status: 'in_progress' },
    {
      $set: {
        status: 'completed',
        completedAt: new Date(),
        completedBy: 'captain'
      }
    },
    { returnDocument: 'after', runValidators: true }
  )

  if (!ride) {
    const existing = await rideModel
      .findOne({ _id: rideId, captain: captainId })
      .select('status')

    if (existing?.status === 'completed') {
      throw httpError('This ride has already been completed.', 409)
    }
    throw httpError('In-progress ride not found.', 404)
  }

  await releaseCaptain(captainId, rideId)
  await emitRideStatusUpdate(ride, { completedBy: 'captain' })

  return toPublicRide(ride)
}

const completeRideByRider = async ({ rideId, riderId }) => {
  const ride = await rideModel.findOneAndUpdate(
    { _id: rideId, rider: riderId, status: 'in_progress' },
    {
      $set: {
        status: 'completed',
        completedAt: new Date(),
        completedBy: 'rider'
      }
    },
    { returnDocument: 'after', runValidators: true }
  )

  if (!ride) {
    const existing = await rideModel
      .findOne({ _id: rideId, rider: riderId })
      .select('status')

    if (existing?.status === 'completed') {
      throw httpError('This ride has already been completed.', 409)
    }
    throw httpError('In-progress ride not found.', 404)
  }

  if (ride.captain) {
    await releaseCaptain(ride.captain, rideId)
  }
  await emitRideStatusUpdate(ride, { completedBy: 'rider' })

  return toPublicRide(ride)
}

const getRiderRideById = async ({ rideId, riderId }) => {
  const ride = await rideModel.findOne({ _id: rideId, rider: riderId })
  if (!ride) {
    throw httpError('Ride not found.', 404)
  }

  let captainInfo = null
  let captainLocation = null

  if (ride.captain) {
    const captain = await captainModel
      .findById(ride.captain)
      .select('fullName vehicle location')
      .lean()

    if (captain) {
      captainInfo = toPublicCaptainSummary(captain)
      captainLocation = getValidLocation(captain.location)
    }
  }

  return {
    ride: toPublicRide(ride),
    captainInfo,
    captainLocation
  }
}


export default {
  getFareEstimates,
  createRide,
  getCaptainRideBoard,
  acceptRide,
  cancelAcceptedRide,
  verifyRideOtp,
  completeRide,
  completeRideByRider,
  getRiderRideById
}
