import Icon from './Icon'
import type { LocationStatus } from '../types'

function LocationPreview({ locationStatus }: { locationStatus: LocationStatus }) {
  const isLocating = locationStatus === 'loading'
  const hasLocation = locationStatus === 'gps' || locationStatus === 'map'

  return (
    <div
      className="flex items-center gap-3 rounded-xl border border-border-button-default bg-background-secondary-default p-3"
      aria-live="polite"
    >
      <span className={hasLocation
        ? 'grid size-9 shrink-0 place-items-center rounded-full bg-status-success-bg text-status-success-text'
        : 'grid size-9 shrink-0 place-items-center rounded-full bg-background-primary-default text-brand-forest'}
      >
        <Icon name={hasLocation ? 'check' : 'pin'} size={18} />
      </span>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <strong className="text-body-medium text-text-primary">
          {isLocating ? 'Finding your location' : locationStatus === 'map' ? 'Map pin ready' : locationStatus === 'gps' ? 'GPS location ready' : 'Add a pickup point'}
        </strong>
        <small className="text-caption-1-regular text-text-secondary">
          {isLocating ? 'Waiting for your device…' : hasLocation ? 'Coordinates stay on this device in this preview' : 'Road, area or nearby bus stop'}
        </small>
      </span>
      <span className="hidden shrink-0 rounded-full bg-background-primary-default px-2.5 py-1 text-caption-1-medium text-text-secondary sm:inline-flex">
        {locationStatus === 'map' ? 'Map pin' : hasLocation ? 'GPS' : 'GPS or landmark'}
      </span>
    </div>
  )
}

export default LocationPreview
