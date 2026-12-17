import { CalendarDays } from 'lucide-react'
import ServiceDetailLayout from '../../components/ServiceDetailLayout'

const ReserveServicePage = () => (
  <ServiceDetailLayout
    title="Reserve"
    description="Plan ahead and choose a pickup time that works for your schedule."
    details={[
      'Choose “Schedule for later” in the ride request form.',
      'Enter your pickup and drop-off locations to see available options.'
    ]}
    Icon={CalendarDays}
    actionHref="/login_home#plan-for-later"
    actionLabel="Plan your ride"
  />
)

export default ReserveServicePage
