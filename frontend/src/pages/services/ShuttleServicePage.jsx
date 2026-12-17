import { BusFront } from 'lucide-react'
import ServiceDetailLayout from '../../components/ServiceDetailLayout'

const ShuttleServicePage = () => (
  <ServiceDetailLayout
    title="Shuttle"
    description="Learn about lower-cost shared rides on professionally driven buses and vans."
    details={[
      'Shuttle availability depends on your city and route.',
      'Check the ride home page for services available in your area.'
    ]}
    Icon={BusFront}
  />
)

export default ShuttleServicePage
