import type { Fraction } from './types'

// Center lines of the junctions on the Atlas Lost Woods map (principal).
const junctions = [
  { x: .460, y: .564, label: 'the Kokiri Forest exit' },
  { x: .460, y: .516, label: 'the first crossroads' },
  { x: .621, y: .508, label: 'the target-practice clearing' },
  { x: .621, y: .390, label: 'the middle crossroads' },
  { x: .621, y: .324, label: 'the Goron City tunnel' },
  { x: .772, y: .390, label: 'the crossroads by the pool' },
  { x: .772, y: .255, label: 'the crossroads by the Skulltula clearing' },
  { x: .772, y: .130, label: 'the upper-right crossroads' },
  { x: .618, y: .130, label: 'the upper-left crossroads' },
  { x: .618, y: .069, label: 'the Sacred Forest Meadow exit' },
  { x: .260, y: .512, label: 'the clearing west of the Kokiri exit' },
  { x: .212, y: .877, label: 'the far end of the southwestern clearing' },
  { x: .753, y: .551, label: 'the target-practice clearing' },
  { x: .862, y: .378, label: 'the underwater passage' },
  { x: .548, y: .264, label: 'the Skulltula clearing' },
  { x: .772, y: .446, label: 'the alcove below the pool crossroads' },
  { x: .460, y: .458, label: 'the alcove above the first crossroads' },
  { x: .621, y: .577, label: 'the alcove below the target-practice crossroads' },
  { x: .558, y: .390, label: 'the alcove west of the middle crossroads' },
] as const
const edges = [
  [0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [7, 8], [8, 9],
  [1, 10], [10, 11], [2, 12], [5, 13], [6, 14],
  [5, 15], [1, 16], [2, 17], [3, 18],
] as const
type JunctionId = (typeof edges)[number][number]
const aspect = .8269

function distanceSquared(a: Fraction, b: Fraction) {
  return ((a.x - b.x) * aspect) ** 2 + (a.y - b.y) ** 2
}

function project(point: Fraction, a: Fraction, b: Fraction) {
  const dx = (b.x - a.x) * aspect
  const dy = b.y - a.y
  const fraction = Math.max(0, Math.min(1,
    (((point.x - a.x) * aspect) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy),
  ))
  return { x: a.x + fraction * (b.x - a.x), y: a.y + fraction * (b.y - a.y) }
}

function pathsTo(destination: JunctionId) {
  const next = new Map<JunctionId, JunctionId>([[destination, destination]])
  const queue: JunctionId[] = [destination]
  for (const node of queue) {
    for (const [a, b] of edges) {
      const neighbor = a === node ? b : b === node ? a : undefined
      if (neighbor === undefined || next.has(neighbor)) continue
      next.set(neighbor, node)
      queue.push(neighbor)
    }
  }
  return next
}

const meadowPaths = pathsTo(9)
const goronPaths = pathsTo(4)

export type LostWoodsDirectionParts =
  | { kind: 'continue'; junction: string }
  | { kind: 'go'; direction: 'up' | 'down' | 'left' | 'right'; junction: string }

export function lostWoodsDirectionParts(point: Fraction, target: 'meadow' | 'goron'): LostWoodsDirectionParts | null {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return null
  const paths = target === 'meadow' ? meadowPaths : goronPaths
  let closestDistance = .083 ** 2
  let next: JunctionId | undefined
  for (const [a, b] of edges) {
    const nearest = project(point, junctions[a], junctions[b])
    const distance = distanceSquared(point, nearest)
    if (distance >= closestDistance) continue
    closestDistance = distance
    next = paths.get(a) === b ? b : a
  }
  if (next === undefined) return null
  const following = paths.get(next)
  if (following !== undefined && distanceSquared(point, junctions[next]) < .016 ** 2) next = following
  const junction = junctions[next]
  const dx = (junction.x - point.x) * aspect
  const dy = junction.y - point.y
  if (Math.abs(dx) < .012 && Math.abs(dy) < .012) return { kind: 'continue', junction: junction.label }
  const direction = Math.abs(dx) >= Math.abs(dy)
    ? (dx > 0 ? 'right' : 'left')
    : (dy > 0 ? 'down' : 'up')
  return { kind: 'go', direction, junction: junction.label }
}

export function lostWoodsDirection(point: Fraction, target: 'meadow' | 'goron'): string | null {
  const parts = lostWoodsDirectionParts(point, target)
  if (!parts) return null
  return parts.kind === 'continue'
    ? `Continue through ${parts.junction}.`
    : `On the map, go ${parts.direction} toward ${parts.junction}.`
}
