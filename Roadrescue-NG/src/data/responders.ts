export type Responder = {
  name: string
  company: string
  rating: number
  vehicle: string
  plate: string
  distanceKm: number
  etaMinutes: number
}

export const responders: Responder[] = [
  {
    name: 'Adewale Bakare',
    company: 'SwiftTow Lagos',
    rating: 4.9,
    vehicle: 'Toyota Hilux · Tow flatbed',
    plate: 'AAA-214-XA',
    distanceKm: 1.2,
    etaMinutes: 9,
  },
  {
    name: 'Chinedu Obi',
    company: 'Obi Auto Rescue',
    rating: 4.8,
    vehicle: 'Ford Transit · Rescue van',
    plate: 'GGE-882-AA',
    distanceKm: 2.4,
    etaMinutes: 13,
  },
  {
    name: 'Fatima Abdullahi',
    company: 'FA Roadside Pro',
    rating: 4.9,
    vehicle: 'Nissan Patrol · Heavy duty',
    plate: 'KJA-551-LD',
    distanceKm: 3.1,
    etaMinutes: 15,
  },
  {
    name: 'Emeka Nwosu',
    company: '24/7 Mech Hub',
    rating: 4.7,
    vehicle: 'Mercedes Sprinter · Workshop',
    plate: 'LSD-334-XM',
    distanceKm: 3.8,
    etaMinutes: 17,
  },
  {
    name: 'Tunde Alabi',
    company: 'Lagos Fuel Express',
    rating: 4.8,
    vehicle: 'Suzuki Carry · Fuel safe',
    plate: 'KTU-990-TA',
    distanceKm: 4.5,
    etaMinutes: 19,
  },
  {
    name: 'Blessing Eze',
    company: 'FixMyTyre NG',
    rating: 4.9,
    vehicle: 'Kia K2700 · Tyre rig',
    plate: 'FKJ-221-BE',
    distanceKm: 5,
    etaMinutes: 21,
  },
]
