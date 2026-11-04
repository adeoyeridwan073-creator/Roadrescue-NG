import { lazy, Suspense, useEffect, useState } from 'react'
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiFileList3Line,
  RiMoonLine,
  RiPhoneLine,
  RiSearchLine,
  RiSunLine,
  RiUser3Line,
} from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { Input } from '@/components/base/input/input'
import { RadioGroup } from '@/components/base/radio/radio'
import Icon from './components/Icon'
import LocationPreview from './components/LocationPreview'
import RoadsidePhoto from './components/RoadsidePhoto'
import RequestPreviewButton from './components/RequestPreviewButton'
import ServiceCard from './components/ServiceCard'
import StatusTimeline from './components/StatusTimeline'
import WhatsAppFloat from './components/WhatsAppFloat'
import { responders } from './data/responders'
import type { GpsCoordinates, IconName, LocationStatus, Service, Theme } from './types'

const LocationPickerMap = lazy(() => import('./components/LocationPickerMap'))

const services: Service[] = [
  { id: 'tyre', name: 'Flat tyre', icon: 'wheel', estimateMin: 8000, estimateMax: 15000 },
  { id: 'battery', name: 'Battery', icon: 'battery', estimateMin: 7000, estimateMax: 18000 },
  { id: 'engine', name: 'Engine trouble', icon: 'engine', estimateMin: 10000, estimateMax: 25000 },
  { id: 'fuel', name: 'Fuel delivery', icon: 'fuel', estimateMin: 5000, estimateMax: 12000 },
  { id: 'tow', name: 'Towing', icon: 'tow', estimateMin: 15000, estimateMax: 45000 },
  { id: 'lockout', name: 'Locked out', icon: 'key', estimateMin: 6000, estimateMax: 15000 },
  { id: 'accident', name: 'Accident help', icon: 'shield', estimateMin: 10000, estimateMax: 30000 },
]

const vehicleTypes = [
  { id: 'sedan', label: 'Sedan', short: 'Car' },
  { id: 'suv', label: 'SUV', short: 'SUV' },
  { id: 'bus', label: 'Bus / van', short: 'Bus' },
  { id: 'truck', label: 'Truck', short: 'Truck' },
] as const

const responderAvatarColors = [
  'bg-accent-100 text-accent-800 dark:bg-accent-900 dark:text-accent-100',
  'bg-gold-light text-brand-forest dark:bg-gold-dark dark:text-text-white',
  'bg-background-tertiary-default text-text-secondary',
  'bg-status-success-bg text-status-success-text',
  'bg-accent-200 text-accent-900 dark:bg-accent-800 dark:text-accent-100',
  'bg-emergency-red text-text-white',
] as const

type VehicleType = (typeof vehicleTypes)[number]['id']
type Screen = 'home' | 'request' | 'history' | 'wallet' | 'profile' | 'preview'
type RequestStep = 1 | 2 | 3
type LocationMode = 'gps' | 'manual'

function formatNaira(amount: number) {
  return `₦${amount.toLocaleString('en-NG')}`
}

function priceRange(service: Service) {
  return `${formatNaira(service.estimateMin)}–${formatNaira(service.estimateMax)}`
}

function startingPrice(service: Service) {
  return formatNaira(service.estimateMin)
}

function vehicleLabel(vehicleType: VehicleType) {
  return vehicleTypes.find((vehicle) => vehicle.id === vehicleType)?.label ?? 'Sedan'
}

function vehicleHint(vehicleType: VehicleType) {
  return vehicleType === 'bus' ? 'Bus / van' : vehicleLabel(vehicleType)
}

function getInitialTheme(): Theme {
  const savedTheme = window.localStorage.getItem('roadrescue-theme')
  if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function BrandMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className={`grid size-10 shrink-0 place-items-center rounded-2xl ${inverse ? 'bg-text-white text-brand-forest' : 'bg-accent-500 text-text-white'}`}>
      <Icon name="road" size={22} />
    </span>
  )
}

function AppHeader({
  theme,
  locationLabel,
  pidgin,
  screen,
  onThemeToggle,
  onPidginToggle,
  onLocationClick,
  onNavigate,
}: {
  theme: Theme
  locationLabel: string
  pidgin: boolean
  screen: Screen
  onThemeToggle: () => void
  onPidginToggle: () => void
  onLocationClick: () => void
  onNavigate: (screen: 'home' | 'history' | 'wallet' | 'profile') => void
}) {
  const navItems: { id: 'home' | 'history' | 'wallet' | 'profile'; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'history', label: 'History' },
    { id: 'wallet', label: 'Payments' },
    { id: 'profile', label: 'Account' },
  ]

  return (
    <header className="sticky top-0 z-30 border-b border-separator-border bg-background-primary-default/95 text-text-primary backdrop-blur">
      <div className="mx-auto flex min-h-18 max-w-[1440px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6 lg:flex-nowrap lg:px-10">
        <a className="flex min-w-0 items-center gap-3 text-text-primary no-underline" href="#home" onClick={(event) => {
          event.preventDefault()
          onNavigate('home')
        }}>
          <BrandMark />
          <span className="min-w-0">
            <span className="block text-body-medium font-bold leading-tight">RoadRescue <span className="text-accent-600 dark:text-accent-300">NG</span></span>
            <span className="hidden text-caption-2-regular text-text-secondary sm:block">Roadside help, without the runaround</span>
          </span>
        </a>
        <nav className="order-3 -mx-4 flex w-[calc(100%+2rem)] gap-1 overflow-x-auto border-t border-separator-border px-3 pt-2 sm:-mx-6 sm:w-[calc(100%+3rem)] sm:px-5 lg:order-none lg:mx-0 lg:w-auto lg:flex-1 lg:justify-center lg:overflow-visible lg:border-0 lg:px-0 lg:pt-0" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              aria-current={screen === item.id || (item.id === 'home' && (screen === 'request' || screen === 'preview')) ? 'page' : undefined}
              className={`shrink-0 rounded-lg px-3 py-2 text-caption-1-semibold transition ${screen === item.id || (item.id === 'home' && (screen === 'request' || screen === 'preview')) ? 'bg-accent-50 text-accent-700 dark:bg-accent-950 dark:text-accent-200' : 'text-text-secondary hover:bg-background-secondary-default hover:text-text-primary'}`}
              key={item.id}
              onClick={() => onNavigate(item.id)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <button
            className="hidden min-w-0 items-center gap-1.5 rounded-lg px-2 py-2 text-caption-2-medium text-text-secondary hover:bg-background-secondary-default sm:flex"
            onClick={onLocationClick}
            type="button"
            title={locationLabel}
          >
            <Icon name="pin" size={15} className="shrink-0 text-accent-600 dark:text-accent-300" />
            <span className="max-w-36 truncate">{locationLabel}</span>
          </button>
          <button
            aria-label={pidgin ? 'Switch to English' : 'Switch to Pidgin'}
            aria-pressed={pidgin}
            className="min-h-9 rounded-lg border border-border-button-default px-2.5 text-caption-2-semibold text-text-secondary hover:bg-background-secondary-default"
            onClick={onPidginToggle}
            type="button"
          >
            {pidgin ? 'PIDGIN' : 'EN'}
          </button>
          <Button
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="!size-9 !rounded-full"
            iconOnly
            leadingIcon={theme === 'dark' ? RiSunLine : RiMoonLine}
            onClick={onThemeToggle}
            size="small"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            type="button"
            variant="secondary"
          />
          <a className="hidden min-h-10 items-center gap-1.5 rounded-xl bg-emergency-red px-3 text-caption-1-semibold text-text-white no-underline sm:inline-flex" href="tel:112">
            <RiPhoneLine aria-hidden className="size-4" />
            112
          </a>
        </div>
      </div>
    </header>
  )
}

function HomeScreen({
  onStart,
  onChooseService,
  vehicleType,
  onVehicleTypeChange,
  gpsCoordinates,
  locationStatus,
  locationError,
  onUseLocation,
  onMapLocationChange,
  pidgin,
}: {
  onStart: () => void
  onChooseService: (service: Service) => void
  vehicleType: VehicleType
  onVehicleTypeChange: (vehicleType: VehicleType) => void
  gpsCoordinates: GpsCoordinates | null
  locationStatus: LocationStatus
  locationError: string
  onUseLocation: () => void
  onMapLocationChange: (coordinates: GpsCoordinates) => void
  pidgin: boolean
}) {
  const [search, setSearch] = useState('')
  const visibleServices = services.filter((service) =>
    `${service.name} ${startingPrice(service)}`.toLowerCase().includes(search.trim().toLowerCase()),
  )

  return (
    <div className="space-y-8 pb-8">
      <section className="relative overflow-hidden rounded-3xl bg-brand-forest p-5 text-text-white sm:p-8 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,.95fr)] lg:items-center lg:gap-10 lg:p-10">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
        <div className="relative py-2 lg:py-6">
          <p className="text-caption-1-semibold tracking-wider text-gold-light">ROADSIDE ASSISTANCE ACROSS NIGERIA</p>
          <h1 className="mt-3 max-w-xl font-display text-title-1-semibold leading-tight text-text-white sm:text-display-3-bold">
            {pidgin ? 'Car wahala?' : 'Car trouble?'}
          </h1>
          <p className="mt-3 max-w-lg text-body-regular leading-7 text-text-white/75">
            {pidgin ? 'We go sort am sharp-sharp.' : 'Find the right help, without the guesswork.'}
          </p>
          <Input
            aria-label="Search roadside services"
            className="mt-6 max-w-xl"
            fieldClassName="!min-h-12 !rounded-2xl !border-0 !bg-background-primary-default !px-3 !shadow-md !ring-0 focus-within:!ring-2 focus-within:!ring-border-focus-ring"
            leadingIcon={RiSearchLine}
            onChange={setSearch}
            placeholder="Search: towing, battery, fuel…"
            type="search"
            value={search}
          />
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent-500 px-4 text-body-medium text-text-white transition hover:bg-accent-600" onClick={onStart} type="button">
              Explore services <RiArrowRightLine aria-hidden className="size-4" />
            </button>
            <a className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-text-white/20 px-4 text-body-medium text-text-white no-underline hover:bg-text-white/10" href="tel:112">
              <RiPhoneLine aria-hidden className="size-4 text-gold-light" /> Emergency · 112
            </a>
          </div>
        </div>
        <div className="relative mt-5 lg:mt-0">
          <RoadsidePhoto />
        </div>
      </section>

      <section aria-label="Emergency services">
        <div className="flex items-center gap-3 rounded-2xl border border-emergency-red/15 bg-emergency-red/10 p-4 dark:bg-emergency-red/15">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emergency-red text-body-medium font-bold text-text-white">SOS</span>
          <span className="min-w-0 flex-1">
            <strong className="block text-body-medium text-text-primary">{pidgin ? 'Emergency? Accident?' : 'Need emergency services?'}</strong>
            <small className="text-caption-1-regular text-text-secondary">For immediate danger, call Nigeria’s emergency line.</small>
          </span>
          <a className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-emergency-red px-4 text-body-medium font-bold text-text-white no-underline hover:opacity-90" href="tel:112">
            <RiPhoneLine aria-hidden className="size-4" /> Call 112
          </a>
        </div>
      </section>

      <section aria-labelledby="services-heading">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-caption-1-semibold tracking-wider text-accent-700 dark:text-accent-300">START WITH THE PROBLEM</p>
            <h2 className="mt-1 text-title-3-semibold text-text-primary" id="services-heading">What do you need?</h2>
          </div>
          <button className="pb-0.5 text-caption-1-semibold text-accent-700 dark:text-accent-300" onClick={onStart} type="button">See all →</button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {visibleServices.map((service) => (
            <button
              className="group relative flex min-h-32 min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border border-border-button-default bg-background-primary-default px-3 py-4 text-center shadow-card transition hover:-translate-y-0.5 hover:border-accent-300 hover:bg-background-primary-hover active:translate-y-0"
              key={service.id}
              onClick={() => onChooseService(service)}
              type="button"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent-700 group-hover:bg-accent-100 dark:bg-accent-950 dark:text-accent-200">
                <Icon name={service.icon} size={22} />
              </span>
              <span className="grid min-w-0 gap-0.5">
                <strong className="line-clamp-1 text-caption-1-semibold leading-4 text-text-primary">{service.name}</strong>
                <small className="text-caption-2-semibold text-text-tertiary">from {startingPrice(service)}</small>
              </span>
            </button>
          ))}
        </div>
        {visibleServices.length === 0 && (
          <p className="rounded-xl border border-border-button-default bg-background-primary-default p-4 text-body-regular text-text-secondary" role="status">
            No services match “{search}”. Try towing, battery, tyre or fuel.
          </p>
        )}
        <p className="mt-2.5 text-caption-2-regular leading-5 text-text-tertiary">
          Estimates are a guide. Confirm the final cost with a provider before work begins.
        </p>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(260px,.75fr)_minmax(0,1.75fr)]">
      <section aria-labelledby="vehicle-size-heading">
        <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-3.5 shadow-card">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent-700 dark:bg-accent-950 dark:text-accent-200">
              <Icon name="tow" size={22} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-body-medium text-text-primary" id="vehicle-size-heading">Vehicle size</h2>
              <p className="text-caption-2-regular text-text-secondary">Optional · share with your provider</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-1.5" role="group" aria-label="Vehicle size">
            {vehicleTypes.map((vehicle) => (
              <button
                aria-pressed={vehicleType === vehicle.id}
                className={`min-h-9 rounded-lg border px-1 text-caption-2-semibold transition ${vehicleType === vehicle.id ? 'border-accent-500 bg-accent-50 text-accent-700 dark:bg-accent-950 dark:text-accent-200' : 'border-border-button-default bg-background-primary-default text-text-secondary hover:bg-background-secondary-default'}`}
                key={vehicle.id}
                onClick={() => onVehicleTypeChange(vehicle.id)}
                type="button"
              >
                {vehicle.short}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="responders-heading">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-caption-1-semibold tracking-wider text-accent-700 dark:text-accent-300">AVAILABLE NOW</p>
            <h2 className="mt-1 text-title-3-semibold text-text-primary" id="responders-heading">Responders near you</h2>
          </div>
          <span className="mb-0.5 shrink-0 rounded-full bg-status-success-bg px-2.5 py-1 text-caption-2-semibold text-status-success-text">
            {responders.length} listed
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {responders.map((responder, index) => (
            <article
              className="rounded-2xl border border-border-button-default bg-background-primary-default p-4 shadow-card"
              key={responder.plate}
            >
              <div className="flex items-center gap-2.5">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-caption-1-semibold ${responderAvatarColors[index % responderAvatarColors.length]}`}>
                  {responder.name.split(' ').map((part) => part[0]).join('')}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-caption-1-semibold text-text-primary">{responder.name}</h3>
                  <p className="truncate text-caption-2-regular text-text-secondary">{responder.company}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-caption-2-medium text-text-secondary">
                <Icon name="tow" size={15} className="shrink-0 text-foreground-icon-secondary" />
                <span className="truncate">{responder.vehicle}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="rounded-md bg-background-secondary-default px-2 py-1 text-caption-2-semibold text-text-secondary">{responder.plate}</span>
                <span className="inline-flex items-center gap-1 text-caption-2-semibold text-text-primary">
                  <Icon name="star" size={13} className="text-gold-dark dark:text-gold-light" />
                  {responder.rating.toFixed(1)}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-separator-border pt-2.5 text-caption-2-medium text-text-secondary">
                <span>{responder.distanceKm} km away</span>
                <span className="text-accent-700 dark:text-accent-300">{responder.etaMinutes} min ETA</span>
              </div>
            </article>
          ))}
        </div>
        <p className="pt-2 text-caption-2-regular leading-5 text-text-tertiary">
          Demo responder and vehicle availability from the supplied reference.
        </p>
      </section>
      </div>

      <section aria-label="Location reference">
        <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-4 shadow-card">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent-700 dark:bg-accent-950 dark:text-accent-200">
              <Icon name="pin" size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-body-medium text-text-primary">Pinpoint your location</h2>
              <p className="mt-0.5 text-caption-1-regular leading-5 text-text-secondary">
                Tap the map to place a pin, drag it to adjust, or use GPS to find your position.
              </p>
            </div>
          </div>
          <button
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent-500 px-4 text-body-medium text-text-white transition hover:bg-accent-600 disabled:cursor-wait disabled:opacity-70"
            disabled={locationStatus === 'loading'}
            onClick={onUseLocation}
            type="button"
          >
            <Icon name="gps" size={17} />
            {locationStatus === 'loading' ? 'Finding your location…' : locationStatus === 'gps' ? 'Refresh my location' : 'Find my location'}
          </button>
          {locationError && (
            <p className="mt-2 text-caption-1-regular text-text-error-primary" role="alert">{locationError}</p>
          )}
          <div className="mt-3">
            <Suspense fallback={<div className="location-picker-map-frame h-68 animate-pulse bg-background-secondary-default" aria-label="Loading map" />}>
              <LocationPickerMap coordinates={gpsCoordinates} onSelect={onMapLocationChange} />
            </Suspense>
          </div>
          {gpsCoordinates && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-background-secondary-default p-3">
              <span className="text-caption-2-medium text-text-secondary" dir="ltr">
                {gpsCoordinates.latitude.toFixed(5)}, {gpsCoordinates.longitude.toFixed(5)}
              </span>
              <a
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-caption-1-semibold text-accent-700 no-underline hover:bg-background-primary-default dark:text-accent-300"
                href={`https://www.google.com/maps/search/?api=1&query=${gpsCoordinates.latitude},${gpsCoordinates.longitude}`}
                rel="noreferrer"
                target="_blank"
              >
                Open Google Maps
                <Icon name="arrowUpRight" size={15} />
              </a>
            </div>
          )}
          <p className="mt-2 text-caption-2-regular leading-5 text-text-tertiary">
            Map data © OpenStreetMap contributors. Pin selections stay in this app.
          </p>
        </div>
      </section>

      <section className="px-4 pt-5" aria-labelledby="how-heading">
        <div className="relative overflow-hidden rounded-2xl bg-ink p-4 text-text-white">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
          <p className="relative text-body-medium" id="how-heading">How RoadRescue works</p>
          <ol className="relative mt-3 grid grid-cols-4 gap-1.5 text-center">
            {([
              { icon: 'wheel', label: 'Pick service' },
              { icon: 'pin', label: 'Share location' },
              { icon: 'receipt', label: 'Check estimate' },
              { icon: 'shield', label: 'Agree price' },
            ] satisfies { icon: IconName; label: string }[]).map((item, index) => (
              <li className="min-w-0" key={item.icon}>
                <span className={`mx-auto grid size-9 place-items-center rounded-xl ${index === 3 ? 'bg-gold text-ink' : 'bg-accent-500 text-text-white'}`}>
                  <Icon name={item.icon} size={18} />
                </span>
                <span className="mt-1.5 block text-caption-2-medium leading-4 text-text-white/80">{index + 1}. {item.label}</span>
              </li>
            ))}
          </ol>
          <p className="relative mt-3 rounded-xl border border-text-white/10 bg-text-white/[.06] p-3 text-caption-2-regular leading-5 text-text-white/65">
            Demo preview · no request or location is sent to a provider.
          </p>
        </div>
      </section>
    </div>
  )
}

function RequestScreen({
  step,
  selectedService,
  vehicleType,
  onSelectService,
  locationMode,
  onLocationModeChange,
  pickupLocation,
  onLocationChange,
  landmark,
  onLandmarkChange,
  gpsCoordinates,
  locationStatus,
  locationError,
  onUseLocation,
  canContinue,
  onBack,
  onContinue,
  onClose,
}: {
  step: RequestStep
  selectedService: Service | null
  vehicleType: VehicleType
  onSelectService: (service: Service) => void
  locationMode: LocationMode
  onLocationModeChange: (mode: LocationMode) => void
  pickupLocation: string
  onLocationChange: (value: string) => void
  landmark: string
  onLandmarkChange: (value: string) => void
  gpsCoordinates: GpsCoordinates | null
  locationStatus: LocationStatus
  locationError: string
  onUseLocation: () => void
  canContinue: boolean
  onBack: () => void
  onContinue: () => void
  onClose: () => void
}) {
  const stepTitles = ['Choose service', 'Pickup location', 'Review estimate']
  const stepCopy = [
    'Pick the kind of help you need on the road.',
    'Share a pin or describe the nearest landmark.',
    'Check the details and price range before continuing.',
  ]

  return (
    <section className="mx-auto max-w-3xl pb-5" aria-labelledby="request-heading">
      <div className="rounded-2xl border border-border-button-default bg-background-primary-default px-4 pb-3 pt-3">
        <div className="flex items-center gap-2.5">
          <Button
            aria-label="Go back"
            className="!size-9 !rounded-full"
            iconOnly
            leadingIcon={RiArrowLeftLine}
            onClick={onBack}
            size="small"
            type="button"
            variant="secondary"
          />
          <div className="min-w-0 flex-1">
            <p className="text-caption-2-semibold uppercase tracking-wider text-text-tertiary">New request · {step}/3</p>
            <h1 className="truncate text-title-3-semibold text-text-primary" id="request-heading">{stepTitles[step - 1]}</h1>
          </div>
          <Button
            className="grid size-9 shrink-0 place-items-center rounded-full text-text-secondary hover:bg-background-secondary-default hover:text-text-primary"
            aria-label="Close request"
            onClick={onClose}
            type="button"
          >
            <span aria-hidden="true" className="text-xl leading-none">×</span>
          </Button>
        </div>
        <div className="mt-3 flex gap-1.5" aria-label={`Step ${step} of 3`}>
          {[1, 2, 3].map((item) => (
            <span className={`h-1.5 flex-1 rounded-full ${item <= step ? 'bg-accent-500' : 'bg-background-secondary-default'}`} key={item} />
          ))}
        </div>
      </div>

      <div className="space-y-4 px-4 pt-4">
        <p className="text-body-regular leading-6 text-text-secondary">{stepCopy[step - 1]}</p>

        {step === 1 && (
          <>
            <RadioGroup
              aria-label="Choose a roadside service"
              className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2"
              value={selectedService?.id ?? ''}
              onChange={(serviceId) => {
                const service = services.find((option) => option.id === serviceId)
                if (service) onSelectService(service)
              }}
            >
              {services.map((service) => (
                <ServiceCard
                  estimateLabel={`from ${startingPrice(service)}`}
                  key={service.id}
                  service={service}
                  selected={selectedService?.id === service.id}
                />
              ))}
            </RadioGroup>
            {selectedService && (
              <div className="rounded-2xl border border-safety-yellow/40 bg-safety-yellow/10 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Icon name={selectedService.icon} size={19} className="text-brand-forest dark:text-safety-yellow" />
                  <span className="text-body-medium text-text-primary">{selectedService.name}</span>
                  <strong className="ml-auto text-body-medium text-text-primary">{priceRange(selectedService)}</strong>
                </div>
                <p className="mt-2 text-caption-1-regular leading-5 text-text-secondary">Estimate only. A provider must confirm the final price with you before any work begins.</p>
              </div>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-background-secondary-default p-1" role="group" aria-label="Location method">
              <button
                aria-pressed={locationMode === 'gps'}
                className={`min-h-11 rounded-lg px-2 text-body-medium transition ${locationMode === 'gps' ? 'bg-background-primary-default text-text-primary shadow-sm' : 'text-text-secondary'}`}
                onClick={() => onLocationModeChange('gps')}
                type="button"
              >
                <span className="inline-flex items-center justify-center gap-1.5"><Icon name="gps" size={16} />Use GPS</span>
              </button>
              <button
                aria-pressed={locationMode === 'manual'}
                className={`min-h-11 rounded-lg px-2 text-body-medium transition ${locationMode === 'manual' ? 'bg-background-primary-default text-text-primary shadow-sm' : 'text-text-secondary'}`}
                onClick={() => onLocationModeChange('manual')}
                type="button"
              >
                <span className="inline-flex items-center justify-center gap-1.5"><Icon name="pin" size={16} />Enter area</span>
              </button>
            </div>

            {locationMode === 'gps' ? (
              <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-4 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-background-secondary-default text-brand-forest dark:text-accent-300">
                  <Icon name="gps" size={27} />
                </span>
                <h2 className="mt-3 text-title-3-semibold text-text-primary">Use your current location</h2>
                <p className="mt-1 text-caption-1-regular leading-5 text-text-secondary">Your browser will ask permission. Coordinates stay on this device in this preview.</p>
                <Button
                  className="mt-4 min-h-11 w-full rounded-xl"
                  disabled={locationStatus === 'loading'}
                  onClick={onUseLocation}
                  type="button"
                  variant="primary"
                >
                  <span className="inline-flex items-center gap-2"><Icon name="gps" size={17} />{locationStatus === 'loading' ? 'Finding you…' : 'Share my GPS location'}</span>
                </Button>
                {gpsCoordinates && (
                  <p className="mt-3 rounded-xl bg-status-success-bg px-3 py-2 text-caption-1-medium text-status-success-text" aria-live="polite">
                    {locationStatus === 'map' ? 'Map pin ready' : 'GPS ready'} · {gpsCoordinates.latitude.toFixed(4)}, {gpsCoordinates.longitude.toFixed(4)}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
                <Input
                  className="w-full"
                  errorMessage={locationError || undefined}
                  fieldClassName="!h-11 !rounded-xl !bg-background-primary-default !ring-1 !ring-border-button-default focus-within:!ring-2 focus-within:!ring-border-focus-ring"
                  hint={locationError ? undefined : 'Road, area or bus stop. For example, Ojuelegba, Lagos.'}
                  id="pickup-location"
                  isInvalid={Boolean(locationError)}
                  label="Area or road"
                  onChange={onLocationChange}
                  placeholder="Enter area, road or bus stop"
                  type="text"
                  value={pickupLocation}
                  autoComplete="street-address"
                />
                <Input
                  className="w-full"
                  fieldClassName="!h-11 !rounded-xl !bg-background-primary-default !ring-1 !ring-border-button-default focus-within:!ring-2 focus-within:!ring-border-focus-ring"
                  hint="Optional — helps someone find you."
                  id="landmark"
                  label="Nearby landmark"
                  onChange={onLandmarkChange}
                  placeholder="e.g. Opposite the fuel station"
                  type="text"
                  value={landmark}
                  autoComplete="off"
                />
              </div>
            )}
            {locationMode === 'gps' && locationError && (
              <div className="rounded-xl border border-accent-200 bg-accent-50 p-3 text-caption-1-regular leading-5 text-accent-800 dark:border-accent-800 dark:bg-accent-950 dark:text-accent-200" role="alert">
                {locationError} <button className="font-semibold underline underline-offset-2" onClick={() => onLocationModeChange('manual')} type="button">Enter it manually</button>
              </div>
            )}
            <LocationPreview locationStatus={locationStatus} />
          </>
        )}

        {step === 3 && selectedService && (
          <>
            <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-4">
              <p className="text-caption-1-semibold tracking-wider text-text-secondary">REQUEST DETAILS</p>
              <div className="mt-3 flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-background-secondary-default text-accent-700 dark:text-accent-300">
                  <Icon name={selectedService.icon} size={21} />
                </span>
                <span className="grid min-w-0 flex-1 gap-1">
                  <strong className="text-body-medium text-text-primary">{selectedService.name}</strong>
                  <small className="break-words text-caption-1-regular text-text-secondary">
                    {locationMode === 'gps' && gpsCoordinates
                      ? `GPS · ${gpsCoordinates.latitude.toFixed(4)}, ${gpsCoordinates.longitude.toFixed(4)}`
                      : pickupLocation.trim()}
                    {landmark.trim() ? ` · ${landmark.trim()}` : ''}
                  </small>
                </span>
              </div>
              <div className="mt-4 flex items-start justify-between gap-4 border-t border-separator-border pt-3">
                <span className="text-caption-1-regular text-text-secondary">Estimated price range</span>
                <strong className="text-body-medium text-text-primary">{priceRange(selectedService)}</strong>
              </div>
              <div className="mt-3 flex items-start justify-between gap-4">
                <span className="text-caption-1-regular text-text-secondary">Vehicle size · optional</span>
                <strong className="text-body-medium text-text-primary">{vehicleHint(vehicleType)}</strong>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-2xl border border-safety-yellow/40 bg-safety-yellow/10 p-3.5">
              <Icon name="receipt" size={18} className="mt-0.5 shrink-0 text-brand-forest dark:text-safety-yellow" />
              <p className="text-caption-1-regular leading-5 text-text-secondary">
                This is a price guide, not a quote. Agree the exact cost directly with your provider before work starts.
              </p>
            </div>
            <div className="rounded-2xl border border-accent-200 bg-accent-50 p-3.5 dark:border-accent-800 dark:bg-accent-950">
              <p className="text-body-medium text-text-primary">Demo preview only</p>
              <p className="mt-1 text-caption-1-regular leading-5 text-text-secondary">Continuing will not send this request, share your location or contact a roadside provider.</p>
            </div>
          </>
        )}
      </div>

      <div className="mt-5 flex gap-2 border-t border-separator-border pt-4">
        <Button className="min-h-11 rounded-xl px-4" onClick={onBack} type="button" variant="secondary">
          {step === 1 ? 'Home' : 'Back'}
        </Button>
        {step < 3 ? (
          <Button
            className="min-h-11 flex-1 rounded-xl"
            disabled={!canContinue}
            onClick={onContinue}
            trailingIcon={RiArrowRightLine}
            type="button"
            variant="primary"
          >
            Continue
          </Button>
        ) : (
          <RequestPreviewButton disabled={!canContinue} onClick={onContinue} />
        )}
      </div>
    </section>
  )
}

function PreviewScreen({ service, vehicleType, location, onNewRequest }: { service: Service; vehicleType: VehicleType; location: string; onNewRequest: () => void }) {
  return (
    <section className="mx-auto max-w-4xl space-y-4 py-5" aria-labelledby="preview-heading" aria-live="polite">
      <div className="rounded-2xl border border-accent-200 bg-accent-50 p-4 dark:border-accent-800 dark:bg-accent-950">
        <span className="inline-flex items-center gap-2 text-caption-1-semibold tracking-wider text-accent-700 dark:text-accent-300">
          <Icon name="info" size={16} />
          PREVIEW ONLY · NOT SENT
        </span>
        <h1 className="mt-2 text-title-2-semibold text-text-primary" id="preview-heading">Your details are ready.</h1>
        <p className="mt-1 text-body-regular leading-6 text-text-secondary">No mechanic was contacted, and your location was not shared.</p>
      </div>
      <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-4">
        <p className="text-caption-1-semibold tracking-wider text-text-secondary">YOUR REQUEST</p>
        <div className="mt-3 flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-background-secondary-default text-accent-700 dark:text-accent-300">
            <Icon name={service.icon} size={22} />
          </span>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <strong className="text-body-medium text-text-primary">{service.name}</strong>
            <small className="break-words text-caption-1-regular text-text-secondary">{location}</small>
            <small className="text-caption-2-regular text-text-tertiary">{vehicleHint(vehicleType)}</small>
          </span>
          <strong className="text-caption-1-semibold text-text-primary">{priceRange(service)}</strong>
        </div>
      </div>
      <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-4">
        <h2 className="mb-4 text-body-medium text-text-primary">What happens next</h2>
        <StatusTimeline />
      </div>
      <a className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emergency-red px-4 text-body-medium text-text-white no-underline" href="tel:112">
        <RiPhoneLine aria-hidden className="size-4" />
        Immediate danger? Call 112
      </a>
      <Button className="min-h-11 w-full rounded-xl" onClick={onNewRequest} type="button" variant="secondary">
        Start a new request
      </Button>
    </section>
  )
}

function EmptyScreen({
  screen,
  onStart,
  onOpenWallet,
}: {
  screen: 'history' | 'profile'
  onStart: () => void
  onOpenWallet: () => void
}) {
  if (screen === 'history') {
    return (
      <section className="mx-auto max-w-4xl py-6" aria-labelledby="history-heading">
        <p className="text-caption-1-semibold tracking-wider text-accent-700 dark:text-accent-300">YOUR ACTIVITY</p>
        <h1 className="mt-1 text-title-1-semibold text-text-primary" id="history-heading">Request history</h1>
        <div className="mt-5 rounded-2xl border border-border-button-default bg-background-primary-default p-5 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-background-secondary-default text-brand-forest dark:text-accent-300">
            <RiFileList3Line aria-hidden className="size-6" />
          </span>
          <h2 className="mt-3 text-title-3-semibold text-text-primary">No requests yet</h2>
          <p className="mt-1 text-body-regular leading-6 text-text-secondary">Completed or cancelled requests will appear here when request history is connected.</p>
          <Button className="mt-4 min-h-11 w-full rounded-xl" onClick={onStart} type="button" variant="primary">Start a request</Button>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-4xl py-6" aria-labelledby="account-heading">
      <p className="text-caption-1-semibold tracking-wider text-accent-700 dark:text-accent-300">YOUR ROADRESCUE</p>
      <h1 className="mt-1 text-title-1-semibold text-text-primary" id="account-heading">Account</h1>
      <div className="mt-5 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <span className="grid size-14 place-items-center rounded-2xl bg-background-secondary-default text-brand-forest dark:text-accent-300">
          <RiUser3Line aria-hidden className="size-6" />
        </span>
        <h2 className="mt-3 text-title-3-semibold text-text-primary">Your details stay yours</h2>
        <p className="mt-1 text-body-regular leading-6 text-text-secondary">Sign-in and saved vehicles are not connected in this demo. You can still review service estimates without creating an account.</p>
      </div>
      <button
        className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-2xl border border-border-button-default bg-background-primary-default px-4 text-left hover:bg-background-primary-hover"
        onClick={onOpenWallet}
        type="button"
      >
        <Icon name="receipt" size={20} className="text-accent-700 dark:text-accent-300" />
        <span className="flex-1">
          <strong className="block text-body-medium text-text-primary">Payment options</strong>
          <small className="text-caption-1-regular text-text-secondary">Wallet and payments · demo placeholder</small>
        </span>
        <RiArrowRightLine aria-hidden className="size-4 text-text-tertiary" />
      </button>
      <div className="mt-3 rounded-2xl border border-safety-yellow/40 bg-safety-yellow/10 p-4">
        <div className="flex items-start gap-3">
          <Icon name="shield" size={20} className="mt-0.5 shrink-0 text-brand-forest dark:text-safety-yellow" />
          <div>
            <h2 className="text-body-medium text-text-primary">Roadside safety</h2>
            <p className="mt-1 text-caption-1-regular leading-5 text-text-secondary">If safe, move away from traffic, turn on your hazard lights and wait somewhere visible. For immediate danger, call 112.</p>
            <a className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl bg-emergency-red px-3 text-body-medium text-text-white no-underline" href="tel:112">
              <RiPhoneLine aria-hidden className="size-4" />Call 112
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function WalletScreen({ onBack }: { onBack: () => void }) {
  return (
    <section className="mx-auto max-w-4xl py-6" aria-labelledby="wallet-heading">
      <Button className="min-h-10 rounded-xl" onClick={onBack} type="button" variant="secondary">
        <span className="inline-flex items-center gap-2"><RiArrowLeftLine aria-hidden className="size-4" />Back to account</span>
      </Button>
      <p className="mt-5 text-caption-1-semibold tracking-wider text-accent-700 dark:text-accent-300">PAYMENTS</p>
      <h1 className="mt-1 text-title-1-semibold text-text-primary" id="wallet-heading">Payment options</h1>
      <div className="mt-5 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <span className="grid size-14 place-items-center rounded-2xl bg-background-secondary-default text-brand-forest dark:text-accent-300">
          <Icon name="receipt" size={24} />
        </span>
        <h2 className="mt-3 text-title-3-semibold text-text-primary">Payments are not connected</h2>
        <p className="mt-1 text-body-regular leading-6 text-text-secondary">There is no wallet balance or payment method in this demo. Confirm the final price and payment arrangement directly with a provider before work begins.</p>
      </div>
    </section>
  )
}

function RescueExperience() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [pidgin, setPidgin] = useState(false)
  const [vehicleType, setVehicleType] = useState<VehicleType>('sedan')
  const [screen, setScreen] = useState<Screen>('home')
  const [step, setStep] = useState<RequestStep>(1)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [locationMode, setLocationMode] = useState<LocationMode>('gps')
  const [pickupLocation, setPickupLocation] = useState('')
  const [landmark, setLandmark] = useState('')
  const [gpsCoordinates, setGpsCoordinates] = useState<GpsCoordinates | null>(null)
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('idle')
  const [locationError, setLocationError] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.classList.toggle('dark', theme === 'dark')
    window.localStorage.setItem('roadrescue-theme', theme)
  }, [theme])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, step])

  const locationLabel = gpsCoordinates
    ? locationStatus === 'map' ? 'Map pin ready' : 'GPS location ready'
    : pickupLocation.trim() || 'Set your pickup location'
  const hasLocation = locationMode === 'gps'
    ? gpsCoordinates !== null
    : pickupLocation.trim().length > 0
  const canContinue = step === 1
    ? selectedService !== null
    : step === 2
      ? selectedService !== null && hasLocation
      : selectedService !== null && hasLocation
  const previewLocation = locationMode === 'gps' && gpsCoordinates
    ? `${locationStatus === 'map' ? 'Map pin' : 'GPS'} · ${gpsCoordinates.latitude.toFixed(4)}, ${gpsCoordinates.longitude.toFixed(4)}${landmark.trim() ? ` · ${landmark.trim()}` : ''}`
    : `${pickupLocation.trim()}${landmark.trim() ? ` · ${landmark.trim()}` : ''}`

  function resetRequest() {
    setSelectedService(null)
    setStep(1)
    setLocationMode('gps')
    setPickupLocation('')
    setLandmark('')
    setGpsCoordinates(null)
    setLocationStatus('idle')
    setLocationError('')
  }

  function startRequest(service?: Service, nextStep: RequestStep = 1) {
    if (service) setSelectedService(service)
    setStep(nextStep)
    setScreen('request')
  }

  function handleLocationChange(value: string) {
    setPickupLocation(value)
    setGpsCoordinates(null)
    setLocationStatus(value.trim() ? 'manual' : 'idle')
    setLocationError('')
  }

  function useCurrentLocation() {
    setLocationError('')
    setGpsCoordinates(null)
    if (!navigator.geolocation) {
      setLocationError('Location sharing is not available here. Enter your area or a nearby landmark instead.')
      return
    }
    setLocationStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPickupLocation('')
        setGpsCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setLocationStatus('gps')
      },
      (error) => {
        setLocationStatus('idle')
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError('Location access was declined. Enter your area or landmark to continue.')
        } else if (error.code === error.TIMEOUT) {
          setLocationError('Could not get your location in time. Try again or enter your area manually.')
        } else {
          setLocationError('Could not get your location. Enter your area or landmark to continue.')
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }

  function pinpointHomeLocation() {
    setLocationMode('gps')
    useCurrentLocation()
  }

  function selectMapLocation(coordinates: GpsCoordinates) {
    setGpsCoordinates(coordinates)
    setLocationStatus('map')
    setLocationError('')
  }

  function goBack() {
    if (step === 1) {
      setScreen('home')
      return
    }
    setStep((current) => (current === 3 ? 2 : 1))
  }

  function continueFlow() {
    if (!canContinue) return
    if (step < 3) {
      setStep((current) => (current + 1) as RequestStep)
      return
    }
    setScreen('preview')
  }

  function openHome() {
    setScreen('home')
  }

  function openRequestAtLocation() {
    if (selectedService) {
      setLocationMode('manual')
      startRequest(undefined, 2)
      return
    }
    startRequest()
  }

  function navigateToScreen(nextScreen: 'home' | 'history' | 'wallet' | 'profile') {
    setScreen(nextScreen)
  }

  return (
    <div className="min-h-dvh bg-background-full text-text-primary">
      <AppHeader
        locationLabel={locationLabel}
        onNavigate={navigateToScreen}
        onPidginToggle={() => setPidgin((current) => !current)}
        onLocationClick={openRequestAtLocation}
        onThemeToggle={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
        pidgin={pidgin}
        screen={screen}
        theme={theme}
      />
      <main className="mx-auto min-h-[calc(100dvh-13rem)] w-full max-w-[1440px] px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-10" id="app-content">
        {screen === 'home' && (
          <HomeScreen
            onChooseService={(service) => startRequest(service)}
            onStart={() => startRequest()}
            onVehicleTypeChange={setVehicleType}
            gpsCoordinates={gpsCoordinates}
            locationStatus={locationStatus}
            locationError={locationError}
            onUseLocation={pinpointHomeLocation}
            onMapLocationChange={selectMapLocation}
            pidgin={pidgin}
            vehicleType={vehicleType}
          />
        )}
        {screen === 'request' && (
          <RequestScreen
            canContinue={canContinue}
            gpsCoordinates={gpsCoordinates}
            landmark={landmark}
            locationError={locationError}
            locationMode={locationMode}
            locationStatus={locationStatus}
            onBack={goBack}
            onClose={openHome}
            onContinue={continueFlow}
            onLandmarkChange={setLandmark}
            onLocationChange={handleLocationChange}
            onLocationModeChange={(mode) => {
              setLocationMode(mode)
              setLocationError('')
            }}
            onSelectService={setSelectedService}
            onUseLocation={useCurrentLocation}
            pickupLocation={pickupLocation}
            selectedService={selectedService}
            step={step}
            vehicleType={vehicleType}
          />
        )}
        {screen === 'preview' && selectedService && (
          <PreviewScreen
            location={previewLocation}
            onNewRequest={() => {
              resetRequest()
              setScreen('request')
            }}
            service={selectedService}
            vehicleType={vehicleType}
          />
        )}
        {(screen === 'history' || screen === 'profile') && (
          <EmptyScreen
            onOpenWallet={() => setScreen('wallet')}
            onStart={() => startRequest()}
            screen={screen}
          />
        )}
        {screen === 'wallet' && (
          <WalletScreen onBack={() => setScreen('profile')} />
        )}
      </main>
      <footer className="border-t border-separator-border bg-background-primary-default">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-5 text-caption-1-regular text-text-secondary sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <span>© {new Date().getFullYear()} RoadRescue NG · Roadside assistance preview</span>
          <span>Estimates are illustrative. In an emergency, call <a className="font-semibold text-emergency-red" href="tel:112">112</a>.</span>
        </div>
      </footer>
      <WhatsAppFloat />
    </div>
  )
}

export default RescueExperience
