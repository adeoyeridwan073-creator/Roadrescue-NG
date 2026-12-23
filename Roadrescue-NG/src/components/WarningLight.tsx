const paths: Record<string, string> = {
  tyre: 'M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM15.5 12a3.500 3.500 0 1 1-7 0 3.500 3.500 0 0 1 7 0Z',
  battery: 'M3 8h18v11H3zM6 8V5h3v3M15 8V5h3v3M6.500 13.500h3M14.500 13.500h3M16 12v3',
  engine: 'M7 9V7h7v2h2l2 2h1v-1h2v7h-2v-1h-1l-2 3H9l-2-2H5v-3H3M3 10v7M5 14v-5h2M9 4h5M11.500 4v3',
  fuel: 'M4 21V4h9v17M3 21h11M6.500 7h4v4h-4zM13 12h2.500v5a1.700 1.700 0 0 0 3.500 0V9l-3-3',
  tow: 'M14 17V8.500h4l4 4.300V17h-1.500M14 17h-4M5 17H2v-3.500h12M8 13.500 3 5.500v3.200M3 8.700a1.300 1.300 0 1 0 1.200 1.300M17.500 9v3.500H22M9.800 17.500a2.300 2.300 0 1 1-4.600 0 2.300 2.300 0 0 1 4.600 0ZM20.300 17.500a2.300 2.300 0 1 1-4.600 0 2.300 2.300 0 0 1 4.600 0Z',
  lockout: 'M12 15.500a4.500 4.500 0 1 1-9 0 4.500 4.500 0 0 1 9 0ZM11 12.500 20 4M16 8l3 3M13.500 10.300l2 2',
  accident: 'M12 3.500 22 20.500H2zM12 10v5M12 17.200v.6',
}

/** A dashboard warning light for one service. Takes its colour from the text colour. */
function WarningLight({ id, className }: { id: string; className?: string }) {
  return (
    <svg aria-hidden className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
      <path d={paths[id]} />
    </svg>
  )
}

export default WarningLight
