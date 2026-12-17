import express from 'express'
import { query } from 'express-validator'
import mapsController from '../controllers/maps.controller.js'

const router = express.Router()

router.get(
  '/autocomplete',
  query('input')
    .trim()
    .notEmpty()
    .withMessage('Search text is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Search text must be between 3 and 200 characters'),
  mapsController.getAddressSuggestions
)

router.get(
    '/get-coordinates',
    query('address')
        .trim()
        .notEmpty()
        .withMessage('Address is required')
        .isString()
        .isLength({ min: 3, max: 250 })
        .withMessage('Address must be between 3 and 250 characters'),
    mapsController.getCoordinates
)

router.get('/get-distance-time',
  query('origin')
    .trim()
    .notEmpty()
    .isLength({ min: 3, max: 250 })
    .withMessage('Origin must be between 3 and 250 characters'),
  query('destination')
    .trim()
    .notEmpty()
    .isLength({ min: 3, max: 250 })
    .withMessage('Destination must be between 3 and 250 characters'),
  mapsController.getDistanceTime
)

router.get(
  '/get-route',
  query('originLat').isFloat({ min: -90, max: 90 }).withMessage('Invalid originLat'),
  query('originLng').isFloat({ min: -180, max: 180 }).withMessage('Invalid originLng'),
  query('destLat').isFloat({ min: -90, max: 90 }).withMessage('Invalid destLat'),
  query('destLng').isFloat({ min: -180, max: 180 }).withMessage('Invalid destLng'),
  mapsController.getLiveRoute
)


export default router
