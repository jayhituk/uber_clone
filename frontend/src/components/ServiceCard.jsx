const ServiceCard = ({ title, description, Icon, onDetails }) => (
  <article className="flex min-h-48 items-center justify-between gap-4 rounded-xl bg-[#f3f3f3] p-5 transition hover:bg-gray-200">
    <div className="flex-1 self-stretch">
      <h3 className="text-lg font-medium text-black">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-neutral-700">{description}</p>
      <button
        type="button"
        onClick={onDetails}
        className="mt-4 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
      >
        Details
      </button>
    </div>
    <div className="flex h-24 w-24 shrink-0 items-center justify-center sm:h-28 sm:w-28">
      <Icon
        aria-hidden="true"
        className="h-16 w-16 stroke-[1.4] text-neutral-800 sm:h-20 sm:w-20"
      />
    </div>
  </article>
)

export default ServiceCard
