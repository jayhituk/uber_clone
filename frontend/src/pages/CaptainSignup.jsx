import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const fieldClassName =
  'mt-2 h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-neutral-900 focus:bg-white focus:ring-4 focus:ring-neutral-900/10 sm:h-12 sm:px-4'

const CaptainSignup = () => {

  const navigate = useNavigate()

  const [firstname, setFirstname] = useState('')
  const [lastname, setLastname] = useState('')
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [vehiclecolour, setVehicleColour] = useState('')
  const [platenumber, setPlateNumber] = useState('')
  const [vehicletype, setVehicleType] = useState('')
  const [passengercapacity, setPassengerCapacity] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    const captainData = {
      fullName: { firstname, lastname },
      email,
      password,
      vehicle: {
        color: vehiclecolour,
        plateNumber: platenumber,
        capacity: Number(passengercapacity),
        vehicleType: vehicletype
      }
    }
    try {
      await axios.post(`${import.meta.env.VITE_BASE_URL}/captains/register`, captainData)
      navigate('/verify-email/captain', { state: { email } })
      setPassword('')
    } catch (requestError) {
      if (
        requestError.response?.status === 503 ||
        requestError.response?.data?.verificationRequired
      ) {
        navigate('/verify-email/captain', {
          state: {
            email,
            notice:
              requestError.response?.status === 503
                ? ''
                : requestError.response?.data?.message,
            error:
              requestError.response?.status === 503
                ? requestError.response?.data?.message
                : ''
          }
        })
        return
      }

      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.errors?.[0]?.msg ||
          'Unable to create your captain account. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }

  }

  return (
    <main className="min-h-screen bg-slate-100 px-0 py-0 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto grid min-h-screen max-w-6xl overflow-hidden bg-white shadow-none sm:min-h-0 sm:rounded-3xl sm:shadow-xl sm:shadow-slate-900/10 lg:grid-cols-2 lg:min-h-[760px]">
        <section className="relative hidden min-h-[760px] flex-col overflow-hidden bg-neutral-950 p-10 text-white lg:flex xl:p-14">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-36 -left-20 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute right-16 top-28 h-44 w-44 rounded-full bg-white/5 blur-3xl" />

          <Link to="/" className="relative z-10 inline-flex w-fit items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-lg font-bold text-neutral-950">
              R
            </span>
            <span className="text-xl font-semibold tracking-tight">Ride</span>
          </Link>

          <div className="relative z-10 mt-auto max-w-lg pb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">
              Drive with Ride
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight xl:text-5xl">
              Take the wheel on your schedule.
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-white/65">
              Set up your captain profile and vehicle details to get started.
            </p>
          </div>

          <p className="relative z-10 text-sm text-white/45">
            Your road, your rhythm.
          </p>
        </section>

        <section className="flex items-start justify-center px-4 py-6 sm:items-center sm:px-12 sm:py-10 lg:px-14">
          <div className="w-full max-w-lg">
            <Link to="/" className="mb-6 inline-flex items-center gap-2 sm:mb-9 lg:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-neutral-950 font-bold text-white">
                R
              </span>
              <span className="text-lg font-semibold text-neutral-950">Ride</span>
            </Link>

            <div>
              <p className="text-sm font-semibold text-slate-500">
                Captain application
              </p>
              <h2 className="mt-2 text-[1.75rem] leading-9 font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Create your driver profile
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Add your contact and vehicle details to create a captain account.
              </p>
            </div>

            <form className="mt-6 space-y-4 sm:mt-8 sm:space-y-5" onSubmit={handleSubmit}>
              {error && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  {error}
                </p>
              )}
              <div className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-5">
                <div>
                  <label
                    htmlFor="captain-firstname"
                    className="block text-sm font-medium text-slate-800"
                  >
                    First name
                  </label>
                  <input
                    value={firstname}
                    onChange={(event) => setFirstname(event.target.value)}

                    id="captain-firstname"
                    name="firstname"
                    type="text"
                    autoComplete="given-name"
                    placeholder="First name"
                    required
                    minLength={3}
                    className={fieldClassName}
                  />
                </div>
                <div>
                  <label
                    htmlFor="captain-lastname"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Last name
                  </label>
                  <input
                    value={lastname}
                    onChange={(event) => setLastname(event.target.value)}

                    id="captain-lastname"
                    name="lastname"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Last name"
                    minLength={3}
                    className={fieldClassName}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="captain-signup-email"
                  className="block text-sm font-medium text-slate-800"
                >
                  Email address
                </label>
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}

                  id="captain-signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@gmail.com"
                  required
                  className={fieldClassName}
                />
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Use Gmail or Apple Mail (@gmail.com, @icloud.com, @me.com, or @mac.com).
                </p>
              </div>

              <div>
                <label
                  htmlFor="captain-signup-password"
                  className="block text-sm font-medium text-slate-800"
                >
                  Password
                </label>
                <input
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}

                  id="captain-signup-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a password"
                  required
                  minLength={6}
                  pattern="(?=.*[A-Za-z])(?=.*[0-9]).{6,}"
                  title="Use at least 6 characters, including a letter and a number."
                  className={fieldClassName}
                />
              </div>

              <div className="border-t border-slate-200 pt-5">
                <h3 className="text-sm font-semibold text-slate-950">
                  Vehicle details
                </h3>
                <div className="mt-4 grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-5">
                  <div>
                    <label
                      htmlFor="vehicle-color"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Vehicle color
                    </label>
                    <input
                      value={vehiclecolour}
                      onChange={(event) => setVehicleColour(event.target.value)}

                      id="vehicle-color"
                      name="vehicleColor"
                      type="text"
                      placeholder="e.g. Blue"
                      required
                      minLength={3}
                      className={fieldClassName}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="vehicle-plate"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Plate number
                    </label>
                    <input
                      value={platenumber}
                      onChange={(event) => setPlateNumber(event.target.value)}

                      id="vehicle-plate"
                      name="plateNumber"
                      type="text"
                      placeholder="e.g. ABC123"
                      required
                      minLength={3}
                      className={fieldClassName}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="vehicle-capacity"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Passenger capacity
                    </label>
                    <input

                      value={passengercapacity}
                      onChange={(event) => setPassengerCapacity(event.target.value)}

                      id="vehicle-capacity"
                      name="capacity"
                      type="number"
                      min={1}
                      step={1}
                      placeholder="4"
                      required
                      className={fieldClassName}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="vehicle-type"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Vehicle type
                    </label>
                    <select
                      value={vehicletype}
                      onChange={(event) => setVehicleType(event.target.value)}

                      id="vehicle-type"
                      name="vehicleType"
                      required
                      className={`${fieldClassName} appearance-none`}
                    >
                      <option value="" disabled>
                        Select a type
                      </option>
                      <option value="car">Car</option>
                      <option value="bike">Bike</option>
                      <option value="auto">Auto</option>
                      <option value="bus">Bus</option>
                      <option value="truck">Truck</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus:outline-none focus:ring-4 focus:ring-neutral-900/20 active:scale-[0.99]"
              >
                {isSubmitting ? 'Creating account...' : 'Create captain account'}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-600">
              Already registered?{' '}
              <Link
                to="/CaptainLogin"
                className="font-semibold text-neutral-950 underline decoration-slate-300 underline-offset-4 transition hover:decoration-neutral-950"
              >
                Captain sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

export default CaptainSignup
