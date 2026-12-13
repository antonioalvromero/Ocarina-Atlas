import { Link } from '@tanstack/react-router'
import { Moon, Sun } from 'lucide-react'
import { useMemo } from 'react'
import { findPlace, formatFloorLabel, itemsOfPlace } from '../lib/data'
import { useI18n } from '../lib/i18n'
import type { LichiiTelemetryState } from '../lib/lichii-types'
import { officialDoneSlot, spoilerFreeSlot, toggleInList, useStored, type Slot } from '../lib/storage'
import { canSyncTelemetryProgress } from '../lib/useLichiiTracker'
import { getLocalDetours, getOptionalPins, getPinTime, type ActivityTime, type DetourStatus } from '../lib/walkthrough-detours'
import { GuideRequirements, guideHash } from './WalkthroughWiki'

const EMPTY_IDS: string[] = []

function parseStringArray(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((value): value is string => typeof value === 'string') : []
}

function TimeIcon({ time }: { time?: ActivityTime }) {
  const { t } = useI18n()
  if (!time) return null
  const day = time === 'day'
  const Icon = day ? Sun : Moon
  const label = day ? t('walkthrough.dayOnly') : t('walkthrough.nightOnly')
  return (
    <span title={label} className={day ? 'ml-1.5 text-[#e8c04a]' : 'ml-1.5 text-sky-300'}>
      <Icon size={13} className="inline align-text-bottom" aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  )
}

function SideEntry({
  entry, scope, zone, open,
}: {
  entry: ReturnType<typeof getLocalDetours>[number]
  scope: Slot<string[]>
  zone: string
  open: boolean
}) {
  const { t, tWalkthrough } = useI18n()
  const formatBlocker = (blocker: string) => {
    const needs = /^Needs (\d+) Gold Skulltula Tokens$/.exec(blocker)
    if (needs) return t('walkthrough.needsTokens', { count: needs[1]! })
    const progress = /^(\d+) \/ (\d+) Gold Skulltula Tokens$/.exec(blocker)
    if (progress) return t('walkthrough.tokenProgress', { count: progress[1]!, total: progress[2]! })
    return tWalkthrough(blocker)
  }
  return (
    <details open={open || undefined}>
      <summary className="cursor-pointer text-xs font-semibold">{tWalkthrough(entry.title)}<TimeIcon time={entry.time} /></summary>
      <div className="ml-3 mt-1 space-y-2 text-xs leading-relaxed text-parchment-200">
        <p className="font-medium text-[#e8c04a]">{t('walkthrough.reward', { reward: tWalkthrough(entry.reward) })}</p>
        {entry.blockers.map((blocker) => <p key={blocker}>{formatBlocker(blocker)}</p>)}
        <GuideRequirements clauses={entry.missing} />
        <p>{tWalkthrough(entry.directions)}</p>
        <div className="flex flex-wrap gap-2">
          <Link to="/$zone" params={{ zone }} hash={guideHash(entry.id)} className="underline">{t('walkthrough.linkObjective')}</Link>
          {!entry.repeatable && (
            <button type="button" onClick={() => toggleInList(scope, entry.id)} className="underline">
              {entry.status === 'complete' ? t('walkthrough.undoCheckOff') : t('walkthrough.markCompleted')}
            </button>
          )}
        </div>
      </div>
    </details>
  )
}

export function WalkthroughDetours({
  zone, state, gear, liveHere, saveScope, entryId,
}: {
  zone: string
  state: LichiiTelemetryState
  gear: readonly string[]
  liveHere: boolean
  saveScope: string
  entryId: string | null
}) {
  const place = findPlace(zone)
  const { t, tCategory, tItemName, tWalkthrough } = useI18n()
  const done = useStored(officialDoneSlot)
  const spoilerFree = useStored(spoilerFreeSlot)
  const scope = useMemo<Slot<string[]>>(
    () => ({
      key: `walkthrough-side-done:${saveScope}`,
      empty: EMPTY_IDS,
      parse: parseStringArray,
    }),
    [saveScope],
  )
  const sideDone = useStored(scope)
  if (!place) return null

  const tracked = canSyncTelemetryProgress(state)
  const options = {
    zone,
    age: tracked ? state.age : null,
    knownGear: gear,
    doneIds: new Set([...done, ...sideDone]),
    skulltulaCount: tracked ? state.skulltulaCount : null,
    beanIds: tracked && state.authoritativeBeans ? new Set(state.collectedBeanIds) : undefined,
    map: liveHere && state.mapId ? { id: state.mapId } : undefined,
  }
  const detours = getLocalDetours(options)
  const pins = getOptionalPins(itemsOfPlace(place.id), options)
  if (!detours.length && !pins.length) return null

  const selected = detours.find((entry) => entry.id === entryId)
  const groups: { status: DetourStatus; title: string }[] = [
    { status: 'ready', title: t('walkthrough.ready') },
    { status: 'locked', title: t('walkthrough.locked') },
    { status: 'complete', title: t('walkthrough.complete') },
  ]
  return (
    <details key={entryId ?? zone} open={selected ? true : undefined} className="border-t border-ink-700 pt-2 text-sm text-parchment-200">
      <summary className="cursor-pointer text-xs font-semibold text-parchment-100">{t('walkthrough.whileHere')}</summary>
      {selected && <div className="mt-2"><SideEntry key={selected.id} entry={selected} scope={scope} zone={zone} open /></div>}
      {groups.map(({ status, title }) => {
        const side = detours.filter((entry) => entry.status === status && selected?.id !== entry.id)
        const collectible = pins.filter((entry) => entry.status === status)
        if (!side.length && !collectible.length) return null
        return (
          <details key={status} open={status === 'ready' || undefined} className="mt-2 rounded-md border border-ink-700 px-2 py-1.5">
            <summary className="cursor-pointer text-xs font-semibold">{title} ({side.length + collectible.length})</summary>
            <ul className="mt-2 space-y-2">
              {side.map((entry) => (
                <li key={entry.id}><SideEntry entry={entry} scope={scope} zone={zone} open={false} /></li>
              ))}
              {collectible.map(({ item, reward }) => {
                const isDone = done.includes(item.id)
                return (
                  <li key={item.id} className="text-xs">
                    <Link to="/$zone" params={{ zone }} search={{ pin: item.id }} className="font-semibold text-[#e8c04a] hover:underline">
                      {spoilerFree && !isDone ? tCategory(item.cat) : tItemName(item.id, item.name)}
                    </Link>
                    <TimeIcon time={getPinTime(item, options.age)} />
                    {(!spoilerFree || isDone) && <p>{tWalkthrough(reward)}</p>}
                    <p className="text-parchment-400">
                      {[
                        item.cat === 'bean' || item.age === 'child' ? t('panel.ageChild') : item.age === 'adult' ? t('panel.ageAdult') : '',
                        place.kind === 'dungeon' && item.at ? formatFloorLabel(item.at.map) : '',
                      ].filter(Boolean).join(' • ')}
                    </p>
                  </li>
                )
              })}
            </ul>
          </details>
        )
      })}
    </details>
  )
}
