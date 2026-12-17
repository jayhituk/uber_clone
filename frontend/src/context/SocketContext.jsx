import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { io } from 'socket.io-client'
import { UserDataContext } from './UserContext'
import { CaptainDataContext } from './CaptainContext'

export const SocketContext = createContext(null)

export const useSocket = () => useContext(SocketContext)

const SocketProvider = ({ children }) => {
  const { user } = useContext(UserDataContext)
  const { captain } = useContext(CaptainDataContext)
  const [socket, setSocket] = useState(null)
  const [isConnected, setIsConnected] = useState(false)

  const role = captain?._id ? 'captain' : user?._id ? 'user' : null
  const accountId = captain?._id || user?._id || null

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token || !role || !accountId) {
      setSocket(null)
      setIsConnected(false)
      return undefined
    }

    const nextSocket = io(import.meta.env.VITE_BASE_URL, {
      auth: { token, role },
      transports: ['websocket', 'polling']
    })

    nextSocket.on('connect', () => {
      setIsConnected(true)
    })

    nextSocket.on('disconnect', () => {
      setIsConnected(false)
    })

    nextSocket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message)
      setIsConnected(false)
    })

    setSocket(nextSocket)

    return () => {
      nextSocket.disconnect()
      setSocket(null)
      setIsConnected(false)
    }
  }, [role, accountId])

  const joinRide = useCallback(
    (rideId) => {
      if (socket && rideId) {
        socket.emit('join-ride', { rideId })
      }
    },
    [socket]
  )

  const emitCaptainLocation = useCallback(
    (location, rideId = null) => {
      if (socket && location) {
        socket.emit('update-location-captain', { location, rideId })
      }
    },
    [socket]
  )

  const emitRiderLocation = useCallback(
    (location, rideId = null) => {
      if (socket && location) {
        socket.emit('update-location-rider', { location, rideId })
      }
    },
    [socket]
  )

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        role,
        joinRide,
        emitCaptainLocation,
        emitRiderLocation
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}

export default SocketProvider
