import { Link, useLocation } from '@tanstack/react-router'
import { Users } from 'lucide-react'
import { useState } from 'react'
import { findPlace, itemsOfPlace } from '../lib/data'
import { useI18n } from '../lib/i18n'
import { useStored, write, type Slot } from '../lib/storage'
import type { Projection } from './MapViewport'

type Location = {
  zone: string
  where: string
  age?: 'child' | 'adult'
  pin?: string
  guide?: string
}
type Person = { id: string; name: string; locations: readonly Location[] }

const people: readonly Person[] = [
  { id: 'hot-rodder', name: 'Rolling Goron (Hot Rodder)', locations: [
    { zone: 'goron-city', age: 'child', where: 'Moves around the middle-floor loop. The sign in the covered passage marks the challenge spot.', guide: 'hot-rodder' },
  ] },
  { id: 'rolling-child', name: 'Small rolling Goron', locations: [
    { zone: 'goron-city', age: 'adult', where: 'Rolls around the city until you stop him and talk to him.', guide: 'goron-tunic' },
  ] },
  { id: 'darunia', name: 'Darunia', locations: [
    { zone: 'goron-city', age: 'child', where: 'Behind the royal door on the lowest floor.', guide: 'bracelet' },
    { zone: 'fire-temple', age: 'adult', where: 'Appears inside the entrance on your first visit to the Fire Temple.', guide: 'fire' },
  ] },
  { id: 'medigoron', name: 'Medigoron', locations: [
    { zone: 'goron-city', age: 'adult', where: 'His shop is behind the blocked passage.', guide: 'giant-knife' },
  ] },
  { id: 'biggoron', name: 'Biggoron', locations: [
    { zone: 'death-mountain-trail', age: 'adult', where: 'On the summit during the adult trading quest.' },
  ] },
  { id: 'saria', name: 'Saria', locations: [
    { zone: 'kokiri-forest', age: 'child', where: 'In the village at the beginning of the story.' },
    { zone: 'sacred-forest-meadow', age: 'child', where: 'Up the stairs beyond the maze when she teaches her song.', guide: 'saria' },
  ] },
  { id: 'skull-kid', name: 'Skull Kid', locations: [
    { zone: 'lost-woods', age: 'child', where: 'On a tall stump one turn left from the Kokiri entrance.', pin: 'perdido-heart-01' },
  ] },
  { id: 'zelda', name: 'Princess Zelda', locations: [
    { zone: 'hyrule-castle', age: 'child', where: 'In the castle courtyard on your first visit.', guide: 'zelda' },
    { zone: 'hyrule-castle-town', age: 'adult', where: 'In the Temple of Time once you have the temple medallions.', guide: 'light-arrows' },
  ] },
  { id: 'impa', name: 'Impa', locations: [
    { zone: 'hyrule-castle', age: 'child', where: 'Meets you as you leave Zelda’s courtyard.', guide: 'zelda' },
  ] },
  { id: 'mido', name: 'Mido', locations: [
    { zone: 'kokiri-forest', age: 'child', where: 'Guards the trail to the Great Deku Tree early in the story.', guide: 'equip-link' },
    { zone: 'lost-woods', age: 'adult', where: 'Blocks the path toward the Sacred Forest Meadow before you play Saria’s Song.', guide: 'forest' },
  ] },
  { id: 'malon', name: 'Malon', locations: [
    { zone: 'hyrule-castle', age: 'child', where: 'Near the castle path when you need the Weird Egg.', guide: 'zelda' },
    { zone: 'lon-lon-ranch', age: 'child', where: 'In the horse pen after Talon goes home.', guide: 'epona-song' },
    { zone: 'lon-lon-ranch', age: 'adult', where: 'At the ranch, where Ingo is in charge until you win Epona.' },
  ] },
  { id: 'talon', name: 'Talon', locations: [
    { zone: 'hyrule-castle', age: 'child', where: 'Asleep by the crates near the castle entrance until you wake him.', guide: 'zelda' },
    { zone: 'lon-lon-ranch', age: 'child', where: 'Runs the Super Cucco game after returning to the ranch.', pin: 'lonlon-bottle-01' },
    { zone: 'kakariko-village', age: 'adult', where: 'Sleeps in a village house during the adult trading quest.', guide: 'biggoron-trade' },
  ] },
  { id: 'ingo', name: 'Ingo', locations: [
    { zone: 'lon-lon-ranch', age: 'adult', where: 'By the horse pen before you win Epona.', guide: 'epona-races' },
  ] },
  { id: 'cucco-lady', name: 'Cucco Lady (Anju)', locations: [
    { zone: 'kakariko-village', age: 'child', where: 'By the Cucco pen. Return her scattered Cuccos here.', pin: 'kakariko-bottle-01' },
    { zone: 'kakariko-village', age: 'adult', where: 'Speak to her to begin the adult trading chain.', guide: 'biggoron-trade' },
  ] },
  { id: 'dampe', name: 'Dampé', locations: [
    { zone: 'graveyard', age: 'child', where: 'Patrols the graves during his nighttime tour. The pin marks the tour area.', pin: 'cementerio-heart-01' },
    { zone: 'graveyard', age: 'adult', where: 'His ghost races you beneath his grave.', pin: 'cementerio-heart-02' },
  ] },
  { id: 'potion-keeper', name: 'Potion shopkeeper', locations: [
    { zone: 'hyrule-castle-town', age: 'child', where: 'Inside the shop on the east side of the square.', pin: 'ciudadela-bottle-02' },
  ] },
  { id: 'poe-collector', name: 'Poe Collector', locations: [
    { zone: 'hyrule-castle-town', age: 'adult', where: 'Inside the guardhouse near the entrance.', pin: 'ciudadela-bottle-01' },
  ] },
  { id: 'king-zora', name: 'King Zora', locations: [
    { zone: 'zoras-domain', age: 'child', where: 'On the throne above the waterfall. Show him Ruto’s letter.', guide: 'diving-game' },
    { zone: 'zoras-domain', age: 'adult', where: 'At the throne, trapped in red ice until you thaw him.', guide: 'zora-tunic' },
  ] },
  { id: 'ruto', name: 'Princess Ruto', locations: [
    { zone: 'jabu-jabus-belly', age: 'child', where: 'Inside Jabu-Jabu on the rescue quest.', guide: 'jabu' },
    { zone: 'water-temple', age: 'adult', where: 'Near the bottom of the main room on your first visit.', guide: 'water' },
  ] },
  { id: 'bean-seller', name: 'Magic Bean Seller', locations: [
    { zone: 'zoras-river', age: 'child', where: 'Near the river entrance after the first rocks.', guide: 'bean-seller' },
  ] },
  { id: 'bonooru', name: 'Bonooru the scarecrow', locations: [
    { zone: 'lake-hylia', where: 'Along the lakeshore. Teach him a song as a child and replay it as an adult.', guide: 'scarecrow-song' },
  ] },
]

const peopleSlot: Slot<boolean> = { key: 'atlas-people-visible', empty: false, parse: (value) => value === true }

export function PeopleControl({ zone }: { zone?: string }) {
  const { t, tPlace } = useI18n()
  const shown = useStored(peopleSlot)
  const hash = useLocation({ select: (location) => location.hash })
  const linkedPerson = /^#?person-([a-z0-9-]+)$/.exec(hash)?.[1]
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()
  const results = people.filter((person) => term ? person.name.toLowerCase().includes(term) :
    linkedPerson ? person.id === linkedPerson : !zone || person.locations.some((point) => point.zone === zone),
  )
  return (
    <div data-pin className={`pointer-events-auto text-xs text-parchment-50 ${shown ? 'w-64 rounded-lg border border-ink-600/80 bg-ink-950/90 p-2.5 shadow-lg' : ''}`}>
      <button
        type="button"
        role="switch"
        aria-checked={shown}
        aria-expanded={shown}
        onClick={() => write(peopleSlot, !shown)}
        className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-[#e8c04a] ${
          shown
            ? 'border-moss/60 bg-moss/15 text-parchment-50'
            : 'border-ink-600 bg-ink-800/85 text-parchment-200 hover:border-[#e8c04a]/60 hover:text-parchment-50'
        }`}
      >
        <Users size={13} className={shown ? 'text-moss' : 'text-[#e8c04a]'} aria-hidden />
        <span>{t('walkthrough.people')}</span>
        <span className={`relative h-4 w-7 rounded-full transition-colors ${shown ? 'bg-moss' : 'bg-ink-600'}`}>
          <span className={`absolute top-0.5 left-0.5 size-3 rounded-full bg-parchment-50 transition-transform ${shown ? 'translate-x-3' : ''}`} />
        </span>
      </button>
      {shown && (
        <>
          <label className="mt-2.5 block text-parchment-300">
            {t('walkthrough.searchPeople')}
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 w-full rounded border border-ink-600 bg-ink-900 px-2 py-1 text-parchment-50 focus:border-[#e8c04a] focus:outline-none" />
          </label>
          <ul className="mt-2 max-h-52 space-y-2 overflow-y-auto pr-1 [color-scheme:dark]">
            {results.map((person) => (
              <li key={person.id}>
                <details open={linkedPerson === person.id || undefined}>
                  <summary className="cursor-pointer font-medium">{person.name}</summary>
                  <ul className="mt-1 space-y-1.5 pl-2 text-parchment-200">
                    {person.locations.map((point) => {
                      const place = findPlace(point.zone)
                      const placeLabel = place ? tPlace(place.id, place.name) : point.zone
                      return (
                        <li key={point.zone + (point.age ?? "")}>
                          <Link to="/$zone" params={{ zone: point.zone }} search={point.pin ? { pin: point.pin } : {}} hash={point.guide ? `guide-${point.guide}` : `person-${person.id}`} className="text-[#e8c04a] underline">
                            {placeLabel}
                          </Link>
                          {point.age && ` (${point.age === 'child' ? t('panel.ageChild') : t('panel.ageAdult')})`}
                          <p>{point.where}</p>
                        </li>
                      )
                    })}
                  </ul>
                </details>
              </li>
            ))}
            {!results.length && <li>{t('walkthrough.noPeople')}</li>}
          </ul>
        </>
      )}
    </div>
  )
}

export function PeopleMarkers({
  zone, mapId, age, projection,
}: {
  zone: string
  mapId: string
  age: 'adult' | 'child' | null
  projection: Projection
}) {
  const shown = useStored(peopleSlot)
  const place = findPlace(zone)
  if (!shown || !place) return null
  const pins = itemsOfPlace(place.id)
  return people.flatMap((person) => person.locations.flatMap((point) => {
    if (point.zone !== zone || (age && point.age && point.age !== age)) return []
    const at = pins.find((pin) => pin.id === point.pin)?.at
    if (!at || at.map !== mapId) return []
    const { x, y } = projection.project(at)
    return [
      <Link key={`${person.id}:${point.age ?? 'all'}`} to="/$zone" params={{ zone }} search={{ pin: point.pin }} hash={`person-${person.id}`} data-pin
        style={{ left: x, top: y - 29 }}
        className="pointer-events-auto absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded border border-ink-600 bg-ink-950/95 px-1.5 py-1 text-xs text-parchment-50">
        <Users size={12} className="mr-1 inline text-[#e8c04a]" aria-hidden />{person.name}
      </Link>,
    ]
  }))
}
