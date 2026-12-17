import { useContext, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { UserDataContext } from '../context/UserContext'
import { CaptainDataContext } from '../context/CaptainContext'

const VerifyEmail = ({ role }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const { setUser } = useContext(UserDataContext)
  const { setCaptain } = useContext(CaptainDataContext)
  const isCaptain = role === 'captain'
  const apiPath = isCaptain ? 'captains' : 'users'
  const [email, setEmail] = useState(location.state?.email || '')
  const [code, setCode] = useState('')
  const [error, setError] = useState(location.state?.error || '')
  const [notice, setNotice] = useState(location.state?.notice || '')
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)

  const getRequestMessage = (requestError, fallback) =>
    requestError.response?.data?.message ||
    requestError.response?.data?.errors?.[0]?.msg ||
    fallback

  const handleVerify = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    setIsVerifying(true)

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/${apiPath}/verify-email`,
        { email: email.trim(), code }
      )

      localStorage.setItem('token', response.data.token)
      if (isCaptain) {
        setCaptain(response.data.captain)
        navigate('/CaptainLogin_home', { replace: true })
      } else {
        setUser(response.data.user)
        navigate('/login_home', { replace: true })
      }
    } catch (requestError) {
      setError(
        getRequestMessage(requestError, 'Unable to verify your email. Please try again.')
      )
    } finally {
      setIsVerifying(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setNotice('')
    setIsResending(true)

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/${apiPath}/resend-verification`,
        { email: email.trim() }
      )
      setNotice(response.data.message)
    } catch (requestError) {
      setError(
        getRequestMessage(requestError, 'Unable to resend the code. Please try again.')
      )
    } finally {
      setIsResending(false)
    }
  }

  const accountName = isCaptain ? 'captain' : 'rider'

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/10 sm:p-9">
        <Link to="/" className="inline-flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-neutral-950 font-bold text-white">
            R
          </span>
          <span className="text-lg font-semibold text-neutral-950">Ride</span>
        </Link>

        <p className="mt-8 text-sm font-semibold text-slate-500">
          {isCaptain ? 'Captain account' : 'Rider account'}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Verify your email
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Enter the 6-digit code sent to your email to finish creating your {accountName} account.
        </p>

        {error && (
          <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </p>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleVerify}>
          <div>
            <label htmlFor="verification-email" className="block text-sm font-medium text-slate-800">
              Email address
            </label>
            <input
              id="verification-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-neutral-900 focus:bg-white focus:ring-4 focus:ring-neutral-900/10"
            />
          </div>

          <div>
            <label htmlFor="verification-code" className="block text-sm font-medium text-slate-800">
              Verification code
            </label>
            <input
              id="verification-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-center text-lg tracking-[0.35em] outline-none focus:border-neutral-900 focus:bg-white focus:ring-4 focus:ring-neutral-900/10"
            />
          </div>

          <button
            type="submit"
            disabled={isVerifying || isResending}
            className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isVerifying ? 'Verifying...' : 'Verify email'}
          </button>
        </form>

        <button
          type="button"
          onClick={handleResend}
          disabled={!email.trim() || isVerifying || isResending}
          className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isResending ? 'Sending code...' : 'Resend verification code'}
        </button>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already verified?{' '}
          <Link
            to={isCaptain ? '/CaptainLogin' : '/Login'}
            className="font-semibold text-neutral-950 underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  )
}

export default VerifyEmail
