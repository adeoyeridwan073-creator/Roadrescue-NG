export function calmMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Tick marks around a circle, as [x1, y1, x2, y2, isMajor]. Angles in degrees, 0 = 3 o'clock. */
export function dialTicks(centre: number, radius: number, count: number, from: number, to: number, majorEvery: number, majorLength: number, minorLength: number) {
  return Array.from({ length: count + 1 }, (_, index) => {
    const angle = ((from + ((to - from) * index) / count) * Math.PI) / 180
    const major = index % majorEvery === 0
    const inner = radius - (major ? majorLength : minorLength)
    const point = (distance: number) => [centre + distance * Math.cos(angle), centre + distance * Math.sin(angle)].map((value) => Number(value.toFixed(1)))
    return { from: point(radius), to: point(inner), major }
  })
}
