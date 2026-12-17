import { useEffect, useRef } from 'react'
import { ArrowLeft, X } from 'lucide-react'

const RideModal = ({
  title,
  onClose,
  children,
  fullScreen = false,
  centeredOnDesktop = false,
  hideCloseButton = false
}) => {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      if (dialog.open) {
        dialog.close()
      }
      document.body.style.overflow = previousBodyOverflow
    }
  }, [])

  const dialogClassName = fullScreen
    ? `m-0 h-dvh w-screen max-h-dvh max-w-none overflow-hidden border-0 bg-transparent p-0 text-inherit backdrop:bg-black/70 ${
        centeredOnDesktop
          ? 'md:m-auto md:h-[90vh] md:w-[calc(100vw-2rem)] md:max-h-[52rem] md:max-w-lg'
          : ''
      }`
    : 'max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-visible border-0 bg-transparent p-0 text-inherit backdrop:bg-black/70 backdrop:backdrop-blur-sm'
  const contentClassName = fullScreen
    ? `relative flex h-full min-h-0 flex-col overflow-hidden bg-white ${
        centeredOnDesktop ? 'md:rounded-2xl md:shadow-2xl' : ''
      }`
    : 'relative max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="ride-modal-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
      className={dialogClassName}
    >
      <div className={contentClassName}>
        <h2 id="ride-modal-title" className="sr-only">
          {title}
        </h2>
        {!hideCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label={fullScreen ? 'Back' : 'Close dialog'}
            className={`absolute z-20 rounded-full p-2 text-neutral-700 transition hover:bg-neutral-100 hover:text-black ${
              fullScreen ? 'left-4 top-4 bg-white/90 shadow' : 'right-4 top-4'
            }`}
          >
            {fullScreen ? (
              <ArrowLeft className="h-5 w-5" />
            ) : (
              <X className="h-5 w-5" />
            )}
          </button>
        )}
        {fullScreen ? children : <div>{children}</div>}
      </div>
    </dialog>
  )
}

export default RideModal
