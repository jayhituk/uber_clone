import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import ProfileLayout, {
  ProfileInfoCard
} from '../components/profile/ProfileLayout'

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

  const fullName =
    [user?.fullName?.firstname, user?.fullName?.lastname]
      .filter(Boolean)
      .join(' ') || '—'

  return (
    <ProfileLayout
      logoutPath="/logout"
      sectionLabel="Account"
      title="Your profile"
      subtitle="Review your personal details and account preferences."
      avatarText={fullName === '—' ? 'R' : fullName.charAt(0).toUpperCase()}
      sidebarLabel="Personal account"
      sidebarTitle={isLoading ? 'Loading...' : fullName}
      sidebarEmail={user?.email}
      sidebarNote="Your account information is loaded from your rider profile."
    >
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      <ProfileInfoCard
        title="Personal information"
        subtitle="Basic details associated with your account."
        badge={user ? 'Profile loaded' : 'Rider profile'}
        fields={[
          { label: 'Full name', value: isLoading ? 'Loading...' : fullName },
          {
            label: 'Email address',
            value: isLoading ? 'Loading...' : user?.email || '—',
            className: 'break-all'
          },
          {
            label: 'Account ID',
            value: isLoading ? 'Loading...' : user?._id || '—',
            className: 'break-all'
          },
          { label: 'Account type', value: 'Rider' }
        ]}
      />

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
    </ProfileLayout>
  )
}

export default UserProfile
