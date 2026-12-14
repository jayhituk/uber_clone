import { useContext, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import axios from 'axios'
import { CaptainDataContext } from '../context/CaptainContext'

const CaptainProtectedWrapper = ({ children }) => {
  const token = localStorage.getItem('token')
  const { setCaptain } = useContext(CaptainDataContext)
  const [isLoading, setIsLoading] = useState(Boolean(token))
  const [error, setError] = useState('')
  const [shouldRedirect, setShouldRedirect] = useState(false)

  useEffect(() => {
    if (!token) {
      return
    }

    let isActive = true

    axios
      .get(`${import.meta.env.VITE_BASE_URL}/captains/profile`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((response) => {
        if (isActive) {
          setCaptain(response.data.captain)
          setIsLoading(false)
        }
      })
      .catch((requestError) => {
        if (isActive) {
          if (requestError.response?.status === 401) {
            localStorage.removeItem('token')
            setShouldRedirect(true)
          } else {
            setError(
              requestError.response?.data?.message ||
                'Unable to verify your captain account. Please try again.'
            )
          }
          setIsLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [token, setCaptain])

  if (!token || shouldRedirect) {
    return <Navigate to="/CaptainLogin" replace />
  }

  if (isLoading) {
    return <p className="p-6 text-center text-slate-600">Loading captain profile...</p>
  }

  if (error) {
    return (
      <main className="mx-auto max-w-xl p-6">
        <p role="alert" className="text-sm text-red-800">
          {error}
        </p>
        <Link
          to="/CaptainLogin"
          className="mt-4 inline-block text-sm font-semibold text-slate-900 underline"
        >
          Return to captain sign in
        </Link>
      </main>
    )
  }

  return children
}

export default CaptainProtectedWrapper
