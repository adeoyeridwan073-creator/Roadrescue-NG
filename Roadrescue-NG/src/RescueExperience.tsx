import { lazy, Suspense, useEffect, useState } from 'react'
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiMoonLine,
  RiPhoneLine,
  RiSearchLine,
  RiSunLine,
} from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { Input } from '@/components/base/input/input'
import { RadioGroup } from '@/components/base/radio/radio'
import Icon from './components/Icon'
import LocationPreview from './components/LocationPreview'
import RoadsidePhoto from './components/RoadsidePhoto'
import ServiceCard from './components/ServiceCard'
import WhatsAppFloat from './components/WhatsAppFloat'
import AccountScreen from './components/AccountScreen'
import BottomNav from './components/BottomNav'
import ChoiceChips from './components/ChoiceChips'
import HistoryScreen from './components/HistoryScreen'
import SosSheet from './components/SosSheet'
import { services } from './data/services'
import { loadProfile, loadRequests, mapsLink, saveProfile, saveRequests, whatsappLink, type Profile, type RescueRequest, type SavedRequest } from './lib/request'
import type { GpsCoordinates, IconName, LocationStatus, Service, Theme } from './types'

const LocationPickerMap = lazy(() => import('./components/LocationPickerMap'))

const vehicleTypes = [
  { id: 'sedan', label: 'Sedan', short: 'Car' },
  { id: 'suv', label: 'SUV', short: 'SUV' },
  { id: 'bus', label: 'Bus / van', short: 'Bus' },
  { id: 'truck', label: 'Truck', short: 'Truck' },
] as const

const paymentOptions = ['Bank transfer', 'Cash', 'POS'] as const

type VehicleType = (typeof vehicleTypes)[number]['id']
type Screen = 'home' | 'request' | 'history' | 'profile' | 'sent'
type MainScreen = 'home' | 'history' | 'profile'
type RequestStep = 1 | 2 | 3
type LocationMode = 'gps' | 'manual'
type RequestDetails = { option: string; issue: string; when: 'now' | 'later'; time: string; payment: string }

const emptyDetails: RequestDetails = { option: '', issue: '', when: 'now', time: '', payment: 'Bank transfer' }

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
  onSos,
}: {
  theme: Theme
  locationLabel: string
  pidgin: boolean
  screen: Screen
  onThemeToggle: () => void
  onPidginToggle: () => void
  onLocationClick: () => void
  onNavigate: (screen: MainScreen) => void
  onSos: () => void
}) {
  const navItems: { id: MainScreen; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'history', label: 'My requests' },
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
        <nav className="hidden flex-1 justify-center gap-1 lg:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              aria-current={screen === item.id || (item.id === 'home' && (screen === 'request' || screen === 'sent')) ? 'page' : undefined}
              className={`shrink-0 rounded-lg px-3 py-2 text-caption-1-semibold transition ${screen === item.id || (item.id === 'home' && (screen === 'request' || screen === 'sent')) ? 'bg-accent-50 text-accent-700 dark:bg-accent-950 dark:text-accent-200' : 'text-text-secondary hover:bg-background-secondary-default hover:text-text-primary'}`}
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
          <button className="hidden min-h-10 items-center rounded-xl bg-emergency-red px-4 text-body-medium font-bold text-text-white lg:inline-flex" onClick={onSos} type="button">SOS</button>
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
  onSos,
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
  onSos: () => void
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
          <p className="text-caption-1-semibold tracking-wider text-gold-light">ROADSIDE HELP IN LAGOS</p>
          <h1 className="mt-3 max-w-xl font-display text-title-1-semibold leading-tight text-text-white sm:text-display-3-bold">
            {pidgin ? 'Car wahala?' : 'Car trouble?'}
          </h1>
          <p className="mt-3 max-w-lg text-body-regular leading-7 text-text-white/75">
            {pidgin ? 'Pick wetin you need, share where you dey, send am to us for WhatsApp.' : 'Pick a service, share your location and send it to our dispatcher on WhatsApp.'}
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
              Get help now <RiArrowRightLine aria-hidden className="size-4" />
            </button>
            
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
            <small className="text-caption-1-regular text-text-secondary">If anyone is hurt or in danger, call before anything else.</small>
          </span>
          <button className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-emergency-red px-4 text-body-medium font-bold text-text-white hover:opacity-90" onClick={onSos} type="button">
            <RiPhoneLine aria-hidden className="size-4" /> Numbers
          </button>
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
          Prices are a guide. Our dispatcher confirms the final price with you before anyone sets off.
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
              <p className="text-caption-2-regular text-text-secondary">Added to your request</p>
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
                href={mapsLink(gpsCoordinates)}
                rel="noreferrer"
                target="_blank"
              >
                Open Google Maps
                <Icon name="arrowUpRight" size={15} />
              </a>
            </div>
          )}
          <p className="mt-2 text-caption-2-regular leading-5 text-text-tertiary">
            Map data © OpenStreetMap contributors. Your pin is shared only when you send a request.
          </p>
        </div>
      </section>
      </div>

      <section aria-labelledby="how-heading">
        <div className="relative overflow-hidden rounded-2xl bg-ink p-4 text-text-white">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
          <p className="relative text-body-medium" id="how-heading">How RoadRescue works</p>
          <ol className="relative mt-3 grid grid-cols-4 gap-1.5 text-center">
            {([
              { icon: 'wheel', label: 'Pick service' },
              { icon: 'pin', label: 'Share location' },
              { icon: 'whatsapp', label: 'Send on WhatsApp' },
              { icon: 'shield', label: 'Agree the price' },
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
            A real person reads your request, confirms the price and arrival time, then sends help.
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
  onVehicleTypeChange,
  details,
  onDetailsChange,
  sendHref,
  onSend,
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
  onVehicleTypeChange: (vehicleType: VehicleType) => void
  details: RequestDetails
  onDetailsChange: (change: Partial<RequestDetails>) => void
  sendHref: string
  onSend: () => void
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
  const stepTitles = ['Choose service', 'Pickup location', 'Check and send']
  const stepCopy = [
    'Pick the kind of help you need on the road.',
    'Share a pin or describe the nearest landmark.',
    'Check everything, then send it to our dispatcher on WhatsApp.',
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
            variant="secondary"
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
              <div className="grid gap-5 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
                <ChoiceChips label="What exactly is wrong?" onChange={(option) => onDetailsChange({ option })} options={selectedService.options} value={details.option} />
                <label className="grid gap-2 text-body-medium text-text-primary">
                  Anything we should know? (optional)
                  <textarea
                    className="min-h-20 w-full rounded-xl border border-border-button-default bg-background-primary-default p-3 text-body-regular text-text-primary placeholder:text-text-placeholder focus-visible:outline-2 focus-visible:outline-border-focus-ring"
                    maxLength={300}
                    onChange={(event) => onDetailsChange({ issue: event.target.value })}
                    placeholder="e.g. No spare tyre, 2 children in the car"
                    value={details.issue}
                  />
                </label>
                <ChoiceChips
                  label="Vehicle size"
                  onChange={(label) => {
                    const vehicle = vehicleTypes.find((option) => option.label === label)
                    if (vehicle) onVehicleTypeChange(vehicle.id)
                  }}
                  options={vehicleTypes.map((vehicle) => vehicle.label)}
                  value={vehicleLabel(vehicleType)}
                />
              </div>
            )}
            {selectedService && (
              <div className="rounded-2xl border border-safety-yellow/40 bg-safety-yellow/10 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Icon name={selectedService.icon} size={19} className="text-brand-forest dark:text-safety-yellow" />
                  <span className="text-body-medium text-text-primary">{selectedService.name}</span>
                  <strong className="ml-auto text-body-medium text-text-primary">{priceRange(selectedService)}</strong>
                </div>
                <p className="mt-2 text-caption-1-regular leading-5 text-text-secondary">A guide only. Bigger vehicles and longer distances can cost more. We confirm the price before anyone sets off.</p>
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
                <p className="mt-1 text-caption-1-regular leading-5 text-text-secondary">Your browser will ask permission. It's shared with us only when you send the request.</p>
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
              </div>
            )}
            {locationMode === 'gps' && locationError && (
              <div className="rounded-xl border border-accent-200 bg-accent-50 p-3 text-caption-1-regular leading-5 text-accent-800 dark:border-accent-800 dark:bg-accent-950 dark:text-accent-200" role="alert">
                {locationError} <button className="font-semibold underline underline-offset-2" onClick={() => onLocationModeChange('manual')} type="button">Enter it manually</button>
              </div>
            )}
            <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-4">
                <Input
                  className="w-full"
                  fieldClassName="!h-11 !rounded-xl !bg-background-primary-default !ring-1 !ring-border-button-default focus-within:!ring-2 focus-within:!ring-border-focus-ring"
                  hint="Helps us find you faster."
                  id="landmark"
                  label="Nearby landmark (optional)"
                  onChange={onLandmarkChange}
                  placeholder="e.g. Opposite the fuel station"
                  type="text"
                  value={landmark}
                  autoComplete="off"
                />
            </div>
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
                  <strong className="text-body-medium text-text-primary">{selectedService.name}{details.option ? ` · ${details.option}` : ''}</strong>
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
                <span className="text-caption-1-regular text-text-secondary">Vehicle size</span>
                <strong className="text-body-medium text-text-primary">{vehicleLabel(vehicleType)}</strong>
              </div>
            </div>
            <div className="grid gap-5 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
              <ChoiceChips label="When do you need help?" onChange={(choice) => onDetailsChange({ when: choice === 'Now' ? 'now' : 'later' })} options={['Now', 'Later']} value={details.when === 'now' ? 'Now' : 'Later'} />
              {details.when === 'later' && (
                <label className="grid gap-2 text-body-medium text-text-primary">
                  Day and time
                  <input
                    className="min-h-11 w-full rounded-xl border border-border-button-default bg-background-primary-default px-3 text-body-regular text-text-primary focus-visible:outline-2 focus-visible:outline-border-focus-ring"
                    onChange={(event) => onDetailsChange({ time: event.target.value })}
                    type="datetime-local"
                    value={details.time}
                  />
                </label>
              )}
              <ChoiceChips label="How would you like to pay?" onChange={(payment) => onDetailsChange({ payment })} options={paymentOptions} value={details.payment} />
            </div>
            <p className="text-caption-1-regular leading-5 text-text-secondary">
              Nothing is paid here. WhatsApp opens with your request filled in, including your location. Press send there, and we reply with the price and arrival time.
            </p>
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
          canContinue ? (
            <a className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-whatsapp px-4 text-body-medium font-bold text-text-white no-underline hover:bg-brand-whatsapp-hover" href={sendHref} onClick={onSend} rel="noreferrer" target="_blank">
              <Icon name="whatsapp" size={20} /> Send request on WhatsApp
            </a>
          ) : (
            <Button className="min-h-12 flex-1 rounded-xl" disabled type="button" variant="primary">Choose a day and time first</Button>
          )
        )}
      </div>
    </section>
  )
}

function SentScreen({ request, onNewRequest, onHistory }: { request: RescueRequest; onNewRequest: () => void; onHistory: () => void }) {
  const next = [
    'Press send in WhatsApp. We only get your request after you do.',
    'Our dispatcher replies with the price and arrival time.',
    'If you agree, help sets off. Agree with us how and when you pay.',
  ]

  return (
    <section className="mx-auto max-w-3xl space-y-4 py-2" aria-labelledby="sent-heading">
      <h1 className="text-title-1-semibold text-text-primary" id="sent-heading">Now press send in WhatsApp</h1>
      <p className="text-body-regular leading-6 text-text-secondary">{request.service}{request.option ? ` · ${request.option}` : ''} · price guide {request.estimate}</p>
      <ol className="grid list-none gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
        {next.map((item, index) => (
          <li className="flex items-start gap-3 text-body-regular leading-6 text-text-primary" key={item}>
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-100 text-caption-1-semibold text-accent-800 dark:bg-accent-900 dark:text-accent-100">{index + 1}</span>
            {item}
          </li>
        ))}
      </ol>
      <a className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-whatsapp px-4 text-body-medium font-bold text-text-white no-underline hover:bg-brand-whatsapp-hover" href={whatsappLink(request)} rel="noreferrer" target="_blank">
        <Icon name="whatsapp" size={20} /> WhatsApp didn't open? Try again
      </a>
      <div className="grid grid-cols-2 gap-2">
        <Button className="min-h-11 rounded-xl" onClick={onHistory} type="button" variant="secondary">My requests</Button>
        <Button className="min-h-11 rounded-xl" onClick={onNewRequest} type="button" variant="secondary">New request</Button>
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
  const [details, setDetails] = useState<RequestDetails>(emptyDetails)
  const [sosOpen, setSosOpen] = useState(false)
  const [profile, setProfile] = useState<Profile>(loadProfile)
  const [requests, setRequests] = useState<SavedRequest[]>(loadRequests)
  const [sentRequest, setSentRequest] = useState<RescueRequest | null>(null)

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
      : selectedService !== null && hasLocation && (details.when === 'now' || details.time !== '')
  const usesPin = locationMode === 'gps' && gpsCoordinates !== null
  const currentRequest: RescueRequest | null = selectedService && {
    service: selectedService.name,
    option: details.option,
    issue: details.issue.trim(),
    vehicle: [vehicleLabel(vehicleType), profile.vehicle, profile.plate].filter(Boolean).join(', '),
    name: profile.name,
    place: [usesPin ? '' : pickupLocation.trim(), landmark.trim()].filter(Boolean).join(', '),
    coordinates: usesPin ? gpsCoordinates : null,
    estimate: priceRange(selectedService),
    when: details.when === 'now' ? 'Now' : details.time.replace('T', ' at '),
    payment: details.payment,
  }

  function updateDetails(change: Partial<RequestDetails>) {
    setDetails((current) => ({ ...current, ...change }))
  }

  function chooseService(service: Service) {
    if (service.id !== selectedService?.id) updateDetails({ option: '' })
    setSelectedService(service)
  }

  function recordSend() {
    if (!currentRequest) return
    const saved: SavedRequest = { ...currentRequest, id: `${Date.now()}`, createdAt: new Date().toISOString() }
    const nextRequests = [saved, ...requests].slice(0, 30)
    setRequests(nextRequests)
    saveRequests(nextRequests)
    setSentRequest(currentRequest)
    setScreen('sent')
  }

  function removeRequest(id: string) {
    const nextRequests = requests.filter((request) => request.id !== id)
    setRequests(nextRequests)
    saveRequests(nextRequests)
  }

  function resetRequest() {
    setSelectedService(null)
    setStep(1)
    setLocationMode('gps')
    setPickupLocation('')
    setLandmark('')
    setGpsCoordinates(null)
    setLocationStatus('idle')
    setLocationError('')
    setDetails(emptyDetails)
  }

  function startRequest(service?: Service, nextStep: RequestStep = 1) {
    if (service) chooseService(service)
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
    setLocationMode('gps')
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
  }

  function openHome() {
    setScreen('home')
  }

  function openRequestAtLocation() {
    if (selectedService) {
      startRequest(undefined, 2)
      return
    }
    startRequest()
  }

  function navigateToScreen(nextScreen: MainScreen) {
    setScreen(nextScreen)
  }

  return (
    <div className="min-h-dvh bg-background-full text-text-primary">
      <AppHeader
        locationLabel={locationLabel}
        onNavigate={navigateToScreen}
        onPidginToggle={() => setPidgin((current) => !current)}
        onLocationClick={openRequestAtLocation}
        onSos={() => setSosOpen(true)}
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
            onSos={() => setSosOpen(true)}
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
            onSelectService={chooseService}
            onVehicleTypeChange={setVehicleType}
            details={details}
            onDetailsChange={updateDetails}
            sendHref={currentRequest ? whatsappLink(currentRequest) : ''}
            onSend={recordSend}
            onUseLocation={useCurrentLocation}
            pickupLocation={pickupLocation}
            selectedService={selectedService}
            step={step}
            vehicleType={vehicleType}
          />
        )}
        {screen === 'sent' && sentRequest && (
          <SentScreen
            onHistory={() => setScreen('history')}
            onNewRequest={() => {
              resetRequest()
              setScreen('request')
            }}
            request={sentRequest}
          />
        )}
        {screen === 'history' && (
          <HistoryScreen onRemove={removeRequest} onStart={() => startRequest()} requests={requests} />
        )}
        {screen === 'profile' && (
          <AccountScreen
            onSave={(nextProfile) => {
              setProfile(nextProfile)
              saveProfile(nextProfile)
            }}
            onSos={() => setSosOpen(true)}
            profile={profile}
          />
        )}
      </main>
      <footer className="mb-16 border-t border-separator-border bg-background-primary-default lg:mb-0">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-5 text-caption-1-regular text-text-secondary sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <span>© {new Date().getFullYear()} RoadRescue NG</span>
          <span>Prices are a guide until we confirm them. In an emergency, call <a className="font-semibold text-emergency-red" href="tel:112">112</a>.</span>
        </div>
      </footer>
      {screen !== 'request' && screen !== 'sent' && <WhatsAppFloat />}
      <BottomNav current={screen === 'history' || screen === 'profile' ? screen : 'home'} onNavigate={navigateToScreen} onSos={() => setSosOpen(true)} />
      <SosSheet
        gpsCoordinates={gpsCoordinates}
        locationError={locationError}
        locationStatus={locationStatus}
        onClose={() => setSosOpen(false)}
        onUseLocation={pinpointHomeLocation}
        open={sosOpen}
      />
    </div>
  )
}

export default RescueExperience
