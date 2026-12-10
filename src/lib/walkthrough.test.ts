import { describe, expect, it } from 'vitest'
import atlas from '../data/oot.json'
import { getLocalDetours, getOptionalPins, getPinReward, getPinTime } from './walkthrough-detours'
import { lostWoodsDirection } from './walkthrough-lost-woods'
import { emptyGuideProgress, getNextObjective, objectives, parseGuideProgress } from './walkthrough'
import type { Item } from './types'
import { guideAcquisitions, storyRewards } from './walkthrough-rewards'
import { localDetours } from './walkthrough-side-quests'

describe('story walkthrough', () => {
  it('opens at the first objective without game telemetry', () => {
    expect(getNextObjective(emptyGuideProgress)?.id).toBe('equip-link')
  })

  it('resumes in the child story using exact item milestones', () => {
    const state = {
      age: 'child' as const,
      placeSlug: 'death-mountain-trail',
      ownedRequirements: ['slingshot', 'zeldas-lullaby'],
    }
    expect(getNextObjective(emptyGuideProgress, state)?.id).toBe('saria')
    state.ownedRequirements.push('sarias-song')
    expect(getNextObjective(emptyGuideProgress, state)?.id).toBe('bracelet')
    state.ownedRequirements.push('goron-bracelet')
    expect(getNextObjective(emptyGuideProgress, state)?.id).toBe('dodongo')
    state.ownedRequirements.push('bombs')
    expect(getNextObjective(emptyGuideProgress, state)?.id).toBe('dodongo')
  })

  it('uses an authoritative boss Heart Container to advance the dungeon', () => {
    const state = {
      age: 'child' as const,
      placeSlug: 'dodongos-cavern',
      ownedRequirements: ['bombs'],
      collectedHeartContainerIds: ['dodongos-heart-01'],
    }
    expect(getNextObjective(emptyGuideProgress, { ...state, authoritativeHeartContainers: true })?.id).toBe('ruto-letter')
    expect(getNextObjective(emptyGuideProgress, { ...state, authoritativeHeartContainers: false })?.id).toBe('dodongo')
  })

  it('preserves the adult route after switching back to child Link', () => {
    const state = {
      age: 'child' as const,
      placeSlug: 'kakariko-village',
      ownedRequirements: ['hookshot', 'iron-boots'],
      authoritativeHeartContainers: true,
      collectedHeartContainerIds: ['bosque-heart-01', 'fuego-heart-01', 'agua-heart-01'],
    }
    expect(getNextObjective(emptyGuideProgress, state)?.id).toBe('lens')
  })

  it('allows an offline checkpoint and manual completion without changing telemetry', () => {
    const progress = parseGuideProgress({ resume: 'ruto-letter', done: [7, 'unknown', 'ruto-letter'] })
    expect(progress).toEqual({ resume: 'ruto-letter', done: ['ruto-letter'] })
    expect(getNextObjective(progress)?.id).toBe('jabu')
    expect(getNextObjective({ resume: 'ganon', done: ['ganon'] })).toBeUndefined()
  })

  it('references Atlas place slugs and exact boss items', () => {
    expect(new Set(objectives.map(({ id }) => id)).size).toBe(objectives.length)
    for (const step of objectives) {
      expect(atlas.places.some(({ slug }) => slug === step.destination.zone)).toBe(true)
      if (step.heart) expect(atlas.items.some(({ id, cat }) => id === step.heart && cat === 'container')).toBe(true)
    }
  })
})

describe('Lost Woods directions', () => {
  it('routes from the clearing west of the entrance toward the meadow', () => {
    expect(lostWoodsDirection({ x: .348, y: .511 }, 'meadow')).toContain('go right')
    expect(lostWoodsDirection({ x: .621, y: .463 }, 'meadow')).toContain('go up')
    expect(lostWoodsDirection({ x: .688, y: .39 }, 'meadow')).toContain('go right')
    expect(lostWoodsDirection({ x: .663, y: .13 }, 'meadow')).toContain('go left')
  })

  it('returns through the middle exit for Goron City', () => {
    expect(lostWoodsDirection({ x: .772, y: .435 }, 'goron')).toContain('go up')
    expect(lostWoodsDirection({ x: .691, y: .39 }, 'goron')).toContain('go left')
    expect(lostWoodsDirection({ x: .621, y: .37 }, 'goron')).toContain('Goron City tunnel')
  })

  it('falls back to the general hint when the position is far from the mapped route', () => {
    expect(lostWoodsDirection({ x: .96, y: .96 }, 'meadow')).toBeNull()
  })
})

const basePin: Item = {
  id: 'test-pin',
  n: 0,
  cat: 'heart',
  place: 'perdido',
  at: { map: 'principal', x: .5, y: .5 },
  name: 'Test pin',
  desc: '',
  hint: null,
  age: 'both',
  night: false,
  requires: [],
  images: [],
}

describe('optional local detours', () => {
  const options = {
    zone: 'goron-city', age: 'child' as const, knownGear: ['slingshot', 'ocarina'],
    doneIds: new Set(['done']), map: { id: 'principal', position: { x: .5, y: .5 } },
  }

  it('uses time icons only for confirmed requirements', () => {
    expect(getPinTime({ id: 'lonlon-bottle-01', night: false }, 'child')).toBe('day')
    expect(getPinTime({ id: 'night-only', night: true }, 'adult')).toBe('night')
    expect(getPinTime({ id: 'cementerio-heart-03', night: false }, 'child')).toBe('night')
    expect(getPinTime({ id: 'cementerio-heart-03', night: false }, 'adult')).toBeUndefined()
    expect(getPinTime({ id: 'anytime', night: false }, 'child')).toBeUndefined()
  })

  it('keeps the rolling Goron visible with the Bomb Bag requirement and reward', () => {
    const find = (knownGear: string[], doneIds = options.doneIds) =>
      getLocalDetours({ ...options, knownGear, doneIds }).find((entry) => entry.id === 'hot-rodder')
    expect(find([])?.status).toBe('locked')
    expect(find([])?.missing).toEqual(['bombs'])
    expect(find([])?.reward).toContain('Bomb Bag upgrade')
    expect(find(['bombs'])?.status).toBe('ready')
    expect(find(['bombs'], new Set(['hot-rodder']))?.status).toBe('complete')
    expect(guideAcquisitions.bombs).toEqual({ zone: 'dodongos-cavern', entry: 'dodongo', label: 'Bomb Bag' })
    expect(getNextObjective(emptyGuideProgress)?.id).toBe('equip-link')
  })

  it('keeps all pins while ranking the active map and identifying blockers', () => {
    const items: Item[] = [
      { ...basePin, id: 'another-floor', at: { map: '2F', x: .5, y: .5 } },
      { ...basePin, id: 'adult', age: 'adult' },
      { ...basePin, id: 'no-bugs', requires: ['bugs'] },
      { ...basePin, id: 'done' },
      { ...basePin, id: 'boss', cat: 'container' },
      { ...basePin, id: 'closest', requires: [['slingshot', 'bow']] },
      { ...basePin, id: 'night-only', cat: 'gs', night: true, at: { map: 'principal', x: .6, y: .5 } },
    ]
    const entries = getOptionalPins(items, options)
    expect(entries).toHaveLength(items.length)
    expect(entries.at(-1)?.item.id).toBe('another-floor')
    expect(entries.find(({ item }) => item.id === 'adult')?.status).toBe('locked')
    expect(entries.find(({ item }) => item.id === 'no-bugs')?.missing).toEqual(['bugs'])
    expect(entries.find(({ item }) => item.id === 'done')?.status).toBe('complete')
    expect(entries.find(({ item }) => item.id === 'closest')?.status).toBe('ready')
    expect(getPinReward({ id: 'sendero-fairy-01', cat: 'fairy' })).toContain('Magic Meter')
  })

  it('gives every story objective a reward and resolves each prerequisite link', () => {
    for (const objective of objectives) expect(Boolean(storyRewards[objective.id])).toBe(true)
    for (const target of Object.values(guideAcquisitions)) {
      const hasStory = objectives.some((step) => step.id === target.entry && step.destination.zone === target.zone)
      const hasSide = localDetours[target.zone]?.some((entry) => entry.id === target.entry)
      expect(Boolean(hasStory || hasSide)).toBe(true)
    }
  })
})
