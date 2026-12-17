import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'


const UserSignup = () => {
      const [firstname, setFirstname] = useState('')
      const [lastname, setLastname] = useState('')
      const [email, setEmail] = useState('')
      const [password, setPassword] = useState('')
      const [error, setError] = useState('')
      const [isSubmitting, setIsSubmitting] = useState(false)
      const navigate = useNavigate()

      const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setIsSubmitting(true)
        const newUser = {
          fullName: { firstname, lastname },
          email,
          password
        }

        try {
          await axios.post(`${import.meta.env.VITE_BASE_URL}/users/register`, newUser)
          navigate('/verify-email/user', { state: { email } })
          setPassword('')
        } catch (requestError) {
          if (
            requestError.response?.status === 503 ||
            requestError.response?.data?.verificationRequired
          ) {
            navigate('/verify-email/user', {
              state: {
                email,
                notice:
                  requestError.response?.status === 503
                    ? ''
                    : requestError.response?.data?.message,
                error:
                  requestError.response?.status === 503
                    ? requestError.response?.data?.message
                    : ''
              }
            })
            return
          }

          setError(
            requestError.response?.data?.message ||
              requestError.response?.data?.errors?.[0]?.msg ||
              'Unable to create your account. Please try again.'
          )
        } finally {
          setIsSubmitting(false)
        }

      }

  return (
    <main className="min-h-screen bg-slate-100 px-0 py-0 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto grid min-h-screen max-w-6xl overflow-hidden bg-white shadow-none sm:min-h-[calc(100vh-3rem)] sm:rounded-3xl sm:shadow-xl sm:shadow-slate-900/10 lg:grid-cols-2">
        <section className="relative hidden min-h-[680px] flex-col overflow-hidden bg-neutral-950 p-10 text-white lg:flex xl:p-14">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-36 -left-20 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute right-16 top-28 h-44 w-44 rounded-full bg-white/5 blur-3xl" />

          <Link to="/" className="relative z-10 inline-flex w-fit items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-lg font-bold text-neutral-950">
              R
            </span>
            <span className="text-xl font-semibold tracking-tight">Ride</span>
          </Link>

          <div className="relative z-10 mt-auto max-w-lg pb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">
              Make room for more
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight xl:text-5xl">
              Your next trip starts with an account.
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-white/65">
              Create an account to keep your ride details together and get
              moving when you are ready.
            </p>
          </div>

          <p className="relative z-10 text-sm text-white/45">
            Simple journeys, one ride at a time.
          </p>
        </section>

        <section className="flex items-start justify-center px-4 py-6 sm:items-center sm:px-12 sm:py-10 lg:px-14">
          <div className="w-full max-w-md">
            <Link to="/" className="mb-6 inline-flex items-center gap-2 sm:mb-10 lg:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-neutral-950 font-bold text-white">
                R
              </span>
              <span className="text-lg font-semibold text-neutral-950">Ride</span>
            </Link>

            <div>
              <p className="text-sm font-semibold text-slate-500">
                Get started
              </p>
              <h2 className="mt-2 text-[1.75rem] leading-9 font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Create your account
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                A few details and you will be ready to go.
              </p>
            </div>

            <form className="mt-6 space-y-4 sm:mt-8 sm:space-y-5" onSubmit={handleSubmit}>
              {error && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  {error}
                </p>
              )}
              <div className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-5">
                <div>
                  <label
                    htmlFor="firstname"
                    className="block text-sm font-medium text-slate-800"
                  >
                    First name
                  </label>
                  <input
                    value={firstname}
                    onChange={(event)=>setFirstname(event.target.value)}

                    id="firstname"
                    name="firstname"
                    type="text"
                    autoComplete="given-name"
                    placeholder="First name"
                    required
                    minLength={3}
                    className="mt-2 h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-neutral-900 focus:bg-white focus:ring-4 focus:ring-neutral-900/10 sm:h-12 sm:px-4"
                  />
                </div>
                <div>
                  <label
                    htmlFor="lastname"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Last name
                  </label>
                  <input
                    value={lastname}
                    onChange={(event)=>setLastname(event.target.value)}
                    id="lastname"
                    name="lastname"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Last name"
                    minLength={4}
                    className="mt-2 h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-neutral-900 focus:bg-white focus:ring-4 focus:ring-neutral-900/10 sm:h-12 sm:px-4"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-sm font-medium text-slate-800"
                >
                  Email address
                </label>
                <input
                value={email}
                    onChange={(event)=>setEmail(event.target.value)}
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  className="mt-2 h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-neutral-900 focus:bg-white focus:ring-4 focus:ring-neutral-900/10 sm:h-12 sm:px-4"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-sm font-medium text-slate-800"
                >
                  Password
                </label>
                <input
                  value={password}
                  onChange={(event)=>setPassword(event.target.value)}
                  id="signup-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a password"
                  required
                  minLength={6}
                  pattern="(?=.*[A-Za-z])(?=.*[0-9])[A-Za-z0-9]{6,}"
                  title="Use at least 6 letters and numbers, with at least one of each."
                  className="mt-2 h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-neutral-900 focus:bg-white focus:ring-4 focus:ring-neutral-900/10 sm:h-12 sm:px-4"
                />
                <p className="mt-2 text-xs text-slate-500">
                  Use at least 6 characters, including a letter and a number.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus:outline-none focus:ring-4 focus:ring-neutral-900/20 active:scale-[0.99]"
              >
                {isSubmitting ? 'Creating account...' : 'Create account'}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-600">
              Already have an account?{' '}
              <Link
                to="/Login"
                className="font-semibold text-neutral-950 underline decoration-slate-300 underline-offset-4 transition hover:decoration-neutral-950"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

export default UserSignup
