import express from 'express'
import { body, param, query } from 'express-validator'
import rideController from '../controllers/ride.controller.js'
import {
  authCaptain,
  authMiddleware
} from '../middlewares/auth.middleware.js'

const router = express.Router()

router.get(
  '/estimate',
  query('pickup')
    .isString()
    .trim()
    .isLength({ min: 3, max: 250 })
    .withMessage('Pickup must be between 3 and 250 characters'),
  query('dropoff')
    .isString()
    .trim()
    .isLength({ min: 3, max: 250 })
    .withMessage('Dropoff must be between 3 and 250 characters'),
  rideController.getFareEstimates
)

router.post(
  '/create',
  authMiddleware,
  body('pickup')
    .isString()
    .trim()
    .isLength({ min: 3, max: 250 })
    .withMessage('Pickup must be between 3 and 250 characters'),
  body('dropoff')
    .isString()
    .trim()
    .isLength({ min: 3, max: 250 })
    .withMessage('Dropoff must be between 3 and 250 characters'),
  body('rideName')
    .isIn(['Uber Moto', 'Auto', 'Uber Go', 'Premier', 'Uber XL'])
    .withMessage('Invalid ride type'),
  body('pickupTime')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Pickup time is too long'),
  rideController.createRide
)

router.get('/available', authCaptain, rideController.getCaptainRideBoard)
router.get(
  '/:rideId',
  authMiddleware,
  param('rideId').isMongoId().withMessage('Invalid ride id'),
  rideController.getRiderRideById
)


router.post(
  '/:rideId/accept',
  authCaptain,
  param('rideId').isMongoId().withMessage('Invalid ride id'),
  rideController.acceptRide
)

router.post(
  '/:rideId/cancel',
  authCaptain,
  param('rideId').isMongoId().withMessage('Invalid ride id'),
  rideController.cancelAcceptedRide
)

router.post(
  '/:rideId/verify-otp',
  authCaptain,
  param('rideId').isMongoId().withMessage('Invalid ride id'),
  body('otp')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Ride code must contain six digits')
    .hide(),
  rideController.verifyRideOtp
)

router.post(
  '/:rideId/complete',
  authCaptain,
  param('rideId').isMongoId().withMessage('Invalid ride id'),
  rideController.completeRide
)

router.post(
  '/:rideId/complete-by-rider',
  authMiddleware,
  param('rideId').isMongoId().withMessage('Invalid ride id'),
  rideController.completeRideByRider
)


export default router
