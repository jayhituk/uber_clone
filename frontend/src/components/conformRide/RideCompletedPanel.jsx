import { CheckCircle2 } from 'lucide-react'

const RideCompletedPanel = ({ statusNotice, activeRide, ride }) => (
  <section
    aria-live="polite"
    className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center"
  >
    <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
    <h3 className="mt-3 text-lg font-semibold text-neutral-950">Trip finished!</h3>
    <p className="mt-1 text-sm text-neutral-600">
      {statusNotice || 'Hope you enjoyed your ride.'}
    </p>
    {activeRide?.completedBy && (
      <p className="mt-1 text-xs font-medium text-emerald-800">
        Ended by {activeRide.completedBy === 'rider' ? 'you' : 'your captain'}
      </p>
    )}
    <div className="mt-4 flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm">
      <span className="text-neutral-600">
        {activeRide?.rideName || ride.name} · Cash fare
      </span>
      <span className="text-base font-bold text-neutral-950">
        ₹{new Intl.NumberFormat('en-IN').format(activeRide?.fare ?? ride.fare)}
      </span>
    </div>
  </section>
)

export default RideCompletedPanel
