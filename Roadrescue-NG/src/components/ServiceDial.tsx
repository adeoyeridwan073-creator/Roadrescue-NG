import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { cx } from '@/utils/cx'
import { calmMotion, dialTicks } from '../lib/dial'
import type { Service } from '../types'
import WarningLight from './WarningLight'

const ticks = dialTicks(191, 180, 70, -90, 270, 10, 13, 6)
const thousands = (amount: number) => `₦${amount / 1000}k`

// The start-up spin plays once per visit, not every time someone comes back to the dial.
let hasStarted = false

/** Turn the dial, or tap a light, to pick a problem. The light at the top is the one chosen. */
function ServiceDial({ services, selected, onSelect }: {
  services: Service[]
  selected: Service
  onSelect: (service: Service) => void
}) {
  const step = 360 / services.length
  const [angle, setAngle] = useState(() => -services.indexOf(selected) * step)
  const [duration, setDuration] = useState(0)
  const [allLit, setAllLit] = useState(false)
  const drag = useRef<{ box: DOMRect; last: number; travelled: number } | null>(null)
  const turned = useRef(false)

  const chosenAt = (value: number) => {
    const index = Math.round(-value / step) % services.length
    return (index + services.length) % services.length
  }
  const chosen = chosenAt(angle)

  useEffect(() => {
    if (hasStarted || calmMotion()) return
    const spin = window.setTimeout(() => {
      hasStarted = true
      setAllLit(true)
      setDuration(1500)
      setAngle((current) => current - 360)
    }, 250)
    const settle = window.setTimeout(() => setAllLit(false), 1500)
    return () => {
      window.clearTimeout(spin)
      window.clearTimeout(settle)
    }
  }, [])

  function pointerAngle(event: PointerEvent, box: DOMRect) {
    return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI
  }

  function turnTo(index: number) {
    let distance = index - chosen
    if (distance > services.length / 2) distance -= services.length
    if (distance < -services.length / 2) distance += services.length
    setDuration(550)
    setAngle((Math.round(angle / step) - distance) * step)
    onSelect(services[index] ?? selected)
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    drag.current = { box, last: pointerAngle(event, box), travelled: 0 }
    turned.current = false
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current
    if (!current) return
    const now = pointerAngle(event, current.box)
    let change = now - current.last
    if (change > 180) change -= 360
    if (change < -180) change += 360
    current.last = now
    current.travelled += Math.abs(change)
    if (current.travelled > 4 && !turned.current) {
      turned.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (!turned.current) return
    setDuration(0)
    setAngle((value) => value + change)
  }

  function endDrag() {
    if (!drag.current) return
    drag.current = null
    if (!turned.current) return
    const settled = Math.round(angle / step) * step
    setDuration(300)
    setAngle(settled)
    onSelect(services[chosenAt(settled)] ?? selected)
  }

  const transition = duration ? `transform ${duration}ms cubic-bezier(.3,.9,.3,1)` : 'none'
  const service = services[chosen] ?? selected

  return (
    <div
      aria-label="What is wrong with the car?"
      className="service-dial"
      onPointerCancel={endDrag}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      role="group"
    >
      <div className="absolute inset-0" style={{ transform: `rotate(${angle}deg)`, transition }}>
        <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 382 382">
          <circle className="fill-dial-face stroke-dial-rim" cx="191" cy="191" r="187" strokeWidth="4" />
          {ticks.slice(1).map((tick) => (
            <path className={tick.major ? 'stroke-text-primary' : 'stroke-dial-tick'} d={`M${tick.from}L${tick.to}`} key={String(tick.from)} strokeWidth={tick.major ? 3 : 1.5} />
          ))}
        </svg>
        {services.map((item, index) => {
          const on = index === chosen
          const place = index * step
          return (
            <button
              aria-pressed={on}
              className="dial-light"
              key={item.id}
              onClick={(event) => {
                // The click that ends a drag is not a choice. Keyboard clicks have detail 0.
                if (event.detail === 0 || !turned.current) turnTo(index)
              }}
              style={{ transform: `rotate(${place}deg) translateY(-32.7cqw) rotate(${-place - angle}deg)`, transition }}
              type="button"
            >
              <span className={cx('dial-light-icon', on || allLit ? `lamp-${item.lamp}` : 'text-text-tertiary', on && 'scale-118')}><WarningLight className="size-full" id={item.id} /></span>
              <span className={on || allLit ? 'text-text-primary' : 'text-text-secondary'}>{item.short}</span>
            </button>
          )
        })}
      </div>
      <svg aria-hidden className="absolute left-1/2 top-[-1.8cqw] w-[9cqw] -translate-x-1/2" viewBox="0 0 34 26">
        <path className="fill-action stroke-background-full" d="M2 2h30L17 24z" strokeLinejoin="round" strokeWidth="3" />
      </svg>
      <div aria-live="polite" className="dial-hub">
        <WarningLight className={cx('size-[12.5cqw]', `lamp-${service.lamp}`)} id={service.id} />
        <strong className="text-[7cqw] font-bold leading-[1.05]">{service.short}</strong>
        <span className="whitespace-nowrap text-[4.7cqw] font-semibold leading-none text-text-secondary">{thousands(service.estimateMin)} to {thousands(service.estimateMax)}</span>
      </div>
    </div>
  )
}

export default ServiceDial
