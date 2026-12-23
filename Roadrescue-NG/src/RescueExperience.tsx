import { lazy, Suspense, useEffect, useState } from 'react'
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiMoonLine,
  RiSunLine,
} from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { Input } from '@/components/base/input/input'
import Icon from './components/Icon'
import LocationPreview from './components/LocationPreview'
import PriceGauge from './components/PriceGauge'
import ServiceDial from './components/ServiceDial'
import AccountScreen from './components/AccountScreen'
import BottomNav from './components/BottomNav'
import ChoiceChips from './components/ChoiceChips'
import HistoryScreen from './components/HistoryScreen'
import SosSheet from './components/SosSheet'
import { services } from './data/services'
import { faqs } from './data/site'
import { loadProfile, loadRequests, mapsLink, saveProfile, saveRequests, whatsappLink, type Profile, type RescueRequest, type SavedRequest } from './lib/request'
import { DISPATCH_WHATSAPP } from './data/contact'
import type { GpsCoordinates, LocationStatus, Service, Theme } from './types'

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

function vehicleLabel(vehicleType: VehicleType) {
  return vehicleTypes.find((vehicle) => vehicle.id === vehicleType)?.label ?? 'Sedan'
}

// Until someone chooses, the dashboard is light by day, when a dark screen is hard to
// read in the sun, and dark at night, when a bright one dazzles.
function getInitialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem('roadrescue-look')
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // Storage can be blocked. The time of day still works.
  }
  const hour = new Date().getHours()
  return hour >= 6 && hour < 18 ? 'light' : 'dark'
}

// The logo: the Lekki-Ikoyi Link Bridge. The same file is the browser tab and home-screen icon.
function BrandMark() {
  return <img alt="" className="size-10 shrink-0" height={40} src={`${import.meta.env.BASE_URL}roadrescue-mark.svg`} width={40} />
}

function AppHeader({ theme, pidgin, screen, onThemeToggle, onPidginToggle, onNavigate, onSos }: {
  theme: Theme
  pidgin: boolean
  screen: Screen
  onThemeToggle: () => void
  onPidginToggle: () => void
  onNavigate: (screen: MainScreen) => void
  onSos: () => void
}) {
  const current = screen === 'history' || screen === 'profile' ? screen : 'home'
  const navItems: { id: MainScreen; label: string }[] = [
    { id: 'home', label: 'Get help' },
    { id: 'history', label: 'My requests' },
    { id: 'profile', label: 'My details' },
  ]

  return (
    <header className="bg-background-primary-default text-text-primary">
      <div className="mx-auto flex min-h-18 max-w-[1200px] items-center gap-2 px-4 sm:gap-6 sm:px-6">
        <a className="flex min-h-11 items-center gap-2 text-text-primary no-underline sm:gap-3" href="#home" onClick={(event) => {
          event.preventDefault()
          onNavigate('home')
        }}>
          <BrandMark />
          <span className="text-[1.0625rem] font-bold leading-none min-[375px]:text-[1.25rem]">RoadRescue NG</span>
        </a>
        <nav aria-label="Main navigation" className="hidden flex-1 gap-2 lg:flex">
          {navItems.map((item) => (
            <button
              aria-current={current === item.id ? 'page' : undefined}
              className="min-h-11 rounded-md px-3 text-[1rem] font-semibold text-text-secondary underline-offset-8 hover:text-text-primary aria-[current=page]:text-text-primary aria-[current=page]:underline aria-[current=page]:decoration-3"
              key={item.id}
              onClick={() => onNavigate(item.id)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button className="min-h-11 rounded-md px-3 text-[1rem] font-semibold text-text-secondary hover:text-text-primary" onClick={onPidginToggle} type="button">
            {pidgin ? 'English' : 'Pidgin'}
          </button>
          <button aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} className="grid size-11 place-items-center rounded-md text-text-secondary hover:text-text-primary" onClick={onThemeToggle} type="button">
            {theme === 'dark' ? <RiSunLine aria-hidden className="size-5" /> : <RiMoonLine aria-hidden className="size-5" />}
          </button>
          <button className="ml-2 hidden min-h-11 rounded-md bg-emergency-red px-4 text-[1rem] font-bold text-text-white lg:block" onClick={onSos} type="button">SOS numbers</button>
        </div>
      </div>
    </header>
  )
}

const homeCopy = {
  en: {
    title: 'Broken down in Lagos?',
    offer: '24/7 roadside assistance across Lagos: towing, tyre, battery and fuel.',
    intro: 'Turn the dial to the problem, or tap it.',
    price: 'See the price',
    danger: 'Someone is hurt',
    dangerAction: 'Emergency numbers',
    where: 'Where is the car?',
    whereHelp: 'Use your location, or tap the map to drop a pin. You can also type a landmark in the next step.',
    find: 'Use my location',
    finding: 'Finding you…',
    how: 'What happens next',
    steps: ['Pick the problem and tell us where you are.', 'WhatsApp opens with your request written out. Press send.', 'We reply with the price and how long help will take.', 'If you agree, help sets off.'],
    wait: 'While you wait',
    waitText: "If it's safe, get everyone out on the side away from traffic. Put your hazard lights on, and set your warning triangle well behind the car. Wait behind a barrier if there is one.",
  },
  pcm: {
    title: 'Motor don spoil for Lagos?',
    offer: '24/7 help for road, anywhere for Lagos: towing, tyre, battery and fuel.',
    intro: 'Turn the dial reach the problem, or tap am.',
    price: 'See the price',
    danger: 'Person wound',
    dangerAction: 'Emergency numbers',
    where: 'Where the motor dey?',
    whereHelp: 'Use your location, or tap the map put pin. You fit still write landmark for the next step.',
    find: 'Use my location',
    finding: 'We dey find you…',
    how: 'Wetin go happen next',
    steps: ['Pick wetin spoil, tell us where you dey.', 'WhatsApp go open with everything wey you talk. Press send.', 'We go reply with the price and when help go reach.', 'If you gree, help go dey come.'],
    wait: 'As you dey wait',
    waitText: 'If e safe, make everybody comot for the side wey motor no dey pass. On your hazard light, put your triangle well well for back of the motor. If barrier dey, stand behind am.',
  },
}

function HomeScreen({ service, onServiceChange, onContinue, gpsCoordinates, locationStatus, locationError, onUseLocation, onMapLocationChange, onSos, pidgin }: {
  service: Service
  onServiceChange: (service: Service) => void
  onContinue: () => void
  gpsCoordinates: GpsCoordinates | null
  locationStatus: LocationStatus
  locationError: string
  onUseLocation: () => void
  onMapLocationChange: (coordinates: GpsCoordinates) => void
  onSos: () => void
  pidgin: boolean
}) {
  const copy = homeCopy[pidgin ? 'pcm' : 'en']

  return (
    <div className="grid gap-16 lg:gap-24">
      <div className="grid gap-4 lg:gap-6">
        {/* One column on a phone. On a wide screen: words, price and button on one side, dial on the other. */}
        <section aria-labelledby="home-heading" className="sign grid gap-4 px-4 pb-5 pt-7 sm:px-9 sm:pb-8 min-[700px]:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] min-[700px]:gap-x-7 lg:gap-x-10 xl:gap-x-16 min-[700px]:gap-y-10 min-[700px]:px-8 lg:px-12 xl:px-16 min-[700px]:py-12">
          <div className="px-1 min-[700px]:self-end min-[700px]:px-0">
            <h1 className="text-[2.25rem] font-extrabold leading-[1.05] min-[700px]:text-[2.5rem] lg:text-[3.25rem] xl:text-[4.25rem] xl:leading-none" id="home-heading">{copy.title}</h1>
            <p className="mt-2 text-[1.125rem] font-bold leading-snug min-[700px]:mt-4 lg:text-[1.375rem]">{copy.offer}</p>
            <p className="mt-2 lg:text-[1.25rem]">{copy.intro}</p>
          </div>
          <div className="-mx-1 pt-1 sm:mx-0 min-[700px]:col-start-2 min-[700px]:row-span-2 min-[700px]:row-start-1 min-[700px]:self-center">
            <ServiceDial onSelect={onServiceChange} selected={service} services={services} />
          </div>
          <div className="grid min-[700px]:max-w-[26rem] min-[700px]:self-start">
            <p aria-hidden className="hidden min-[700px]:block">
              <span className="block text-[1.75rem] font-bold leading-tight text-action">{service.name}</span>
              <span className="block whitespace-nowrap text-[1.75rem] font-bold leading-tight">{formatNaira(service.estimateMin)} to {formatNaira(service.estimateMax)}</span>
            </p>
            <button className="min-h-16 rounded-md bg-action px-5 text-[1.375rem] font-bold text-on-action hover:bg-action-hover min-[700px]:mt-6" onClick={onContinue} type="button"><span className="min-[700px]:hidden">{copy.price}</span><span className="hidden min-[700px]:inline">Get help now</span></button>
          </div>
        </section>

        <button className="flex min-h-18 items-center gap-4 rounded-2xl bg-emergency-red px-5 py-3 text-left text-text-white min-[700px]:px-8 lg:px-12 xl:px-16" onClick={onSos} type="button">
          <svg aria-hidden className="w-11 shrink-0" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="3.5" viewBox="0 0 50 46"><path d="M25 3 48 43H2zM25 17 37 37H13z" /></svg>
          <span className="grid"><strong className="text-[1.375rem] font-bold leading-tight">{copy.danger}</strong><span>{copy.dangerAction}</span></span>
        </button>

        <section aria-labelledby="where-heading" className="mt-6 grid gap-4 lg:mt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
          <div>
            <h2 className="text-[1.75rem] font-extrabold leading-tight" id="where-heading">{copy.where}</h2>
            <p className="mt-2 text-text-secondary">{copy.whereHelp}</p>
            <button
              className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-md border-2 border-border-button-default px-4 font-semibold hover:bg-background-secondary-hover disabled:cursor-wait"
              disabled={locationStatus === 'loading'}
              onClick={onUseLocation}
              type="button"
            >
              <Icon name="gps" size={20} /> {locationStatus === 'loading' ? copy.finding : copy.find}
            </button>
            {locationError && <p className="mt-2 text-text-error-primary" role="alert">{locationError}</p>}
            <p aria-live="polite" className="mt-3 text-[1rem] text-text-secondary">
              {gpsCoordinates ? 'Pin set. Now see the price.' : 'We only see your pin when you send a request.'}
            </p>
          </div>
          <Suspense fallback={<div aria-label="Loading map" className="location-picker-map-frame h-68 bg-background-secondary-default" />}>
            <LocationPickerMap coordinates={gpsCoordinates} onSelect={onMapLocationChange} />
          </Suspense>
        </section>
      </div>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <section aria-labelledby="how-heading">
          <h2 className="text-[1.75rem] font-extrabold leading-tight" id="how-heading">{copy.how}</h2>
          <ol className="mt-5 grid max-w-[38rem] list-none gap-4 p-0">
            {copy.steps.map((item, index) => (
              <li className="flex items-baseline gap-4 text-[1.125rem]" key={item}>
                <span aria-hidden className="w-5 shrink-0 text-[1.5rem] font-bold leading-none text-accent-500 dark:text-accent-300">{index + 1}</span>
                {item}
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="wait-heading">
          <h2 className="text-[1.75rem] font-extrabold leading-tight" id="wait-heading">{copy.wait}</h2>
          <p className="mt-4 max-w-[38rem] text-[1.125rem]">{copy.waitText}</p>
        </section>
      </div>

      <section aria-labelledby="questions-heading">
        <h2 className="text-[1.75rem] font-extrabold leading-tight" id="questions-heading">Common questions</h2>
        <div className="mt-6 grid gap-x-12 gap-y-8 lg:grid-cols-2">
          {faqs.map((item) => (
            <div key={item.question}>
              <h3 className="text-[1.25rem] font-bold leading-tight">{item.question}</h3>
              <p className="mt-2 max-w-[38rem] text-text-secondary">{item.answer}</p>
            </div>
          ))}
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
  const stepTitles = [selectedService?.name ?? '', 'Where is the car?', 'Check and send']
  const stepCopy = [
    '',
    'Share your location, or type the road and a landmark.',
    'Check everything, then send it to our dispatcher on WhatsApp.',
  ]

  return (
    <section className="mx-auto max-w-3xl pb-5" aria-labelledby="request-heading">
      <div className="rounded-2xl border border-border-button-default bg-background-primary-default px-4 pb-3 pt-3">
        <div className="flex items-center gap-2.5">
          <Button
            aria-label="Go back"
            className="!size-11 !rounded-full"
            iconOnly
            leadingIcon={RiArrowLeftLine}
            onClick={onBack}
            size="small"
            type="button"
            variant="secondary"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[0.9375rem] text-text-secondary">Step {step} of 3</p>
            <h1 className="text-[1.5rem] font-bold leading-tight text-text-primary" id="request-heading">{stepTitles[step - 1]}</h1>
          </div>
          <Button
            className="grid !size-11 shrink-0 place-items-center rounded-full text-text-secondary hover:bg-background-secondary-default hover:text-text-primary"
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
        {step > 1 && <p className="text-body-regular leading-6 text-text-secondary">{stepCopy[step - 1]}</p>}

        {step === 1 && (
          <>
            {selectedService && (
              <div className="sign px-4 pb-6 pt-5 text-center">
                <PriceGauge key={selectedService.id} service={selectedService} />
                <p className="-mt-1 whitespace-nowrap text-[clamp(1.375rem,7.2vw,2.5rem)] font-bold leading-tight">{formatNaira(selectedService.estimateMin)} to {formatNaira(selectedService.estimateMax)}</p>
                <p className="mx-auto mt-1 max-w-[26rem] text-balance text-text-secondary">The dial shows thousands of naira. Bigger vehicles and longer distances can cost more. We confirm the price before anyone sets off.</p>
              </div>
            )}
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
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-background-secondary-default text-accent-500 dark:text-accent-300">
                  <Icon name="gps" size={27} />
                </span>
                <h2 className="mt-3 text-title-3-semibold text-text-primary">Use your current location</h2>
                <p className="mt-1 text-caption-1-regular  text-text-secondary">Your browser will ask permission. It's shared with us only when you send the request.</p>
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
                    {locationStatus === 'map' ? 'Map pin set at' : 'Location found at'} {gpsCoordinates.latitude.toFixed(4)}, {gpsCoordinates.longitude.toFixed(4)}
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
              <div className="rounded-xl border border-accent-200 bg-accent-50 p-3 text-caption-1-regular  text-accent-800 dark:border-accent-800 dark:bg-accent-950 dark:text-accent-200" role="alert">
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
              <h2 className="text-[1.125rem] font-bold text-text-primary">Your request</h2>
              <div className="mt-3 flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-background-secondary-default text-accent-700 dark:text-accent-300">
                  <Icon name={selectedService.icon} size={21} />
                </span>
                <span className="grid min-w-0 flex-1 gap-1">
                  <strong className="text-body-medium text-text-primary">{selectedService.name}{details.option ? `: ${details.option}` : ''}</strong>
                  <small className="break-words text-caption-1-regular text-text-secondary">
                    {locationMode === 'gps' && gpsCoordinates
                      ? `Map pin ${gpsCoordinates.latitude.toFixed(4)}, ${gpsCoordinates.longitude.toFixed(4)}`
                      : pickupLocation.trim()}
                    {landmark.trim() ? `, ${landmark.trim()}` : ''}
                  </small>
                </span>
              </div>
              <div className="mt-4 flex items-start justify-between gap-4 border-t border-separator-border pt-3">
                <span className="text-caption-1-regular text-text-secondary">Price guide</span>
                <strong className="whitespace-nowrap text-body-medium text-text-primary">{priceRange(selectedService)}</strong>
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
            <p className="text-caption-1-regular  text-text-secondary">
              Nothing is paid here. WhatsApp opens with your request filled in, including your location. Press send there, and we reply with the price and arrival time.
            </p>
          </>
        )}
      </div>

      <div className="mt-5 flex gap-2 border-t border-separator-border pt-4">
        <Button className="min-h-11 rounded-xl px-4" onClick={onBack} type="button" variant="secondary">
          {step === 1 ? 'Dashboard' : 'Back'}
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
            <a className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-action px-4 text-[1.0625rem] font-bold text-on-action no-underline hover:bg-action-hover" href={sendHref} onClick={onSend} rel="noreferrer" target="_blank">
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
      <p className="text-body-regular leading-6 text-text-secondary">{request.service}{request.option ? `: ${request.option}` : ''}. Price guide {request.estimate}.</p>
      <ol className="grid list-none gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
        {next.map((item, index) => (
          <li className="flex items-start gap-3 text-body-regular leading-6 text-text-primary" key={item}>
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-500 text-caption-1-semibold text-text-white">{index + 1}</span>
            {item}
          </li>
        ))}
      </ol>
      <a className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-action px-4 text-[1.0625rem] font-bold text-on-action no-underline hover:bg-action-hover" href={whatsappLink(request)} rel="noreferrer" target="_blank">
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
  const [dialService, setDialService] = useState<Service>(services[0])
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
  }, [theme])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, step])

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

  function startRequest(service: Service) {
    chooseService(service)
    setStep(1)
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

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      window.localStorage.setItem('roadrescue-look', next)
    } catch {
      // Storage can be blocked. The choice still holds for this visit.
    }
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

  function navigateToScreen(nextScreen: MainScreen) {
    setScreen(nextScreen)
  }

  return (
    <div className="min-h-dvh bg-background-full text-text-primary">
      <AppHeader
        onNavigate={navigateToScreen}
        onPidginToggle={() => setPidgin((current) => !current)}
        onSos={() => setSosOpen(true)}
        onThemeToggle={toggleTheme}
        pidgin={pidgin}
        screen={screen}
        theme={theme}
      />
      <main className="mx-auto min-h-[calc(100dvh-13rem)] w-full max-w-[1200px] px-4 pb-16 pt-4 sm:px-6 lg:pb-24 lg:pt-6" id="app-content">
        {screen === 'home' && (
          <HomeScreen
            onContinue={() => startRequest(dialService)}
            onServiceChange={setDialService}
            service={dialService}
            gpsCoordinates={gpsCoordinates}
            locationStatus={locationStatus}
            locationError={locationError}
            onUseLocation={pinpointHomeLocation}
            onMapLocationChange={selectMapLocation}
            onSos={() => setSosOpen(true)}
            pidgin={pidgin}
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
              setScreen('home')
            }}
            request={sentRequest}
          />
        )}
        {screen === 'history' && (
          <HistoryScreen onRemove={removeRequest} onStart={openHome} requests={requests} />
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
      <footer className="mb-16 bg-background-primary-default lg:mb-0">
        <div className="mx-auto grid max-w-[1200px] gap-2 px-4 py-8 text-[1rem] text-text-secondary sm:px-6">
          <p className="font-bold text-text-primary">RoadRescue NG, Lagos</p>
          <p>WhatsApp <a className="font-semibold text-text-primary" href={`https://wa.me/${DISPATCH_WHATSAPP}`} rel="noreferrer" target="_blank">0901 648 6105</a></p>
          <p>Prices are a guide until we confirm them. We are not an emergency service: call <a className="font-semibold text-text-primary" href="tel:112">112</a>.</p>
        </div>
      </footer>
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
