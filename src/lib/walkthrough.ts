import type { LichiiTelemetryState } from './lichii-types'
import { expandOwnedRequirements } from './prerequisites'

type Age = 'child' | 'adult'
type Destination = { zone: string; name: string }
type Objective = {
  id: string
  title: string
  destination: Destination
  age?: Age
  hint: string
  steps: readonly string[]
  gear?: string
  heart?: string
  from?: Readonly<Record<string, string>>
}

export const chapters: readonly { title: string; objectives: readonly Objective[] }[] = [
  {
    title: 'Kokiri Forest and the Deku Tree',
    objectives: [
      {
        id: 'equip-link', title: 'Open the path to the Great Deku Tree', age: 'child',
        destination: { zone: 'kokiri-forest', name: 'Kokiri Forest' },
        hint: 'Mido wants to see a sword and shield.',
        steps: [
          'Crawl through the low hole on the training ground side of the village. Follow the passage past the rolling boulder to find the Kokiri Sword.',
          'Collect 40 rupees from grass, rocks, and stepping stones. Buy a Deku Shield from the shop, equip both items, and talk to Mido.',
        ],
        gear: 'slingshot',
      },
      {
        id: 'deku-tree', title: 'Clear the Great Deku Tree', age: 'child',
        destination: { zone: 'great-deku-tree', name: 'Inside the Deku Tree' },
        hint: 'Explore the upper floors for a tool that reaches distant targets.',
        steps: [
          'Climb the trunk to find the Fairy Slingshot. Use it on the ladder and on the Skullwalltulas blocking the climb.',
          'Jump from an upper ledge to break the web stretched across the central floor. In the basement, carry fire with a Deku Stick to burn the webs.',
          'Use your shield to reflect the Deku Scrubs’ shots in the order two, three, one. In the boss room, shoot Gohma’s red eye with the slingshot and strike when she falls.',
          'Step into the blue light after the fight and receive the Kokiri’s Emerald.',
        ],
        heart: 'deku-heart-01',
      },
    ],
  },
  {
    title: 'The princess and the mountain',
    objectives: [
      {
        id: 'zelda', title: 'Meet Princess Zelda', age: 'child',
        destination: { zone: 'hyrule-castle', name: 'Hyrule Castle' },
        hint: 'Cross Hyrule Field and look for a way around the castle guards.',
        steps: [
          'Leave Kokiri Forest to receive the Fairy Ocarina, then cross the field to Castle Town during the day.',
          'Get the Weird Egg from Malon on the castle grounds. Climb the vines, slip past the guards, and use the hatched Cucco to wake Talon.',
          'Move the crates to reach the crawlspace. Sneak through the courtyard, talk to Zelda, then learn Zelda’s Lullaby from Impa on the way out.',
        ],
        gear: 'zeldas-lullaby',
      },
      {
        id: 'saria', title: 'Learn Saria’s Song', age: 'child',
        destination: { zone: 'sacred-forest-meadow', name: 'Sacred Forest Meadow' },
        hint: 'Follow the music through the Lost Woods to find Saria.',
        steps: [
          'From Kokiri Forest, enter the Lost Woods. From the Kokiri entrance, take right, left, right, left, straight, left, right. At each fork the correct tunnel carries the louder music.',
          'In the Sacred Forest Meadow, get through the hedge maze and climb the stairs to meet Saria.',
        ],
        from: {
          'kakariko-village': 'Show Zelda’s Letter to the guard at the uphill gate. Then climb to Goron City and take its Lost Woods shortcut, or enter from Kokiri Forest.',
          'death-mountain-trail': 'Go uphill past the blocked cavern to Goron City. The city has a shortcut to the Lost Woods.',
          'goron-city': 'Go to the lowest floor. Play Zelda’s Lullaby on the rug outside Darunia’s door, then use a Deku Stick lit from a torch to ignite a Bomb Flower by the blocked Lost Woods tunnel.',
          'lost-woods': 'Take the exit at the very top of the Atlas map. If you lose your place, listen at each tunnel for the music.',
          'sacred-forest-meadow': 'Go through the hedge maze, climb the stairs, and talk to Saria.',
        },
        gear: 'sarias-song',
      },
      {
        id: 'bracelet', title: 'Get Goron’s Bracelet', age: 'child',
        destination: { zone: 'goron-city', name: 'Goron City' },
        hint: 'Darunia wants to hear something from the forest.',
        steps: [
          'Find Darunia’s door on the lowest floor. If it’s closed, play Zelda’s Lullaby on the rug to open it.',
          'Stand in front of Darunia and play Saria’s Song from your song list. He gives you the strength to lift Bomb Flowers.',
        ],
        from: {
          'sacred-forest-meadow': 'Backtrack into the Lost Woods. On the Atlas map go down, right, down past the Skulltula clearing, then left at the next crossroads. Use the upward exit in the middle of the map if you opened the Goron City shortcut.',
          'lost-woods': 'Use the upward exit in the middle of the map if the Goron City shortcut is open. If it is blocked, leave via Kokiri Forest and return through Kakariko and Death Mountain Trail.',
          'death-mountain-trail': 'Go uphill to the Goron City entrance, then descend to the bottom floor.',
          'kakariko-village': 'Show Zelda’s Letter to the guard at the uphill gate, then climb Death Mountain Trail to Goron City.',
        },
        gear: 'goron-bracelet',
      },
      {
        id: 'dodongo', title: 'Clear Dodongo’s Cavern', age: 'child',
        destination: { zone: 'dodongos-cavern', name: 'Dodongo’s Cavern' },
        hint: 'Use the bracelet to clear the boulder below Goron City.',
        steps: [
          'Outside Goron City, find the Bomb Flower by the cliff. Throw it over the ledge above the sealed cave entrance, then descend the trail and enter.',
          'Use Bomb Flowers on cracked walls and ignite the line of flowers around the stone staircase. Continue upstairs to find the Bomb Bag.',
          'Drop bombs into both eyes of the giant skull from the bridge. Inside, reach King Dodongo, throw a bomb into his mouth as he inhales, and strike when he is stunned.',
          'Take the blue light out of the cavern to receive the Goron’s Ruby.',
        ],
        heart: 'dodongos-heart-01',
      },
    ],
  },
  {
    title: 'Zora’s Sapphire and the Master Sword',
    objectives: [
      {
        id: 'ruto-letter', title: 'Bring Ruto’s letter to King Zora', age: 'child',
        destination: { zone: 'zoras-domain', name: 'Zora’s Domain' },
        hint: 'The diving game unlocks a route to a bottle at Lake Hylia.',
        steps: [
          'Enter Zora’s River from Hyrule Field, bomb the rocks at the entrance, and play Zelda’s Lullaby on the mark by the waterfall.',
          'Win the Zora diving game to earn the Silver Scale. Dive through the underwater tunnel to Lake Hylia and retrieve the bottle with Ruto’s letter near the exit.',
          'Return to King Zora and show him the letter. Catch a fish in the empty bottle before going to Zora’s Fountain.',
        ],
        from: {
          'lake-hylia': 'Dive near the Zora’s Domain tunnel to recover the bottle with Ruto’s letter. Return through the tunnel and show the letter to King Zora.',
          'zoras-fountain': 'King Zora’s route is open. If you already showed him the letter, continue to Jabu-Jabu.',
        },
      },
      {
        id: 'jabu', title: 'Rescue Ruto from Jabu-Jabu', age: 'child',
        destination: { zone: 'jabu-jabus-belly', name: 'Inside Jabu-Jabu’s Belly' },
        hint: 'Bring a bottled fish to Jabu-Jabu at Zora’s Fountain.',
        steps: [
          'Release the fish in front of Jabu-Jabu. Inside, follow Ruto down the hole and carry her to cross switches and ledges.',
          'Find the Boomerang, use it to sever the hanging tentacles, then use the cleared passage to reach the room where Ruto spots the Spiritual Stone.',
          'Use the Boomerang to stun Barinade and remove its jellyfish. Strike the exposed body, then exit with Ruto to receive the Sapphire.',
        ],
        heart: 'jabu-heart-01',
      },
      {
        id: 'master-sword', title: 'Open the Door of Time', age: 'child',
        destination: { zone: 'hyrule-castle-town', name: 'Hyrule Castle Town' },
        hint: 'Return to Castle Town with all three Spiritual Stones.',
        steps: [
          'Approach the drawbridge, then dive into the moat to recover the Ocarina of Time. Zelda teaches the Song of Time.',
          'Enter the Temple of Time, play the Song of Time at the altar, and draw the Master Sword.',
        ],
      },
    ],
  },
  {
    title: 'Forest and Fire Temples',
    objectives: [
      {
        id: 'hookshot', title: 'Get the Hookshot', age: 'adult',
        destination: { zone: 'graveyard', name: 'Graveyard' },
        hint: 'Visit the graveyard behind Kakariko Village and look for Dampé’s grave.',
        steps: ['Pull back Dampé’s grave in the row near the entrance. Follow him through the timed course to earn the Hookshot. Use the Song of Time on the blue block to leave.'],
        gear: 'hookshot',
      },
      {
        id: 'forest', title: 'Clear the Forest Temple', age: 'adult',
        destination: { zone: 'forest-temple', name: 'Forest Temple' },
        hint: 'Return to the Sacred Forest Meadow with the Hookshot.',
        steps: [
          'Cross the Lost Woods as an adult. Get past the Moblins in the meadow, learn the Minuet of Forest from Sheik, and grapple onto the branch above the entrance.',
          'Find small keys in the entry and courtyard routes. Move the large blocks to reach the twisting corridors, defeat the Stalfos for the bow, and shoot the Poe paintings.',
          'Defeat the four Poes to restore the elevator. Rotate the basement walls to reach the boss. Shoot Phantom Ganon as he emerges from a painting, then reflect his magic with your sword.',
        ],
        heart: 'bosque-heart-01',
      },
      {
        id: 'fire', title: 'Clear the Fire Temple', age: 'adult',
        destination: { zone: 'fire-temple', name: 'Fire Temple' },
        hint: 'Return to Goron City as an adult and stop the small rolling Goron with a bomb.',
        steps: [
          'Talk to the rolling Goron to get the Goron Tunic. Go through Darunia’s room into the crater. Equip the tunic and grapple across the bridge gap, then follow the path to the temple.',
          'Free the imprisoned Gorons and collect their keys. Climb through the boulder maze and fire walls to reach the Megaton Hammer.',
          'Use the Hammer on rusted switches and the pillar to open the way back to the boss door. Hit Volvagia with it when the dragon surfaces, then follow up with sword strikes.',
        ],
        heart: 'fuego-heart-01',
      },
    ],
  },
  {
    title: 'Ice Cavern and Water Temple',
    objectives: [
      {
        id: 'iron-boots', title: 'Get the Iron Boots', age: 'adult',
        destination: { zone: 'ice-cavern', name: 'Ice Cavern' },
        hint: 'Cross the ice platforms in Zora’s Fountain. Bring an empty bottle.',
        steps: [
          'From Zora’s Domain, go past King Zora to the fountain. Cross the floating ice to the Ice Cavern entrance.',
          'Bottle Blue Fire to melt red ice. In the sliding block room, use the block to reach the silver rupees and open the exit.',
          'Defeat the White Wolfos to reach the Iron Boots. Learn the Serenade of Water from Sheik and take Blue Fire back for King Zora if you need the Zora Tunic.',
        ],
        gear: 'iron-boots',
      },
      {
        id: 'water', title: 'Clear the Water Temple', age: 'adult',
        destination: { zone: 'water-temple', name: 'Water Temple' },
        hint: 'Bring the Iron Boots, Hookshot, and Zora Tunic to Lake Hylia.',
        steps: [
          'Sink to the lakebed and shoot the switch above the submerged door with the Hookshot.',
          'Follow Ruto to the upper ledge and change the water level using Zelda’s Lullaby. Revisit lower doors when drained. When raising the water to the middle level, check underneath the floating platform in the central tower.',
          'Defeat Dark Link and take the Longshot. Use it to reach distant targets and retrieve the Boss Key, then follow the path from the highest water level to the boss.',
          'Pull Morpha’s core out of its tentacle with the Longshot and strike it with the sword.',
        ],
        heart: 'agua-heart-01',
      },
    ],
  },
  {
    title: 'Bottom of the Well and Shadow Temple',
    objectives: [
      {
        id: 'lens', title: 'Get the Lens of Truth', age: 'child',
        destination: { zone: 'bottom-of-the-well', name: 'Bottom of the Well' },
        hint: 'Learn the Song of Storms as an adult, then return to the windmill as a child.',
        steps: [
          'As an adult, show the windmill musician your ocarina to learn the Song of Storms. Set the Master Sword back in the Temple of Time to become a child.',
          'Play the Song of Storms for the windmill musician as a child. Climb down the drained well, follow the water channel to the Triforce mark, and play Zelda’s Lullaby.',
          'Return to the entrance area, crawl through the newly accessible passage and defeat Dead Hand. Open the chest for the Lens of Truth.',
        ],
        gear: 'lens-of-truth',
      },
      {
        id: 'dins-fire', title: 'Learn Din’s Fire',
        destination: { zone: 'death-mountain-trail', name: 'Death Mountain Trail' },
        hint: 'The Great Fairy at the summit gives you magic and the spell you’ll need for the Shadow Temple.',
        steps: [
          'Climb Death Mountain Trail to the summit and bomb the cracked wall by the owl’s perch.',
          'In the fountain, stand on the Triforce mark, play Zelda’s Lullaby, and give the Great Fairy 25 rupees for the magic meter and Din’s Fire.',
        ],
        gear: 'dins-fire',
      },
      {
        id: 'shadow', title: 'Clear the Shadow Temple', age: 'adult',
        destination: { zone: 'shadow-temple', name: 'Shadow Temple' },
        hint: 'Visit Kakariko as an adult after the Forest, Fire, and Water Temples.',
        steps: [
          'Learn the Nocturne of Shadow from Sheik and use it to reach the ledge behind the graveyard. Light the entrance torches together with Din’s Fire.',
          'Use the Lens of Truth to find real doors and platforms. Defeat Dead Hand for Hover Boots, then cross the gaps and make your way through the lower chambers.',
          'Play Zelda’s Lullaby on the ferry and jump off before it sinks. Use the Lens to see Bongo Bongo’s eye after stunning both hands with arrows.',
        ],
        heart: 'sombra-heart-01',
      },
    ],
  },
  {
    title: 'The desert and Spirit Temple',
    objectives: [
      {
        id: 'fortress', title: 'Earn the Gerudo pass', age: 'adult',
        destination: { zone: 'gerudos-fortress', name: 'Gerudo’s Fortress' },
        hint: 'Cross Gerudo Valley as an adult and rescue the four carpenters.',
        steps: [
          'Cross the broken valley bridge with the Longshot or Epona. Sneak through the fortress, talk to each imprisoned carpenter and defeat the guard to get the cell key.',
          'After the last rescue, accept the Gerudo pass and speak to the guard at the desert gate.',
        ],
        gear: 'gerudo-card',
      },
      {
        id: 'gauntlets', title: 'Find the Silver Gauntlets', age: 'child',
        destination: { zone: 'spirit-temple', name: 'Spirit Temple' },
        hint: 'Reach the Desert Colossus as an adult before returning there as a child.',
        steps: [
          'As an adult, cross the Haunted Wasteland using the flags. Use the Lens of Truth at the stone shelter to see and follow the ghost guide.',
          'Enter the Spirit Temple and come back outside to learn the Requiem of Spirit. Return to the Temple of Time to become a child, then warp back with the Requiem.',
          'Talk to Nabooru and crawl into the child route. Work through the sun switches and defeat the Iron Knuckle to reach the Silver Gauntlets chest outside.',
        ],
        gear: 'silver-gauntlets',
      },
      {
        id: 'spirit', title: 'Clear the Spirit Temple', age: 'adult',
        destination: { zone: 'spirit-temple', name: 'Spirit Temple' },
        hint: 'Return as an adult with the Silver Gauntlets to open the other route.',
        steps: [
          'Push the large block at the entrance and work through the adult rooms. Defeat the Iron Knuckle to reach the Mirror Shield.',
          'Reflect sunlight onto the sun switches. In the boss room, reflect one witch’s beam at the other. After they merge, absorb three beams of the same element in a row, then release the charge and strike.',
        ],
        heart: 'espiritu-heart-01',
      },
    ],
  },
  {
    title: 'Ganon’s Castle',
    objectives: [
      {
        id: 'light-arrows', title: 'Get the Light Arrows', age: 'adult',
        destination: { zone: 'hyrule-castle-town', name: 'Hyrule Castle Town' },
        hint: 'Return to the Temple of Time after earning the temple medallions.',
        steps: ['Meet Zelda in the Temple of Time to receive the Light Arrows, then approach Ganon’s Castle and cross the sages’ bridge.'],
      },
      {
        id: 'castle', title: 'Break the barrier and climb the tower', age: 'adult',
        destination: { zone: 'ganons-castle', name: 'Ganon’s Castle' },
        hint: 'Use the Light Arrows to dispel the energy in each trial room.',
        steps: [
          'Enter the trial doors around the barrier. Collect the Golden Gauntlets in the Shadow trial so you can lift the pillars blocking parts of the castle.',
          'Shoot each trial’s energy core with a Light Arrow. Once the barrier falls, fight your way up the tower to Ganondorf.',
        ],
      },
      {
        id: 'ganon', title: 'Defeat Ganondorf and Ganon', age: 'adult',
        destination: { zone: 'ganons-castle', name: 'Ganon’s Castle' },
        hint: 'Bring magic and arrows to the top of the tower.',
        steps: [
          'Reflect Ganondorf’s magic with your sword, shoot him with a Light Arrow when he is stunned, and follow up with sword strikes.',
          'Follow Zelda out of the collapsing tower. In the final fight, attack Ganon’s tail, recover the Master Sword when Zelda calls, then use it to land the finishing blow.',
        ],
      },
    ],
  },
]

export const objectives = chapters.flatMap((chapter) => chapter.objectives)
const objectiveIndex = new Map(objectives.map((objective, index) => [objective.id, index]))
const childMilestones = [
  ['slingshot', 'deku-tree'],
  ['zeldas-lullaby', 'saria'],
  ['sarias-song', 'bracelet'],
  ['goron-bracelet', 'dodongo'],
  ['bombs', 'dodongo'],
  ['silver-scale', 'ruto-letter'],
  ['boomerang', 'jabu'],
] as const

export type GuideProgress = { done: readonly string[]; resume: string | null }
export const emptyGuideProgress: GuideProgress = { done: [], resume: null }

export function parseGuideProgress(raw: unknown): GuideProgress {
  if (!raw || typeof raw !== 'object') return emptyGuideProgress
  const { done, resume } = raw as Partial<GuideProgress>
  return {
    done: Array.isArray(done) ? done.filter((id) => typeof id === 'string' && objectiveIndex.has(id)) : [],
    resume: typeof resume === 'string' && objectiveIndex.has(resume) ? resume : null,
  }
}

type GuideTelemetry = Pick<LichiiTelemetryState,
  'age' | 'placeSlug' | 'ownedRequirements' | 'collectedHeartContainerIds' | 'authoritativeHeartContainers'
>

export function getNextObjective(progress: GuideProgress, telemetry?: GuideTelemetry) {
  const gear = expandOwnedRequirements(telemetry?.ownedRequirements ?? [])
  const hearts = new Set(telemetry?.authoritativeHeartContainers ? telemetry.collectedHeartContainerIds : [])
  const done = new Set(progress.done)
  const inferred = new Set<string>()
  let start = progress.resume ? objectiveIndex.get(progress.resume) ?? 0 : 0
  const startAt = (id: string) => { start = Math.max(start, objectiveIndex.get(id) ?? 0) }

  if (telemetry?.age === 'adult' || gear.has('hookshot') || hearts.has('bosque-heart-01')) {
    startAt('hookshot')
  } else {
    for (const [key, id] of childMilestones) {
      if (gear.has(key)) startAt(id)
    }
    if (telemetry?.placeSlug === 'great-deku-tree') startAt('deku-tree')
    if (telemetry?.placeSlug === 'zoras-fountain' || telemetry?.placeSlug === 'jabu-jabus-belly' ||
      gear.has('boomerang')) {
      inferred.add('ruto-letter')
    }
    if (hearts.has('deku-heart-01')) startAt('zelda')
    if (hearts.has('dodongos-heart-01')) startAt('ruto-letter')
    if (hearts.has('jabu-heart-01')) startAt('master-sword')
  }

  return objectives.find((objective, index) =>
    index >= start && !done.has(objective.id) && !inferred.has(objective.id) &&
    !(objective.gear && gear.has(objective.gear)) &&
    !(objective.heart && hearts.has(objective.heart)),
  )
}
