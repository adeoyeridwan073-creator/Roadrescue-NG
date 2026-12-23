import { useEffect, useState } from 'react'
import { calmMotion, dialTicks } from '../lib/dial'
import type { Service } from '../types'
import WarningLight from './WarningLight'

const CENTRE = 195
const START = 150
const SWEEP = 240
const LIMIT = 50
const ticks = dialTicks(CENTRE, 170, LIMIT, START, START + SWEEP, 10, 22, 10)
const angleOf = (value: number) => START + (SWEEP * value) / LIMIT

function point(radius: number, degrees: number) {
  const angle = (degrees * Math.PI) / 180
  return `${(CENTRE + radius * Math.cos(angle)).toFixed(1)} ${(CENTRE + radius * Math.sin(angle)).toFixed(1)}`
}
const arc = (radius: number) => `M${point(radius, START)}A${radius} ${radius} 0 1 1 ${point(radius, START + SWEEP)}`

/** The price guide on a speedometer, in thousands of naira. */
function PriceGauge({ service }: { service: Service }) {
  const low = service.estimateMin / 1000
  const high = service.estimateMax / 1000
  const middle = (low + high) / 2
  const [needle, setNeedle] = useState(() => (calmMotion() ? { at: middle, ms: 0 } : { at: 0, ms: 0 }))
  const [lit, setLit] = useState(calmMotion)

  useEffect(() => {
    if (calmMotion()) return
    const sweep = window.setTimeout(() => setNeedle({ at: LIMIT, ms: 600 }), 100)
    const settle = window.setTimeout(() => {
      setNeedle({ at: middle, ms: 850 })
      setLit(true)
    }, 720)
    return () => {
      window.clearTimeout(sweep)
      window.clearTimeout(settle)
    }
  }, [middle])

  return (
    <div className="relative mx-auto w-full max-w-[390px]">
      <svg aria-label={`Price dial from 0 to 50 thousand naira. ${low} to ${high} thousand is lit.`} className="block w-full" role="img" viewBox="8 8 374 290">
        <path className="stroke-dial-rim" d={arc(178)} fill="none" strokeWidth="3" />
        <path className="stroke-action" d={arc(161)} fill="none" pathLength={LIMIT} strokeWidth="18" style={{ strokeDasharray: `0 ${low} ${lit ? high - low : 0} 100`, transition: 'stroke-dasharray .7s ease-out' }} />
        {ticks.map((tick) => (
          <path className={tick.major ? 'stroke-text-primary' : 'stroke-dial-tick'} d={`M${tick.from}L${tick.to}`} key={String(tick.from)} strokeWidth={tick.major ? 3 : 1.5} />
        ))}
        <g style={{ transformOrigin: `${CENTRE}px ${CENTRE}px`, transform: `rotate(${angleOf(needle.at)}deg)`, transition: needle.ms ? `transform ${needle.ms}ms cubic-bezier(.35,.9,.35,1)` : 'none' }}>
          <path className="fill-needle" d={`M${CENTRE + 62} ${CENTRE - 5}L${CENTRE + 162} ${CENTRE}L${CENTRE + 62} ${CENTRE + 5}z`} />
        </g>
        {[0, 10, 20, 30, 40, 50].map((value) => {
          const [x, y] = point(122, angleOf(value)).split(' ')
          return <text className="fill-text-primary stroke-background-full text-[1.25rem] font-semibold" key={value} paintOrder="stroke" strokeLinejoin="round" strokeWidth="7" textAnchor="middle" x={x} y={Number(y) + 7}>{value}</text>
        })}
      </svg>
      <WarningLight className={`absolute left-1/2 top-[64.5%] size-[22%] -translate-x-1/2 -translate-y-1/2 lamp-${service.lamp}`} id={service.id} />
    </div>
  )
}

export default PriceGauge
