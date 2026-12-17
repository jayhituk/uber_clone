import { validationResult } from 'express-validator'
import rideService from '../services/ride.service.js'

const rideController = {
  getFareEstimates: async (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    try {
      const { pickup, dropoff } = req.query
      const estimates = await rideService.getFareEstimates(pickup, dropoff)
      return res.status(200).json(estimates)
    } catch (error) {
      return next(error)
    }
  },

  createRide: async (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    try {
      const { pickup, dropoff, rideName, pickupTime } = req.body
      const result = await rideService.createRide({
        riderId: req.user._id,
        pickup,
        dropoff,
        rideName,
        pickupTime
      })

      return res.status(201).json({
        message: 'Ride request created.',
        ride: result.ride,
        otp: result.otp
      })
    } catch (error) {
      return next(error)
    }
  },

  getCaptainRideBoard: async (req, res, next) => {
    try {
      const rideBoard = await rideService.getCaptainRideBoard(req.captain)
      return res.status(200).json(rideBoard)
    } catch (error) {
      return next(error)
    }
  },

  acceptRide: async (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    try {
      const ride = await rideService.acceptRide({
        rideId: req.params.rideId,
        captainId: req.captain._id
      })

      return res.status(200).json({ message: 'Ride accepted.', ride })
    } catch (error) {
      return next(error)
    }
  },

  cancelAcceptedRide: async (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    try {
      const ride = await rideService.cancelAcceptedRide({
        rideId: req.params.rideId,
        captainId: req.captain._id
      })

      return res.status(200).json({
        message: 'Ride canceled and returned to the available queue.',
        ride
      })
    } catch (error) {
      return next(error)
    }
  },

  verifyRideOtp: async (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    try {
      const ride = await rideService.verifyRideOtp({
        rideId: req.params.rideId,
        captainId: req.captain._id,
        otp: req.body.otp
      })

      return res.status(200).json({ message: 'Ride code verified.', ride })
    } catch (error) {
      return next(error)
    }
  },

  completeRide: async (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    try {
      const ride = await rideService.completeRide({
        rideId: req.params.rideId,
        captainId: req.captain._id
      })

      return res.status(200).json({ message: 'Ride completed.', ride })
    } catch (error) {
      return next(error)
    }
  },

  completeRideByRider: async (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    try {
      const ride = await rideService.completeRideByRider({
        rideId: req.params.rideId,
        riderId: req.user._id
      })

      return res.status(200).json({ message: 'Ride completed.', ride })
    } catch (error) {
      return next(error)
    }
  },
  getRiderRideById: async (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    try {
      const data = await rideService.getRiderRideById({
        rideId: req.params.rideId,
        riderId: req.user._id
      })

      return res.status(200).json(data)
    } catch (error) {
      return next(error)
    }
  },


}

export default rideController
