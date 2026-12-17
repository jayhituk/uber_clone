import { MapPin } from 'lucide-react'
import ServiceDetailLayout from '../../components/ServiceDetailLayout'

const IntercityServicePage = () => (
  <ServiceDetailLayout
    title="Intercity"
    description="Arrange a convenient ride for trips between cities."
    details={[
      'Add your starting point and out-of-town destination.',
      'Review the available ride options before you travel.'
    ]}
    Icon={MapPin}
  />
)

export default IntercityServicePage
