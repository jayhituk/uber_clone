import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { CaptainDataContext } from '../context/CaptainContext'

const CaptainProfile = () => {
  const { captain } = useContext(CaptainDataContext)

  const fullName = [
    captain?.fullName?.firstname,
    captain?.fullName?.lastname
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
            to="/CaptainLogout"
            className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white hover:text-slate-950"
          >
            Sign out
          </Link>
        </header>

        <section className="pb-8 pt-6 sm:pb-10 sm:pt-12">
          <p className="text-sm font-semibold text-slate-500">Captain account</p>
          <h1 className="mt-2 text-[1.75rem] leading-9 font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Captain profile
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Review your driver information and registered vehicle.
          </p>
        </section>

        <div className="grid gap-6 pb-12 lg:grid-cols-[minmax(240px,0.8fr)_2fr]">
          <aside className="rounded-3xl bg-neutral-950 p-7 text-white shadow-lg shadow-slate-900/10 sm:p-9">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-2xl font-semibold text-neutral-950">
              {fullName === '—' ? 'C' : fullName.charAt(0).toUpperCase()}
            </div>
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
              Captain profile
            </p>
            <h2 className="mt-3 text-2xl font-semibold">{fullName}</h2>
            <p className="mt-2 break-all text-sm text-white/65">
              {captain?.email || '—'}
            </p>
            <span className="mt-6 inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white/75">
              {captain ? 'Captain profile' : 'Profile'}
            </span>
            <p className="mt-6 border-t border-white/10 pt-6 text-sm leading-6 text-white/65">
              Your captain and vehicle information is loaded from your account.
            </p>
          </aside>

          <section className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  Personal information
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Contact and account details.
                </p>
              </div>

              <dl className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Full name
                  </dt>
                  <dd className="mt-2 text-sm font-medium text-slate-900">
                    {fullName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Email address
                  </dt>
                  <dd className="mt-2 break-all text-sm font-medium text-slate-900">
                    {captain?.email || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Captain status
                  </dt>
                  <dd className="mt-2 text-sm font-medium text-slate-900">
                    {captain?.status || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Account type
                  </dt>
                  <dd className="mt-2 text-sm font-medium text-slate-900">
                    Captain
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  Registered vehicle
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Vehicle details associated with your captain account.
                </p>
              </div>

              <dl className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Vehicle type
                  </dt>
                  <dd className="mt-2 text-sm font-medium capitalize text-slate-900">
                    {captain?.vehicle?.vehicleType || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Color
                  </dt>
                  <dd className="mt-2 text-sm font-medium text-slate-900">
                    {captain?.vehicle?.color || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Plate number
                  </dt>
                  <dd className="mt-2 text-sm font-medium text-slate-900">
                    {captain?.vehicle?.plateNumber || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Passenger capacity
                  </dt>
                  <dd className="mt-2 text-sm font-medium text-slate-900">
                    {captain?.vehicle?.capacity ?? '—'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap gap-3">
              {/* <Link
                to="/CaptainLogin"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus:outline-none focus:ring-4 focus:ring-neutral-900/20"
              >
                Captain sign in
              </Link>
              <Link
                to="/CaptainSignup"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-900/10"
              >
                Create captain account
              </Link> */}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default CaptainProfile
