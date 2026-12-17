import { useState } from 'react'
import { Tag, X } from 'lucide-react'

const PromoBanner = () => {
  const [visible, setVisible] = useState(true)

  if (!visible) return null

  return (
    <div className="mt-12 flex items-center justify-between rounded-lg bg-[#f6923c] px-5 py-3.5 text-black">
      <div className="flex items-center justify-center rounded-md bg-emerald-600 p-1.5 text-white">
        <Tag className="h-4 w-4" />
      </div>
      <p className="flex-1 px-2 text-center text-sm font-medium">
        First ride free. Valid within 14 days of signup. T&amp;Cs apply*
      </p>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="rounded-full p-1 transition hover:bg-black/10"
        aria-label="Close promo banner"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

export default PromoBanner