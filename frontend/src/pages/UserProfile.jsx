import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'



const UserProfile = () => {
  const token = localStorage.getItem('token')
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(Boolean(token))
  const [error, setError] = useState(
    token ? '' : 'Sign in as a user to view your profile.'
  )

  useEffect(() => {
    let isActive = true

    if (!token) {
      return () => {
        isActive = false
      }
    }

    axios
      .get(`${import.meta.env.VITE_BASE_URL}/users/profile`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((response) => {
        if (isActive) {
          setUser(response.data.user)
          setIsLoading(false)
        }
      })
      .catch((requestError) => {
        if (isActive) {
          setError(
            requestError.response?.data?.message ||
              'Unable to load user profile. Please try signing in again.'
          )
          setIsLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [token])

  const fullName = [
    user?.fullName?.firstname,
    user?.fullName?.lastname
  ]
    .filter(Boolean)
    .join(' ') || '—'

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between gap-4 py-3">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-neutral-950 text-lg font-bold text-white">
              R
            </span>
            <span className="text-xl font-semibold tracking-tight text-slate-950">
              Ride
            </span>
          </Link>
          <Link
            to="/logout"
            className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white hover:text-slate-950"
          >
            Sign out
          </Link>
        </header>

        <section className="pb-8 pt-6 sm:pb-10 sm:pt-12">
          <p className="text-sm font-semibold text-slate-500">Account</p>
          <h1 className="mt-2 text-[1.75rem] leading-9 font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Your profile
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Review your personal details and account preferences.
          </p>
        </section>

        <div className="grid gap-6 pb-12 lg:grid-cols-[minmax(240px,0.8fr)_2fr]">
          <aside className="rounded-3xl bg-neutral-950 p-7 text-white shadow-lg shadow-slate-900/10 sm:p-9">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-2xl font-semibold text-neutral-950">
              {fullName === '—' ? 'R' : fullName.charAt(0).toUpperCase()}
            </div>
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
              Personal account
            </p>
            <h2 className="mt-3 text-2xl font-semibold">
              {isLoading ? 'Loading...' : fullName}
            </h2>
            <p className="mt-2 break-all text-sm text-white/65">
              {user?.email || '—'}
            </p>
            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="text-sm leading-6 text-white/65">
                Your account information is loaded from your rider profile.
              </p>
            </div>
          </aside>

          <section className="space-y-6">
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {error}
              </p>
            )}

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">
                    Personal information
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Basic details associated with your account.
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {user ? 'Profile loaded' : 'Rider profile'}
                </span>
              </div>

              <dl className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Full name
                  </dt>
                  <dd className="mt-2 text-sm font-medium text-slate-900">
                    {isLoading ? 'Loading...' : fullName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Email address
                  </dt>
                  <dd className="mt-2 break-all text-sm font-medium text-slate-900">
                    {isLoading ? 'Loading...' : user?.email || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Account ID
                  </dt>
                  <dd className="mt-2 break-all text-sm font-medium text-slate-900">
                    {isLoading ? 'Loading...' : user?._id || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Account type
                  </dt>
                  <dd className="mt-2 text-sm font-medium text-slate-900">
                    Rider
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-lg font-semibold text-slate-950">
                Ready to get started?
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Sign in or create an account to manage your ride profile.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/Login"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus:outline-none focus:ring-4 focus:ring-neutral-900/20"
                >
                  Sign in
                </Link>
                <Link
                  to="/Signup"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-900/10"
                >
                  Create account
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default UserProfile
