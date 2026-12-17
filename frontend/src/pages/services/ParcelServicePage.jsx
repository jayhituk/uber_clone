import { Package } from 'lucide-react'
import ServiceDetailLayout from '../../components/ServiceDetailLayout'

const ParcelServicePage = () => (
  <ServiceDetailLayout
    title="Parcel"
    description="Explore same-day delivery options for sending items across town."
    details={[
      'Parcel service availability may vary by city.',
      'Check the services available in your area before sending an item.'
    ]}
    Icon={Package}
  />
)

export default ParcelServicePage
