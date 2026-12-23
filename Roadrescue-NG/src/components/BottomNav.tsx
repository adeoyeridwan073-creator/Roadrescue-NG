import { RiFileList3Line, RiHome5Line, RiUser3Line } from '@remixicon/react'

const items = [
  { id: 'home', label: 'Get help', icon: RiHome5Line },
  { id: 'history', label: 'Requests', icon: RiFileList3Line },
  { id: 'profile', label: 'My details', icon: RiUser3Line },
] as const

function BottomNav({ current, onNavigate, onSos }: {
  current: 'home' | 'history' | 'profile'
  onNavigate: (screen: 'home' | 'history' | 'profile') => void
  onSos: () => void
}) {
  return (
    <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-separator-border bg-background-primary-default pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map(({ id, label, icon: ItemIcon }) => (
        <button
          aria-current={current === id ? 'page' : undefined}
          className={`grid min-h-16 place-items-center content-center gap-1 text-[0.9375rem] font-semibold ${current === id ? 'text-text-primary underline decoration-2 underline-offset-4' : 'text-text-secondary'}`}
          key={id}
          onClick={() => onNavigate(id)}
          type="button"
        >
          <ItemIcon aria-hidden className="size-5" />
          {label}
        </button>
      ))}
      <button className="grid min-h-16 place-items-center content-center" onClick={onSos} type="button">
        <span className="grid min-h-10 min-w-14 place-items-center rounded-xl bg-emergency-red text-body-medium font-bold text-text-white">SOS</span>
      </button>
    </nav>
  )
}

export default BottomNav
