import type { ReactNode, SVGProps } from 'react'
import type { IconName } from '../types'

const iconPaths = {
  arrowRight: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
  arrowUpRight: <><path d="M7 17 17 7" /><path d="M7 7h10v10" /></>,
  badge: <><path d="M12 3 14.5 5l3.2-.1.8 3.1 2.5 2-1.4 2.9.4 3.2-3 1.1-1.7 2.7-3-1-3 1-1.7-2.7-3-1.1.4-3.2-1.4-2.9 2.5-2 .8-3.1 3.2.1L12 3Z" /><path d="m9 12 2 2 4-4" /></>,
  battery: <><rect x="3" y="7" width="17" height="11" rx="2" /><path d="M22 11v3M7 7V5m9 2V5m-6 5-2 3h3l-1 3 4-5h-3l1-2" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  engine: <><path d="M3 10h3l2-3h7l2 3h2l2 2v5h-3l-2 2H8l-2-2H3v-7Z" /><path d="M8 7V5h6v2m-5 5h4" /></>,
  fuel: <><path d="M5 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17" /><path d="M4 21h13M8 7h5v5H8zM16 8h2l2 2v7a2 2 0 0 0 4 0v-5l-3-3" /></>,
  gps: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3m0 14v3M2 12h3m14 0h3" /><circle cx="12" cy="12" r="8" /></>,
  headset: <><path d="M3 13v-2a9 9 0 0 1 18 0v2" /><path d="M5 13h2v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2Zm14 0h-2v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2ZM17 19a5 5 0 0 1-5 3h-1" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
  key: <><circle cx="8" cy="15" r="5" /><path d="m11.5 11.5 9-9 2 2-2 2 2 2-3 3-2-2-2 2" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2" /></>,
  moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  phone: <><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2.1Z" /></>,
  receipt: <><path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z" /><path d="M9 8h6m-6 4h6m-6 4h3" /></>,
  road: <><path d="m8 3-4 18m12-18 4 18M12 4v3m0 4v3m0 4v3" /><path d="M9 3h6m-7 18h8" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
  tow: <><path d="M3 7h10v10H3z" /><path d="M13 10h4l3 3v4h-7" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /><path d="M6 4h5" /></>,
  wheel: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /><path d="m5.6 5.6 4.3 4.3m4.2 4.2 4.3 4.3m0-12.8-4.3 4.3m-4.2 4.2-4.3 4.3" /></>,
  whatsapp: <><path d="M20.5 11.8a8.3 8.3 0 0 1-12.3 7.3L4 20l1-4a8.3 8.3 0 1 1 15.5-4.2Z" /><path d="M8.8 8.3c.2-.4.4-.4.6-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4 0 .5l-.5.6c-.2.2-.2.3-.1.5.6 1 1.4 1.8 2.4 2.3.2.1.4.1.5-.1l.7-.8c.2-.2.3-.2.6-.1l1.5.7c.3.1.4.3.3.6-.1.5-.3 1.2-.8 1.5-.6.4-1.3.6-2.1.4-1.2-.3-2.6-1-3.8-2.2-1.4-1.3-2.2-2.8-2.5-3.9-.3-.9 0-1.6.4-2.1l1.1-1.1Z" /></>,
} satisfies Record<IconName, ReactNode>

type IconProps = Omit<SVGProps<SVGSVGElement>, 'height' | 'name' | 'width'> & {
  name: IconName
  size?: number
}

function Icon({ name, size = 20, className = '', ...props }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {iconPaths[name] || iconPaths.info}
    </svg>
  )
}

export default Icon
