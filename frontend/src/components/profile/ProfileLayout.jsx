import { Link } from 'react-router-dom'

export const ProfileInfoCard = ({ title, subtitle, badge, fields }) => (
  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
      {badge && (
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          {badge}
        </span>
      )}
    </div>

    <dl className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2">
      {fields.map(({ label, value, className = '' }) => (
        <div key={label}>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {label}
          </dt>
          <dd className={`mt-2 text-sm font-medium text-slate-900 ${className}`}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  </div>
)

const ProfileLayout = ({
  logoutPath,
  sectionLabel,
  title,
  subtitle,
  avatarText,
  sidebarLabel,
  sidebarTitle,
  sidebarEmail,
  sidebarBadge,
  sidebarNote,
  children
}) => (
  <main className="min-h-screen bg-slate-100 px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
    <div className="mx-auto max-w-6xl">
      <header className="flex items-center justify-between gap-4 py-3">
        <Link to="/" className="inline-flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-neutral-950 text-lg font-bold text-white">
            R
          </span>
          <span className="text-xl font-semibold tracking-tight text-slate-950">
            Ride
          </span>
        </Link>
        <Link
          to={logoutPath}
          className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white hover:text-slate-950"
        >
          Sign out
        </Link>
      </header>

      <section className="pb-8 pt-6 sm:pb-10 sm:pt-12">
        <p className="text-sm font-semibold text-slate-500">{sectionLabel}</p>
        <h1 className="mt-2 text-[1.75rem] font-semibold leading-9 tracking-tight text-slate-950 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
          {subtitle}
        </p>
      </section>

      <div className="grid gap-6 pb-12 lg:grid-cols-[minmax(240px,0.8fr)_2fr]">
        <aside className="rounded-3xl bg-neutral-950 p-7 text-white shadow-lg shadow-slate-900/10 sm:p-9">
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-2xl font-semibold text-neutral-950">
            {avatarText}
          </div>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
            {sidebarLabel}
          </p>
          <h2 className="mt-3 text-2xl font-semibold">{sidebarTitle}</h2>
          <p className="mt-2 break-all text-sm text-white/65">
            {sidebarEmail || '—'}
          </p>
          {sidebarBadge && (
            <span className="mt-6 inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white/75">
              {sidebarBadge}
            </span>
          )}
          <div className="mt-6 border-t border-white/10 pt-6">
            <p className="text-sm leading-6 text-white/65">{sidebarNote}</p>
          </div>
        </aside>

        <section className="space-y-6">{children}</section>
      </div>
    </div>
  </main>
)

export default ProfileLayout
