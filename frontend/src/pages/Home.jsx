import { Link } from 'react-router-dom'

const Home = () => {
  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl shadow-slate-900/10 sm:min-h-[calc(100vh-4rem)] sm:rounded-3xl">
        <header className="flex items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
          <Link to="/" className="inline-flex items-center gap-2">
            <img className="h-9 w-9 object-contain" src="/src/img/logo.png" alt="Ride" />
            <span className="text-lg font-semibold text-neutral-950 sm:text-xl">Ride</span>
          </Link>
          <Link
            to="/Login"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 sm:px-4"
          >
            Sign in
          </Link>
        </header>

        <section className="flex flex-1 items-center px-5 py-10 sm:px-8 lg:px-14">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              Move your way
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Welcome to Ride
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
              Request a ride or set up your account as a captain.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/Login"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-neutral-950 px-6 text-sm font-semibold text-white transition hover:bg-neutral-800"
              >
                Continue as rider
              </Link>
              <Link
                to="/CaptainLogin"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                Continue as captain
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export default Home
