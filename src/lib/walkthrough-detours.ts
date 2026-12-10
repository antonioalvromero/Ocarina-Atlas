import { expandOwnedRequirements, meetsItemRequirements } from './prerequisites'
import type { Fraction, Item } from './types'

type Detour = {
  title: string
  directions: string
  age?: 'child' | 'adult'
  requires?: string
  reward?: string
}

export const localDetours: Readonly<Record<string, readonly Detour[]>> = {
  'hyrule-castle-town': [
    {
      title: 'Stock up on bugs', age: 'child',
      directions: 'The Potion Shop sells a bug for 30 rupees after its bottle errand. Bring an empty bottle; bugs draw Gold Skulltulas out of soft soil.',
    },
    {
      title: 'Try the shooting gallery', age: 'child', requires: 'slingshot',
      directions: 'Look for the shooting gallery on the northwest side of the square. Clear all the targets to upgrade your Deku Seed Bag.',
    },
  ],
  'lost-woods': [
    {
      title: 'Upgrade your seed bag', age: 'child', requires: 'slingshot',
      directions: 'At the target-practice clearing just right of the Kokiri Forest entrance, hit the center of the hanging target three times in a row with the Slingshot.',
    },
  ],
  'sacred-forest-meadow': [
    {
      title: 'Bottle a fairy',
      directions: 'Near the stairs at the far end of the maze, turn back toward the ruins and look for the hole by the ladder. Drop in and scoop up a fairy with an empty bottle for a revive later.',
    },
  ],
  graveyard: [
    {
      title: 'Bottle a fairy',
      directions: 'Pull back the grave with flowers in front in the first row and drop into the opening. Bring an empty bottle to take a fairy with you.',
    },
    {
      title: 'Learn the Sun’s Song', age: 'child', requires: 'zeldas-lullaby', reward: 'suns-song',
      directions: 'Play Zelda’s Lullaby at the large royal tomb at the back of the graveyard. Enter and read the inscription beyond the enemies to learn a song that changes the time of day.',
    },
  ],
  'lon-lon-ranch': [
    {
      title: 'Learn Epona’s Song', age: 'child', requires: 'ocarina', reward: 'eponas-song',
      directions: 'Talk to Malon in the horse pen and show her your ocarina. Learn the song now so you can call Epona after earning her as an adult.',
    },
  ],
  'zoras-river': [
    {
      title: 'Buy a Magic Bean', age: 'child',
      directions: 'Talk to the bean seller near the river entrance. Plant beans in soft soil as a child and return as an adult to ride the grown plants.',
    },
  ],
}

type Options = {
  zone: string
  age: 'child' | 'adult' | null
  knownGear: readonly string[]
  doneIds: ReadonlySet<string>
  beanIds?: ReadonlySet<string>
  map?: { id: string; position?: Fraction | null }
}

export function getLocalDetours({ zone, age, knownGear }: Options): readonly Detour[] {
  const gear = expandOwnedRequirements(knownGear)
  return (localDetours[zone] ?? []).filter((detour) =>
    (!detour.age || !age || detour.age === age) &&
    (!detour.requires || gear.has(detour.requires)) &&
    (!detour.reward || !gear.has(detour.reward)),
  ).slice(0, 2)
}

export function getOptionalPins(items: readonly Item[], options: Options): Item[] {
  const { age, doneIds, beanIds, map } = options
  const gear = expandOwnedRequirements(options.knownGear)

  function distance(item: Item) {
    if (!item.at || !map || item.at.map !== map.id) return 2
    if (!map.position) return 0
    return Math.hypot(item.at.x - map.position.x, item.at.y - map.position.y)
  }

  return items.filter((item) =>
    item.cat !== 'container' &&
    !doneIds.has(item.id) &&
    (!age || ((item.cat !== 'bean' || age === 'child') && (!item.age || item.age === 'both' || item.age === age))) &&
    meetsItemRequirements(item, gear, { collectedBeanIds: beanIds, beanAutoSynced: !!beanIds }),
  ).sort((a, b) => distance(a) - distance(b)).slice(0, 3)
}
