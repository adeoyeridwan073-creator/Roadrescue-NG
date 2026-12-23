import { DISPATCH_WHATSAPP } from '../data/contact'
import type { GpsCoordinates } from '../types'

export type RescueRequest = {
  service: string
  option: string
  issue: string
  vehicle: string
  name: string
  place: string
  coordinates: GpsCoordinates | null
  estimate: string
  when: string
  payment: string
}

export type SavedRequest = RescueRequest & { id: string; createdAt: string }

export type Profile = { name: string; vehicle: string; plate: string }

const REQUESTS_KEY = 'roadrescue-requests'
const PROFILE_KEY = 'roadrescue-profile'

export function mapsLink({ latitude, longitude }: GpsCoordinates) {
  return `https://www.google.com/maps/search/?api=1&query=${latitude.toFixed(6)},${longitude.toFixed(6)}`
}

export function requestMessage(request: RescueRequest) {
  const lines = [
    '*RoadRescue NG request*',
    `Service: ${request.service}${request.option ? ` (${request.option})` : ''}`,
    request.issue && `Problem: ${request.issue}`,
    `Vehicle: ${request.vehicle}`,
    request.place && `Place: ${request.place}`,
    request.coordinates && `Map: ${mapsLink(request.coordinates)}`,
    `When: ${request.when}`,
    `Payment: ${request.payment}`,
    `Price guide I saw: ${request.estimate}`,
    request.name && `Name: ${request.name}`,
  ].filter(Boolean)
  return `${lines.join('\n')}\n\nPlease confirm the price and arrival time before anyone sets off.`
}

export function whatsappLink(request: RescueRequest) {
  return `https://wa.me/${DISPATCH_WHATSAPP}?text=${encodeURIComponent(requestMessage(request))}`
}

function read<T>(key: string, fallback: T): T {
  try {
    const saved = window.localStorage.getItem(key)
    return saved ? (JSON.parse(saved) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be full or blocked. The request itself still works.
  }
}

export function loadRequests(): SavedRequest[] {
  const saved = read<unknown>(REQUESTS_KEY, [])
  return Array.isArray(saved) ? (saved as SavedRequest[]) : []
}

export const saveRequests = (requests: SavedRequest[]) => write(REQUESTS_KEY, requests)

export function loadProfile(): Profile {
  return { name: '', vehicle: '', plate: '', ...read<Partial<Profile>>(PROFILE_KEY, {}) }
}

export const saveProfile = (profile: Profile) => write(PROFILE_KEY, profile)
