import { useEffect, useRef } from 'react'
import { RiPhoneLine } from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { mapsLink } from '../lib/request'
import type { GpsCoordinates, LocationStatus } from '../types'
import Icon from './Icon'

const numbers = [
  { number: '112', label: 'National emergency line' },
  { number: '122', label: 'FRSC, road crashes' },
  { number: '767', label: 'Lagos State emergency' },
]

function SosSheet({
  open,
  onClose,
  gpsCoordinates,
  locationStatus,
  locationError,
  onUseLocation,
}: {
  open: boolean
  onClose: () => void
  gpsCoordinates: GpsCoordinates | null
  locationStatus: LocationStatus
  locationError: string
  onUseLocation: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  const shareText = gpsCoordinates
    ? `I need help. This is my location: ${mapsLink(gpsCoordinates)}`
    : ''

  return (
    <dialog
      aria-labelledby="sos-heading"
      className="sos-sheet m-0 mt-auto w-full max-w-none rounded-t-2xl border-0 bg-background-primary-default p-5 text-text-primary sm:m-auto sm:max-w-md sm:rounded-2xl"
      onClick={(event) => { if (event.target === dialog.current) onClose() }}
      onClose={onClose}
      ref={dialog}
    >
      <h2 className="text-title-3-semibold" id="sos-heading">Call for emergency help</h2>
      <p className="mt-1 text-body-regular leading-6 text-text-secondary">RoadRescue is not an emergency service. If anyone is hurt or in danger, call now.</p>
      <div className="mt-4 grid gap-2">
        {numbers.map((item) => (
          <a className="flex min-h-14 items-center gap-3 rounded-2xl bg-emergency-red px-4 text-text-white no-underline" href={`tel:${item.number}`} key={item.number}>
            <RiPhoneLine aria-hidden className="size-5" />
            <strong className="text-title-3-semibold">{item.number}</strong>
            <span className="text-caption-1-medium">{item.label}</span>
          </a>
        ))}
      </div>
      <div className="mt-4 rounded-2xl border border-border-button-default p-4">
        <p className="text-body-medium">Tell someone you trust where you are</p>
        {gpsCoordinates ? (
          <a className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-action px-4 text-[1.0625rem] font-bold text-on-action no-underline" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} rel="noreferrer" target="_blank">
            <Icon name="whatsapp" size={18} /> Send my location on WhatsApp
          </a>
        ) : (
          <Button className="mt-3 min-h-11 w-full rounded-xl" disabled={locationStatus === 'loading'} onClick={onUseLocation} type="button" variant="secondary">
            {locationStatus === 'loading' ? 'Finding you…' : 'Find my location first'}
          </Button>
        )}
        {locationError && <p className="mt-2 text-caption-1-regular text-text-error-primary" role="alert">{locationError}</p>}
      </div>
      <Button className="mt-3 min-h-11 w-full rounded-xl" onClick={onClose} type="button" variant="secondary">Close</Button>
    </dialog>
  )
}

export default SosSheet
