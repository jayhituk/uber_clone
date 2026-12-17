import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import userModel from './models/user.models.js'
import captainModel from './models/captain.model.js'
import rideModel from './models/ride.model.js'
import blacklistModel from './models/blacklist.Model.js'

let io = null
const ACTIVE_RIDE_STATUSES = ['accepted', 'in_progress']

const isValidCoordinate = (lat, lng) =>
  Number.isFinite(lat) &&
  Number.isFinite(lng) &&
  lat >= -90 &&
  lat <= 90 &&
  lng >= -180 &&
  lng <= 180

const extractSocketToken = (socket) => {
  const authToken = socket.handshake.auth?.token
  const headerToken = socket.handshake.headers?.authorization?.match(
    /^Bearer\s+(.+)$/i
  )?.[1]
  const raw = authToken || headerToken

  if (typeof raw !== 'string') return null
  return raw.trim().replace(/^(['"])(.*)\1$/, '$2').trim()
}

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || '*',
      methods: ['GET', 'POST'],
      credentials: true
    }
  })

  // Authenticate every socket connection with the same JWT + blacklist rules
  io.use(async (socket, next) => {
    try {
      const token = extractSocketToken(socket)
      const role = socket.handshake.auth?.role // 'user' | 'captain'

      if (!token || !['user', 'captain'].includes(role)) {
        return next(new Error('Authentication error: token and role are required'))
      }

      const blacklisted = await blacklistModel.findOne({ token })
      if (blacklisted) {
        return next(new Error('Authentication error: token revoked'))
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      const account =
        role === 'captain'
          ? await captainModel.findById(decoded._id).select('_id isVerified')
          : await userModel.findById(decoded._id).select('_id isVerified')

      if (!account || !account.isVerified) {
        return next(new Error('Authentication error: invalid or unverified account'))
      }

      socket.userId = account._id.toString()
      socket.role = role
      return next()
    } catch {
      return next(new Error('Authentication error: invalid token'))
    }
  })

  io.on('connection', async (socket) => {
    const { userId, role } = socket

    try {
      if (role === 'captain') {
        await captainModel.findByIdAndUpdate(userId, { socketId: socket.id })
      } else {
        await userModel.findByIdAndUpdate(userId, { socketId: socket.id })
      }
    } catch (err) {
      console.error('Failed to persist socketId:', err)
    }

    // Join a specific ride room so both rider & captain receive live updates
    socket.on('join-ride', async ({ rideId }) => {
      if (!rideId) return
      try {
        const query =
          role === 'captain'
            ? { _id: rideId, captain: userId, status: { $in: ACTIVE_RIDE_STATUSES } }
            : { _id: rideId, rider: userId, status: { $in: ACTIVE_RIDE_STATUSES } }

        const ride = await rideModel.findOne(query).select('_id')
        if (ride) {
          socket.join(`ride:${ride._id.toString()}`)
        }
      } catch (err) {
        console.error('join-ride error:', err)
      }
    })

    // Captain sends live GPS -> saved to DB + streamed to assigned Rider
    socket.on('update-location-captain', async ({ location, rideId }) => {
      if (role !== 'captain') return
      const lat = Number(location?.lat)
      const lng = Number(location?.lng)
      if (!isValidCoordinate(lat, lng)) return

      try {
        await captainModel.findByIdAndUpdate(userId, {
          location: { lat, lng }
        })

        const rideQuery = rideId
          ? { _id: rideId, captain: userId, status: { $in: ACTIVE_RIDE_STATUSES } }
          : { captain: userId, status: { $in: ACTIVE_RIDE_STATUSES } }

        const activeRide = await rideModel
          .findOne(rideQuery)
          .populate('rider', 'socketId')

        if (!activeRide) return

        const payload = {
          rideId: activeRide._id.toString(),
          captainId: userId,
          location: { lat, lng },
          updatedAt: new Date().toISOString()
        }

        // Send to ride room and directly to rider's socketId as fallback
        io.to(`ride:${activeRide._id.toString()}`).emit(
          'captain-location-update',
          payload
        )
        if (activeRide.rider?.socketId) {
          io.to(activeRide.rider.socketId).emit('captain-location-update', payload)
        }
      } catch (err) {
        console.error('update-location-captain error:', err)
      }
    })

    // Rider sends live GPS -> saved to DB + streamed to assigned Captain
    socket.on('update-location-rider', async ({ location, rideId }) => {
      if (role !== 'user') return
      const lat = Number(location?.lat)
      const lng = Number(location?.lng)
      if (!isValidCoordinate(lat, lng)) return

      try {
        await userModel.findByIdAndUpdate(userId, {
          location: { lat, lng }
        })

        const rideQuery = rideId
          ? { _id: rideId, rider: userId, status: { $in: ACTIVE_RIDE_STATUSES } }
          : { rider: userId, status: { $in: ACTIVE_RIDE_STATUSES } }

        const activeRide = await rideModel
          .findOne(rideQuery)
          .populate('captain', 'socketId')

        if (!activeRide) return

        const payload = {
          rideId: activeRide._id.toString(),
          riderId: userId,
          location: { lat, lng },
          updatedAt: new Date().toISOString()
        }

        io.to(`ride:${activeRide._id.toString()}`).emit(
          'rider-location-update',
          payload
        )
        if (activeRide.captain?.socketId) {
          io.to(activeRide.captain.socketId).emit('rider-location-update', payload)
        }
      } catch (err) {
        console.error('update-location-rider error:', err)
      }
    })

    socket.on('disconnect', async () => {
      try {
        if (role === 'captain') {
          await captainModel.updateOne(
            { _id: userId, socketId: socket.id },
            { $set: { socketId: null } }
          )
        } else {
          await userModel.updateOne(
            { _id: userId, socketId: socket.id },
            { $set: { socketId: null } }
          )
        }
      } catch (err) {
        console.error('Socket disconnect cleanup error:', err)
      }
    })
  })

  return io
}

export const sendMessageToSocketId = (socketId, event, data) => {
  if (io && socketId) {
    io.to(socketId).emit(event, data)
  }
}

export const emitToRideRoom = (rideId, event, data) => {
  if (io && rideId) {
    io.to(`ride:${rideId}`).emit(event, data)
  }
}
