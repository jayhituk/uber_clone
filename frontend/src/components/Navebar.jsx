import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { Globe, ChevronDown } from 'lucide-react'
import { UserDataContext } from '../context/UserContext'

const Navbar = () => {
  const { user } = useContext(UserDataContext)
  const isLoggedIn = Boolean(user?.email)
  const homePath = isLoggedIn ? '/login_home' : '/'

  return (
    <>
      {/* Main Top Navbar */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between bg-black px-4 text-white md:px-16">
        <div className="flex items-center space-x-6">
          <Link to={homePath} className="text-2xl font-normal tracking-tight">
            Uber
          </Link>

          <nav className="hidden items-center space-x-1 text-sm font-medium md:flex">
            <Link to={homePath} className="rounded-full bg-neutral-800 px-3.5 py-2">
              Ride
            </Link>
            <Link
              to="/CaptainLogin"
              className="rounded-full px-3.5 py-2 transition hover:bg-neutral-800"
            >
              Drive
            </Link>
            <a
              href="#explore"
              className="rounded-full px-3.5 py-2 transition hover:bg-neutral-800"
            >
              Travel
            </a>
            <Link
              to="/CaptainSignup"
              className="rounded-full px-3.5 py-2 transition hover:bg-neutral-800"
            >
              Business
            </Link>
            <button
              type="button"
              className="flex items-center gap-1 rounded-full px-3.5 py-2 transition hover:bg-neutral-800"
            >
              About <ChevronDown className="h-4 w-4" />
            </button>
          </nav>
        </div>

        <div className="flex items-center space-x-2 text-sm font-medium">
          <button
            type="button"
            className="hidden items-center gap-1.5 rounded-full px-3 py-2 transition hover:bg-neutral-800 sm:flex"
          >
            <Globe className="h-4 w-4" /> EN
          </button>
          <Link
            to="/help"
            className="rounded-full px-3 py-2 transition hover:bg-neutral-800"
          >
            Help
          </Link>

          {isLoggedIn ? (
            <>
              <Link
                to="/Profile"
                className="rounded-full px-3 py-2 transition hover:bg-neutral-800"
              >
                {user.fullName?.firstname || 'Profile'}
              </Link>
              <Link
                to="/logout"
                className="rounded-full bg-white px-3.5 py-2 font-medium text-black transition hover:bg-neutral-200"
              >
                Sign out
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/Login"
                className="rounded-full px-3 py-2 transition hover:bg-neutral-800"
              >
                Log in
              </Link>
              <Link
                to="/Signup"
                className="rounded-full bg-white px-3.5 py-2 font-medium text-black transition hover:bg-neutral-200"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Secondary Sub-Navbar */}
      <div className="flex h-14 items-center justify-between border-b border-gray-100 bg-white px-4 md:px-16">
        <h2 className="text-xl font-bold tracking-tight text-black">Ride</h2>
        <nav className="hidden items-center space-x-6 text-sm text-neutral-500 lg:flex">
          <a href="#request-ride" className="font-medium text-black">
            Request a ride
          </a>
          <a href="#explore" className="transition hover:text-black">
            Reserve a ride
          </a>
          <a href="#request-ride" className="transition hover:text-black">
            See prices
          </a>
          <a href="#explore" className="transition hover:text-black">
            Explore ride options
          </a>
          <a href="#explore" className="transition hover:text-black">
            Airport rides
          </a>
        </nav>
      </div>
    </>
  )
}

export default Navbar