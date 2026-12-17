import { useState } from 'react'
import { CalendarDays, Clock3, Equal } from 'lucide-react'

const formatDateInput = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const getMaxDate = () => {
  const maxDate = new Date()
  maxDate.setDate(maxDate.getDate() + 90)
  return formatDateInput(maxDate)
}

const PlanForLater = ({ onNext }) => {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [error, setError] = useState('')

  const today = formatDateInput(new Date())
  const maxDate = getMaxDate()

  const handleSubmit = (event) => {
    event.preventDefault()
    const scheduledAt = new Date(`${date}T${time}`)

    if (scheduledAt <= new Date()) {
      setError('Choose a future pickup time.')
      return
    }

    setError('')
    onNext({ date, time })
  }

  return (
    <section id="plan-for-later" className="mt-14  ">
      <h2 className="mb-6 text-3xl font-bold tracking-tight">Plan for later</h2>

      <div className="grid items-start gap-6 lg:grid-cols-[2fr_0.95fr] ">
        <form
          onSubmit={handleSubmit}
          className="relative min-h-[470px] overflow-hidden rounded-xl bg-[#9dccd3] p-7 sm:p-10 hover:bg-blue-300"
        >
          <div className="relative z-10 max-w-sm ">
            <h3 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Get your ride right with Uber Reserve
            </h3>

            <fieldset className="mt-10">
              <legend className="mb-3 text-lg font-medium">
                Choose date and time
              </legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm text-neutral-700">
                  Date
                  <input
                    type="date"
                    value={date}
                    min={today}
                    max={maxDate}
                    onChange={(event) => setDate(event.target.value)}
                    required
                    className="mt-1 block h-14 w-full rounded-lg border-0 bg-white px-4 text-base text-neutral-800 outline-none focus:ring-2 focus:ring-black"
                  />
                </label>
                <label className="block text-sm text-neutral-700">
                  Time
                  <input
                    type="time"
                    value={time}
                    onChange={(event) => setTime(event.target.value)}
                    required
                    className="mt-1 block h-14 w-full rounded-lg border-0 bg-white px-4 text-base text-neutral-800 outline-none focus:ring-2 focus:ring-black"
                  />
                </label>
              </div>
            </fieldset>

            {error && (
              <p role="alert" className="mt-3 text-sm font-medium text-red-900">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-7 h-14 w-full rounded-lg bg-black text-base font-semibold text-white transition hover:bg-neutral-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              Next
            </button>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 -right-12 hidden h-72 w-72 rotate-[-12deg] items-center justify-center rounded-[2rem] bg-white/90 text-sky-200 shadow-xl sm:flex lg:h-80 lg:w-80"
          >
            <CalendarDays className="h-56 w-56 stroke-[1.1] lg:h-64 lg:w-64" />
            <div className="absolute bottom-8 left-12 flex h-28 w-28 items-center justify-center rounded-full border-[10px] border-white bg-black text-white shadow-lg">
              <Clock3 className="h-16 w-16 stroke-[1.5]" />
            </div>
          </div>
        </form>

        <aside className="rounded-xl border border-neutral-200 bg-white p-6 sm:p-8 hover:bg-gray-100">
          <h3 className="text-xl font-bold">Benefits</h3>
          <ul className="mt-5 divide-y divide-neutral-200">
            <li className="flex gap-4 py-4">
              <CalendarDays aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
              <span>Choose your exact pickup time up to 90 days in advance.</span>
            </li>
            <li className="flex gap-4 py-4">
              <Clock3 aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
              <span>Extra wait time is included to meet your ride.</span>
            </li>
            <li className="flex gap-4 py-4">
              <Equal aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
              <span>Cancel at no charge up to 60 minutes in advance.</span>
            </li>
          </ul>
          <details className="mt-2 text-sm text-neutral-600">
            <summary className="w-fit cursor-pointer underline underline-offset-4">
              See terms
            </summary>
            <p className="mt-3 leading-6">
              Reserve availability and cancellation terms can vary by ride and
              location.
            </p>
          </details>
        </aside>
      </div>
    </section>
  )
}

export default PlanForLater
