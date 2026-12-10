import { expandOwnedRequirements, isRequirementClauseMet } from './prerequisites'
import type { Fraction, Item, ItemRequirement } from './types'
import { localDetours } from './walkthrough-side-quests'

type Options = {
  zone: string
  age: 'child' | 'adult' | null
  knownGear: readonly string[]
  doneIds: ReadonlySet<string>
  beanIds?: ReadonlySet<string>
  skulltulaCount?: number | null
  map?: { id: string; position?: Fraction | null }
}

export type DetourStatus = 'ready' | 'locked' | 'complete'
export type ActivityTime = 'day' | 'night'

export function getPinTime(item: Pick<Item, 'id' | 'night'>, age: Options['age']): ActivityTime | undefined {
  if (item.night || (item.id === 'cementerio-heart-03' && age === 'child')) return 'night'
  if (item.id === 'lonlon-bottle-01' || item.id === 'fortaleza-heart-01') return 'day'
  return undefined
}

function status(complete: boolean, blocked: boolean): DetourStatus {
  if (complete) return 'complete'
  return blocked ? 'locked' : 'ready'
}

function ageBlocker(required: string | null | undefined, current: Options['age']) {
  if (required === 'child' && current === 'adult') return ['Return as Child Link']
  if (required === 'adult' && current === 'child') return ['Return as Adult Link']
  return []
}

export function getLocalDetours(options: Options) {
  const gear = expandOwnedRequirements(options.knownGear)
  return (localDetours[options.zone] ?? []).map((detour) => {
    const missing = (detour.requires ?? []).filter((key) => !gear.has(key))
    const blockers = ageBlocker(detour.age, options.age)
    const count = options.skulltulaCount
    if (detour.tokens && (count == null || count < detour.tokens)) {
      blockers.push(count == null ? `Needs ${detour.tokens} Gold Skulltula Tokens` : `${count} / ${detour.tokens} Gold Skulltula Tokens`)
    }
    const complete = options.doneIds.has(detour.id) || (!!detour.ownedReward && gear.has(detour.ownedReward))
    return { ...detour, missing, blockers, status: status(complete, !!(blockers.length || missing.length)) }
  })
}

export function getOptionalPins(items: readonly Item[], options: Options) {
  const { age, doneIds, beanIds, map } = options
  const gear = expandOwnedRequirements(options.knownGear)

  function distance(item: Item) {
    if (!item.at || !map || item.at.map !== map.id) return 2
    if (!map.position) return 0
    return Math.hypot(item.at.x - map.position.x, item.at.y - map.position.y)
  }

  return [...items].sort((a, b) => distance(a) - distance(b)).map((item) => {
    const blockers = ageBlocker(item.cat === 'bean' ? 'child' : item.age, age)
    const missing: ItemRequirement[] = item.requires.filter((clause) =>
      !isRequirementClauseMet(clause, gear, { item, collectedBeanIds: beanIds, beanAutoSynced: !!beanIds }),
    )
    const complete = doneIds.has(item.id) || (item.cat === 'bean' && (beanIds?.has(item.id) ?? false))
    return { item, blockers, missing, status: status(complete, !!(blockers.length || missing.length)), reward: getPinReward(item) }
  })
}

const specialRewards: Readonly<Record<string, string>> = {
  'castillo-fairy-01': 'Spin Attack upgrade',
  'sendero-fairy-01': "Magic Meter and Din's Fire",
  'crater-fairy-01': 'Double Magic Meter',
  'fuente-fairy-01': "Farore's Wind",
  'coloso-fairy-01': "Nayru's Love",
  'castillo-fairy-02': 'Double Defense',
  'lonlon-bottle-01': 'Bottle of Lon Lon Milk',
  'lago-bottle-01': "Bottle with Ruto's Letter",
  'ciudadela-bottle-02': 'Bottle and Red Potion',
  'llanura-thought-04': 'Password for the nearby Business Scrub Heart Piece',
}

const categoryRewards: Readonly<Record<string, string>> = {
  gs: 'Gold Skulltula Token',
  heart: 'Piece of Heart',
  container: 'Heart Container (+1 maximum heart)',
  bean: 'A plant platform you can ride as Adult Link',
  fairy: 'Great Fairy upgrade',
  bottle: 'Empty Bottle',
  thought: 'Fairy Thought entry',
}

export function getPinReward(item: Pick<Item, 'id' | 'cat'>): string {
  return specialRewards[item.id] ?? categoryRewards[item.cat] ?? 'Atlas collectible'
}
