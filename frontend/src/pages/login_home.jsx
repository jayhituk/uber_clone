import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import ExploreServices from '../components/ExploreServices'
import Navbar from '../components/Navebar'
import PlanForLater from '../components/PlanForLater'
import PromoBanner from '../components/PromeBanner'
import RequestRideHero from '../components/RequestRideHero'

const LoginHome = () => {
  const location = useLocation()
  const [pickupTime, setPickupTime] = useState('Pickup now')
  const [scheduledPickup, setScheduledPickup] = useState(null)

  useEffect(() => {
    if (!location.hash) return

    document.getElementById(location.hash.slice(1))?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }, [location.hash])

  const handleSelectPickupTime = (time) => {
    document.getElementById('request-ride')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
    setPickupTime(time)

    if (time === 'Pickup now') {
      setScheduledPickup(null)
    }
  }

  const handleSchedulePickup = (schedule) => {
    setScheduledPickup(schedule)
    setPickupTime('Schedule for later')
    document.getElementById('request-ride')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
        <RequestRideHero
          pickupTime={pickupTime}
          setPickupTime={handleSelectPickupTime}
          scheduledPickup={scheduledPickup}
        />
        <PromoBanner />
        <PlanForLater onNext={handleSchedulePickup} />
        <ExploreServices />
      </main>
    </div>
  )
}

export default LoginHome
