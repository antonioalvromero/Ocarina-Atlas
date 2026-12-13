import { Link, useLocation } from '@tanstack/react-router'
import { Compass } from 'lucide-react'
import { findPlace } from '../lib/data'
import { useI18n } from '../lib/i18n'
import type { ItemRequirement } from '../lib/types'
import { objectives } from '../lib/walkthrough'
import { guideAcquisitions, storyRewards } from '../lib/walkthrough-rewards'
import { localDetours } from '../lib/walkthrough-side-quests'

export const guideHash = (id: string) => `guide-${id}`

export function useGuideEntryId() {
  const hash = useLocation({ select: (location) => location.hash })
  const match = /^#?guide-([a-z0-9-]+)$/.exec(hash)
  const id = match?.[1]
  if (!id) return null
  if (objectives.some((objective) => objective.id === id)) return id
  return Object.values(localDetours).some((entries) => entries.some((entry) => entry.id === id)) ? id : null
}

export function GuideRequirements({ clauses }: { clauses: readonly ItemRequirement[] }) {
  const { t, tRequirement, tWalkthrough } = useI18n()
  if (!clauses.length) return null
  return (
    <ul aria-label={t('walkthrough.requirements')} className="space-y-1 text-xs text-parchment-200">
      {clauses.map((clause) => {
        const keys = typeof clause === 'string' ? [clause] : clause
        return (
          <li key={keys.join('/')}>
            {t('walkthrough.required')}{' '}
            {keys.map((key, index) => {
              const target = guideAcquisitions[key]
              const name = target?.label ? tWalkthrough(target.label) : tRequirement(key)
              return (
                <span key={key}>
                  {index > 0 && ` ${t('walkthrough.or')} `}
                  {target ? (
                    <Link to="/$zone" params={{ zone: target.zone }} hash={guideHash(target.entry)} className="font-semibold text-[#e8c04a] underline">
                      {name}
                    </Link>
                  ) : name}
                </span>
              )
            })}
          </li>
        )
      })}
    </ul>
  )
}

export function GuideArticle({ id }: { id: string }) {
  const { t, tPlace, tWalkthrough } = useI18n()
  const story = objectives.find((objective) => objective.id === id)
  if (!story) return null
  const dest = findPlace(story.destination.zone)
  const destName = dest ? tPlace(dest.id, dest.name) : story.destination.name
  return (
    <article aria-label={t('walkthrough.entryAria')} className="space-y-2 rounded border border-ink-600 bg-ink-900 p-3 text-parchment-200">
      <h2 className="font-serif text-lg text-parchment-50">{tWalkthrough(story.title)}</h2>
      {storyRewards[story.id] && (
        <p className="text-xs">{t('walkthrough.reward', { reward: tWalkthrough(storyRewards[story.id]!) })}</p>
      )}
      <ol className="list-decimal space-y-1.5 pl-4 text-sm">
        {story.steps.map((step) => <li key={step}>{tWalkthrough(step)}</li>)}
      </ol>
      {story.id === 'dodongo' && <GuideRequirements clauses={['goron-bracelet']} />}
      <Link to="/$zone" params={{ zone: story.destination.zone }} hash={guideHash(story.id)} className="text-xs text-[#e8c04a] underline">
        {t('walkthrough.mapLink', { place: destName })}
      </Link>
    </article>
  )
}

// These links locate an objective by region until a precise point has been mapped.
export function MapGuideIndex({ zone }: { zone: string }) {
  const { t, tWalkthrough } = useI18n()
  const story = objectives.filter((objective) => objective.destination.zone === zone)
  const side = localDetours[zone] ?? []
  if (!story.length && !side.length) return null
  return (
    <details data-pin className="pointer-events-auto max-w-56 rounded-md border border-ink-600 bg-ink-950/95 p-2 text-xs text-parchment-50">
      <summary className="cursor-pointer"><Compass size={13} className="mr-1 inline text-[#e8c04a]" aria-hidden />{t('walkthrough.guideObjectives')}</summary>
      <ul className="mt-2 max-h-56 space-y-1.5 overflow-y-auto [color-scheme:dark]">
        {[...story, ...side].map((entry) => (
          <li key={entry.id}>
            <Link to="/$zone" params={{ zone }} hash={guideHash(entry.id)} className="block rounded px-1 py-0.5 hover:bg-ink-800">
              {tWalkthrough(entry.title)}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  )
}
