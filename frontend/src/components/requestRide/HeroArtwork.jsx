const HeroArtwork = () => (
  <div className="lg:col-span-7">
    <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-[#d88c70] shadow-sm">
      <img
        src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
        alt="Traveler heading to a waiting car"
        className="h-full w-full object-cover opacity-85 mix-blend-multiply"
      />
      <div className="absolute inset-0 bg-gradient-to-tr from-[#2d1e2f]/70 via-[#e87a5d]/30 to-transparent" />
    </div>
  </div>
)

export default HeroArtwork
