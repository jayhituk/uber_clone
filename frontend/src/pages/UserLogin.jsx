import { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { UserDataContext } from '../context/UserContext'
import AuthLayout from '../components/auth/AuthLayout'

const UserLogin = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [requiresVerification, setRequiresVerification] = useState(false)

  const navigate = useNavigate()
  const { setUser } = useContext(UserDataContext)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setRequiresVerification(false)

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/users/login`,
        { email, password }
      )

      setUser(response.data.user)
      localStorage.setItem('token', response.data.token)
      navigate('/login_home')
      setEmail('')
      setPassword('')
    } catch (requestError) {
      setRequiresVerification(requestError.response?.status === 403)
      setError(
        requestError.response?.data?.message ||
          'Unable to sign in. Please check your connection and try again.'
      )
    }
  }

  return (
    <AuthLayout
      eyebrow="Your city, your way"
      headline="Good to see you again."
      description="Sign in to pick up where you left off and get moving."
      footnote="A smoother ride starts here."
    >
      <div>
        <p className="text-sm font-semibold text-slate-500">Welcome back</p>
        <h2 className="mt-2 text-[1.75rem] font-semibold leading-9 tracking-tight text-slate-950 sm:text-4xl">
          Sign in to your account
        </h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Enter your email and password to continue.
        </p>
      </div>

      <form className="mt-6 space-y-4 sm:mt-9 sm:space-y-5" onSubmit={handleSubmit}>
        {error && (
          <div>
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
            {requiresVerification && (
              <Link
                to="/verify-email/user"
                state={{ email }}
                className="mt-2 inline-block text-sm font-semibold text-slate-900 underline underline-offset-4"
              >
                Verify your email
              </Link>
            )}
          </div>
        )}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-800">
            Email address
          </label>
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            className="mt-2 h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-neutral-900 focus:bg-white focus:ring-4 focus:ring-neutral-900/10 sm:h-12 sm:px-4"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-800">
            Password
          </label>
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            className="mt-2 h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-neutral-900 focus:bg-white focus:ring-4 focus:ring-neutral-900/10 sm:h-12 sm:px-4"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              name="remember"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-neutral-950 focus:ring-neutral-900"
            />
            Remember me
          </label>
          <span className="text-sm text-slate-400">Forgot password?</span>
        </div>

        <button
          type="submit"
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus:outline-none focus:ring-4 focus:ring-neutral-900/20 active:scale-[0.99]"
        >
          Sign in
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-slate-600">
        Don&apos;t have an account?{' '}
        <Link
          to="/Signup"
          className="font-semibold text-neutral-950 underline decoration-slate-300 underline-offset-4 transition hover:decoration-neutral-950"
        >
          Create one
        </Link>
      </p>
    </AuthLayout>
  )
}

export default UserLogin
