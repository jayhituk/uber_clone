import { CarFront } from 'lucide-react'
import ServiceDetailLayout from '../../components/ServiceDetailLayout'

const RideServicePage = () => (
  <ServiceDetailLayout
    title="Ride"
    description="Get where you need to go with an on-demand ride that fits your trip."
    details={[
      'Enter your pickup and drop-off locations on the ride home page.',
      'Compare available ride options and estimated fares.'
    ]}
    Icon={CarFront}
  />
)

export default RideServicePage
