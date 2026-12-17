import { Link } from 'react-router-dom'

const AuthLayout = ({
  eyebrow,
  headline,
  description,
  footnote,
  children
}) => (
  <main className="min-h-screen bg-slate-100 px-0 py-0 sm:px-6 sm:py-6 lg:px-8">
    <div className="mx-auto grid min-h-screen max-w-6xl overflow-hidden bg-white shadow-none sm:min-h-[calc(100vh-3rem)] sm:rounded-3xl sm:shadow-xl sm:shadow-slate-900/10 lg:grid-cols-2">
      <section className="relative hidden min-h-[680px] flex-col overflow-hidden bg-neutral-950 p-10 text-white lg:flex xl:p-14">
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
            {eyebrow}
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-tight xl:text-5xl">
            {headline}
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-white/65">
            {description}
          </p>
        </div>

        <p className="relative z-10 text-sm text-white/45">{footnote}</p>
      </section>

      <section className="flex items-start justify-center px-4 py-6 sm:items-center sm:px-12 sm:py-10 lg:px-14">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-6 inline-flex items-center gap-2 sm:mb-10 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-neutral-950 font-bold text-white">
              R
            </span>
            <span className="text-lg font-semibold text-neutral-950">Ride</span>
          </Link>
          {children}
        </div>
      </section>
    </div>
  </main>
)

export default AuthLayout
