import { useContext } from 'react'
import { CaptainDataContext } from '../context/CaptainContext'
import ProfileLayout, {
  ProfileInfoCard
} from '../components/profile/ProfileLayout'

const CaptainProfile = () => {
  const { captain } = useContext(CaptainDataContext)

  const fullName =
    [captain?.fullName?.firstname, captain?.fullName?.lastname]
      .filter(Boolean)
      .join(' ') || '—'

  return (
    <ProfileLayout
      logoutPath="/CaptainLogout"
      sectionLabel="Captain account"
      title="Captain profile"
      subtitle="Review your driver information and registered vehicle."
      avatarText={fullName === '—' ? 'C' : fullName.charAt(0).toUpperCase()}
      sidebarLabel="Captain profile"
      sidebarTitle={fullName}
      sidebarEmail={captain?.email}
      sidebarBadge={captain ? 'Captain profile' : 'Profile'}
      sidebarNote="Your captain and vehicle information is loaded from your account."
    >
      <ProfileInfoCard
        title="Personal information"
        subtitle="Contact and account details."
        fields={[
          { label: 'Full name', value: fullName },
          {
            label: 'Email address',
            value: captain?.email || '—',
            className: 'break-all'
          },
          { label: 'Captain status', value: captain?.status || '—' },
          { label: 'Account type', value: 'Captain' }
        ]}
      />

      <ProfileInfoCard
        title="Registered vehicle"
        subtitle="Vehicle details associated with your captain account."
        fields={[
          {
            label: 'Vehicle type',
            value: captain?.vehicle?.vehicleType || '—',
            className: 'capitalize'
          },
          { label: 'Color', value: captain?.vehicle?.color || '—' },
          { label: 'Plate number', value: captain?.vehicle?.plateNumber || '—' },
          { label: 'Passenger capacity', value: captain?.vehicle?.capacity ?? '—' }
        ]}
      />
    </ProfileLayout>
  )
}

export default CaptainProfile
