import {
  BusFront,
  CalendarDays,
  CarFront,
  Clock3,
  MapPin,
  Package
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import ServiceCard from './ServiceCard'

const ExploreServices = () => {
  const navigate = useNavigate()

  const services = [
    {
      title: 'Ride',
      slug: 'ride',
      description: 'Go anywhere with Uber. Request a ride, hop in, and go.',
      Icon: CarFront
    },
    {
      title: 'Reserve',
      slug: 'reserve',
      description:
        'Reserve your ride in advance so you can relax on the day of your trip.',
      Icon: CalendarDays
    },
    {
      title: 'Intercity',
      slug: 'intercity',
      description:
        'Get convenient, affordable outstation cabs anytime at your door.',
      Icon: MapPin
    },
    {
      title: 'Shuttle',
      slug: 'shuttle',
      description: 'Lower-cost shared rides on professionally driven buses and vans.',
      Icon: BusFront
    },
    {
      title: 'Parcel',
      slug: 'parcel',
      description: 'Uber makes same-day item delivery easier than ever.',
      Icon: Package
    },
    {
      title: 'Rentals',
      slug: 'rentals',
      description: 'Request a trip for a block of time and make multiple stops.',
      Icon: Clock3
    }
  ]

  const handleDetails = (slug) => {
    navigate(`/services/${slug}`)
  }

  return (
    <section id="explore" className="mt-14">
      <h2 className="mb-6 text-3xl font-bold tracking-tight">
        Explore what you can do with Uber
      </h2>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {services.map(({ title, slug, description, Icon }) => (
          <ServiceCard
            key={title}
            title={title}
            description={description}
            Icon={Icon}
            onDetails={() => handleDetails(slug)}
          />
        ))}
      </div>
    </section>
  )
}

export default ExploreServices