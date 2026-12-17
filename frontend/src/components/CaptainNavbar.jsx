import { Link } from 'react-router-dom'

const CaptainNavbar = () => {
  return (
    <div>
        <header className="flex items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 shadow-sm sm:px-7">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-neutral-950 text-lg font-bold text-white">
              R
            </span>
            <span className="hidden rounded-lg px-3 py-2 text-xl font-semibold text-slate-950 transition hover:bg-slate-100 sm:inline-flex">
              Ride Captain
            </span>
          </Link>
          <nav aria-label="Captain navigation" className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/help"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Help
            </Link>
            <Link
              to="/CaptainProfile"
              className=" rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 "
            >
              Profile
            </Link>
            <Link
              to="/CaptainLogout"
              className="rounded-lg bg-neutral-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              Sign out
            </Link>
          </nav>
        </header>
    </div>
  )
}
// text-xl font-semibold tracking-tight text-slate-950
export default CaptainNavbar
