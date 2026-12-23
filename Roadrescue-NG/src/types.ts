export type Theme = 'dark' | 'light'

export type LocationStatus = 'idle' | 'loading' | 'gps' | 'manual' | 'map'

export type GpsCoordinates = {
  latitude: number
  longitude: number
}

export type IconName =
  | 'arrowRight'
  | 'arrowUpRight'
  | 'badge'
  | 'battery'
  | 'check'
  | 'clock'
  | 'engine'
  | 'fuel'
  | 'gps'
  | 'headset'
  | 'info'
  | 'key'
  | 'lock'
  | 'moon'
  | 'pin'
  | 'phone'
  | 'receipt'
  | 'road'
  | 'shield'
  | 'star'
  | 'sun'
  | 'tow'
  | 'wheel'
  | 'whatsapp'

export type Service = {
  id: string
  name: string
  short: string
  lamp: 'amber' | 'red' | 'green' | 'blue'
  icon: IconName
  estimateMin: number
  estimateMax: number
  options: string[]
}
