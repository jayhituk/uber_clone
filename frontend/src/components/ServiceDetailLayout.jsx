import { Link } from 'react-router-dom'
import Navbar from './Navebar'

const ServiceDetailLayout = ({
  title,
  description,
  details,
  Icon,
  actionHref = '/login_home',
  actionLabel = 'Back to ride home'
}) => (
  <div className="min-h-screen bg-white text-black">
    <Navbar />
    <main className="mx-auto max-w-5xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
      <Link
        to="/login_home"
        className="text-sm font-medium text-neutral-600 underline underline-offset-4 hover:text-black"
      >
        Back to all services
      </Link>

      <section className="mt-8 grid items-center gap-8 rounded-2xl bg-[#f3f3f3] p-6 sm:p-10 md:grid-cols-[1fr_auto]">
        <div>
          <p className="text-sm font-medium text-neutral-500">Uber services</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">{title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-neutral-700">
            {description}
          </p>
          <ul className="mt-6 space-y-3">
            {details.map((detail) => (
              <li key={detail} className="flex items-start gap-3 text-sm text-neutral-800">
                <span aria-hidden="true" className="mt-1 h-2 w-2 shrink-0 rounded-full bg-black" />
                {detail}
              </li>
            ))}
          </ul>
          <Link
            to={actionHref}
            className="mt-8 inline-flex rounded-lg bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            {actionLabel}
          </Link>
        </div>

        <div className="flex h-36 w-36 items-center justify-center rounded-full bg-white sm:h-48 sm:w-48">
          <Icon aria-hidden="true" className="h-24 w-24 stroke-[1.3] text-neutral-800 sm:h-32 sm:w-32" />
        </div>
      </section>
    </main>
  </div>
)

export default ServiceDetailLayout
