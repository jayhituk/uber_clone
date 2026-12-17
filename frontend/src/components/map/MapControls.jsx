import {
  Compass,
  Layers,
  Navigation,
  Pause,
  Play,
  Volume2,
  VolumeX
} from 'lucide-react'

const MapControls = ({
  isMuted,
  isPreviewPlaying,
  onRecenter,
  onToggleDark,
  onToggleMute,
  onTogglePreview
}) => (
  <>
    <div className="absolute bottom-20 right-3 z-[450] flex flex-col gap-2.5">
      <button
        type="button"
        onClick={onRecenter}
        title="Reset view"
        aria-label="Reset map view"
        className="grid h-11 w-11 place-items-center rounded-full bg-[#12161a]/95 text-white shadow-lg ring-1 ring-white/15 transition hover:bg-[#1e262e]"
      >
        <Compass className="h-5 w-5 text-red-400" />
      </button>

      <button
        type="button"
        onClick={onToggleDark}
        title="Toggle map theme"
        aria-label="Toggle dark or light map"
        className="grid h-11 w-11 place-items-center rounded-full bg-[#12161a]/95 text-white shadow-lg ring-1 ring-white/15 transition hover:bg-[#1e262e]"
      >
        <Layers className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={onToggleMute}
        title={isMuted ? 'Unmute turn guidance' : 'Mute turn guidance'}
        aria-label={isMuted ? 'Unmute turn guidance' : 'Mute turn guidance'}
        className="grid h-11 w-11 place-items-center rounded-full bg-[#12161a]/95 text-white shadow-lg ring-1 ring-white/15 transition hover:bg-[#1e262e]"
      >
        {isMuted ? (
          <VolumeX className="h-5 w-5 text-slate-300" />
        ) : (
          <Volume2 className="h-5 w-5 text-emerald-400" />
        )}
      </button>

      <button
        type="button"
        onClick={onTogglePreview}
        title={isPreviewPlaying ? 'Pause route preview' : 'Preview route start to destination'}
        aria-label={isPreviewPlaying ? 'Pause route preview' : 'Preview route'}
        className={`grid h-11 w-11 place-items-center rounded-full shadow-lg ring-1 ring-white/15 transition ${
          isPreviewPlaying
            ? 'bg-emerald-500 text-neutral-950 hover:bg-emerald-400'
            : 'bg-[#12161a]/95 text-cyan-300 hover:bg-[#1e262e]'
        }`}
      >
        {isPreviewPlaying ? (
          <Pause className="h-5 w-5" />
        ) : (
          <Play className="h-5 w-5 translate-x-0.5" />
        )}
      </button>
    </div>

    <button
      type="button"
      onClick={onRecenter}
      className="absolute bottom-4 left-3 z-[450] inline-flex items-center gap-2 rounded-full bg-[#12161a]/95 px-4 py-2.5 text-sm font-medium text-white shadow-lg ring-1 ring-white/15 transition hover:bg-[#1e262e]"
    >
      <Navigation className="h-4 w-4" aria-hidden="true" />
      Re-centre
    </button>
  </>
)

export default MapControls
