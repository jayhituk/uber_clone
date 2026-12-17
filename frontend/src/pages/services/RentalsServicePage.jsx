import { Clock3 } from 'lucide-react'
import ServiceDetailLayout from '../../components/ServiceDetailLayout'

const RentalsServicePage = () => (
  <ServiceDetailLayout
    title="Rentals"
    description="Explore trips with a car and driver for a set block of time and multiple stops."
    details={[
      'Plan your trip around several stops.',
      'Rental availability and options can vary by location.'
    ]}
    Icon={Clock3}
  />
)

export default RentalsServicePage
