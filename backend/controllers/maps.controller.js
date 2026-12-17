import { validationResult } from 'express-validator'
import mapsServices from '../services/maps.services.js'

const getCoordinates = async (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })

  }
  const address = req.query.address

  try {
    const coordinates = await mapsServices.getAddressCoordinate(address)
    return res.status(200).json(coordinates)
  } catch (error) {
    return next(error)
  }
}

const getAddressSuggestions = async (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }

  try {
    const suggestions = await mapsServices.getAddressSuggestions(
      req.query.input
    )
    return res.status(200).json({ suggestions })
  } catch (error) {
    return next(error)
  }
}

const getDistanceTime = async (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }

  try {
    const result = await mapsServices.getDistanceTime(
      req.query.origin,
      req.query.destination
    )
    return res.status(200).json(result)
  } catch (error) {
    return next(error)
  }
}

const getLiveRoute = async (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }

  try {
    const { originLat, originLng, destLat, destLng } = req.query
    const route = await mapsServices.getLiveRouteByCoordinates(
      originLat,
      originLng,
      destLat,
      destLng
    )
    return res.status(200).json(route)
  } catch (error) {
    return next(error)
  }
}

export default {
  getCoordinates,
  getAddressSuggestions,
  getDistanceTime,
  getLiveRoute
}



