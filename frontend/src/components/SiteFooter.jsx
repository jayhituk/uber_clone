import { Link } from 'react-router-dom'

const SiteFooter = () => (
  <footer className="border-t border-neutral-200 bg-white px-4 py-8 text-neutral-700 sm:px-6 lg:px-8">
    <div className="mx-auto flex max-w-6xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <Link to="/" className="text-lg font-semibold tracking-tight text-black">
        Ride
      </Link>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
        <Link to="/help" className="transition hover:text-black">
          Help
        </Link>
        <Link to="/CaptainLogin" className="transition hover:text-black">
          Drive with Ride
        </Link>
        <Link to="/Login" className="transition hover:text-black">
          Rider sign in
        </Link>
      </nav>
      <p className="text-xs text-neutral-500">
        © {new Date().getFullYear()} Ride
      </p>
    </div>
  </footer>
)

export default SiteFooter
