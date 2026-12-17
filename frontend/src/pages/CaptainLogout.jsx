import { useContext, useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { CaptainDataContext } from '../context/CaptainContext'

const CaptainLogout = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { setCaptain } = useContext(CaptainDataContext)

  const handleLogout = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/CaptainLogin', { replace: true })
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      await axios.post(
        `${import.meta.env.VITE_BASE_URL}/captains/logout`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      localStorage.removeItem('token')
      setCaptain(null)
      navigate('/CaptainLogin', { replace: true })
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        localStorage.removeItem('token')
        setCaptain(null)
        navigate('/CaptainLogin', { replace: true })
        return
      }

      setError(
        requestError.response?.data?.message ||
          'Unable to sign out. Please try again.'
      )
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-semibold text-slate-950">Sign out</h1>
        <p className="mt-2 text-sm text-slate-600">
          Are you sure you want to sign out of your captain account?
        </p>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-800">
            {error}
          </p>
        )}
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={handleLogout}
            disabled={isSubmitting}
            className="rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSubmitting ? 'Signing out...' : 'Sign out'}
          </button>
          <Link
            to="/CaptainLogin_home"
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-800"
          >
            Cancel
          </Link>
        </div>
      </section>
    </main>
  )
}

export default CaptainLogout
