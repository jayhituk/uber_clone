import { Link } from 'react-router-dom'
import Navbar from '../components/Navebar'

const Help = () => (
  <div className="min-h-screen bg-white text-black">
    <Navbar />
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold text-neutral-500">Ride support</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
        How can we help?
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">
        Find the right place to get help with your rider or captain account.
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-neutral-200 p-6 sm:p-8">
          <h2 className="text-xl font-semibold">Rider help</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">
            Sign in to manage your account and get help with your rides.
          </p>
          <Link
            to="/Login"
            className="mt-6 inline-flex rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            Rider sign in
          </Link>
        </section>

        <section className="rounded-2xl border border-neutral-200 p-6 sm:p-8">
          <h2 className="text-xl font-semibold">Captain help</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">
            Sign in to view your captain profile and availability.
          </p>
          <Link
            to="/CaptainLogin"
            className="mt-6 inline-flex rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            Captain sign in
          </Link>
        </section>
      </div>
    </main>
  </div>
)

export default Help
