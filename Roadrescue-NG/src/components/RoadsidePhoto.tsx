function RoadsidePhoto() {
  return (
    <figure className="relative m-0 aspect-[16/10] overflow-hidden rounded-2xl border border-text-white/15 bg-brand-forest shadow-2xl sm:aspect-[4/3] lg:aspect-[16/10]">
      <img
        className="roadside-image absolute inset-0 size-full object-cover"
        src={`${import.meta.env.BASE_URL}roadside-tyre-change.jpg`}
        alt="Two men working together to change a car tyre"
        fetchPriority="high"
        decoding="async"
      />
      <figcaption className="absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-xl border border-text-white/15 bg-brand-forest/85 px-3 py-2.5 text-caption-1-semibold text-text-white shadow-lg backdrop-blur-md">
        <span className="hazard-pulse size-2 shrink-0 rounded-full bg-safety-yellow" aria-hidden="true" />
        <span className="min-w-0 flex-1">Flat tyre? Find the right help.</span>
        <a
          className="shrink-0 text-caption-2-regular text-text-white/75 underline decoration-text-white/40 underline-offset-2 hover:text-text-white"
          href="https://www.pexels.com/photo/man-in-blue-and-white-striped-dress-shirt-and-brown-pants-sitting-on-wheel-chair-9518243/"
          target="_blank"
          rel="noreferrer"
        >
          Photo via Pexels
        </a>
      </figcaption>
    </figure>
  )
}

export default RoadsidePhoto
