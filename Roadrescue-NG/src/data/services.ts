import type { Service } from '../types'

export const services: Service[] = [
  { id: 'tyre', name: 'Flat tyre', icon: 'wheel', estimateMin: 8000, estimateMax: 15000, options: ['Fit my spare', 'Puncture repair', 'I need a new tyre'] },
  { id: 'battery', name: 'Battery', icon: 'battery', estimateMin: 7000, estimateMax: 18000, options: ['Jump-start', 'I need a new battery', 'Terminal problem'] },
  { id: 'engine', name: 'Engine trouble', icon: 'engine', estimateMin: 10000, estimateMax: 25000, options: ["Engine won't start", 'Overheating', 'Brake problem', 'Not sure'] },
  { id: 'fuel', name: 'Fuel delivery', icon: 'fuel', estimateMin: 5000, estimateMax: 12000, options: ['Petrol, 5 litres', 'Petrol, 10 litres', 'Diesel, 10 litres'] },
  { id: 'tow', name: 'Towing', icon: 'tow', estimateMin: 15000, estimateMax: 45000, options: ['Within 10 km', 'Long distance', 'To a workshop'] },
  { id: 'lockout', name: 'Locked out', icon: 'key', estimateMin: 6000, estimateMax: 15000, options: ['Keys inside car', 'Lost key', 'Boot locked'] },
  { id: 'accident', name: 'Accident help', icon: 'shield', estimateMin: 10000, estimateMax: 30000, options: ['Car can move', "Car can't move", 'Needs towing'] },
]
