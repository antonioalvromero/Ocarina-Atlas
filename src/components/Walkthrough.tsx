import { Link } from '@tanstack/react-router'
import { Compass } from 'lucide-react'
import { findPlace } from '../lib/data'
import { useI18n } from '../lib/i18n'
import type { LichiiTelemetryState } from '../lib/lichii-types'
import {
  canSyncTelemetryProgress,
  isLiveMemoryState,
  useLichiiPosition,
} from '../lib/useLichiiTracker'
import { ownedPrereqsSlot, read, useStored, write, type Slot } from '../lib/storage'
import {
  chapters, emptyGuideProgress, getNextObjective, objectives, parseGuideProgress, type GuideProgress,
} from '../lib/walkthrough'
import { storyRewards } from '../lib/walkthrough-rewards'
import { WalkthroughDetours } from './WalkthroughDetours'
import { GuideArticle, useGuideEntryId } from './WalkthroughWiki'
import { lostWoodsDirection } from '../lib/walkthrough-lost-woods'

export const enabledSlot: Slot<boolean> = {
  key: 'walkthrough-enabled',
  empty: false,
  parse: (raw) => raw === true,
}

const controlClass = 'inline-flex items-center gap-1.5 rounded-md border border-ink-600 px-2 py-1 text-xs text-parchment-50 hover:border-parchment-400 hover:bg-ink-700 focus-visible:outline focus-visible:outline-[#e8c04a]'

export function Walkthrough({ state, viewedZone }: { state: LichiiTelemetryState; viewedZone?: string }) {
  const savedEnabled = useStored(enabledSlot)
  const entryId = useGuideEntryId()
  const enabled = savedEnabled || !!entryId
  return (
    <section className="pointer-events-auto mt-3 w-full max-w-[24rem]" aria-label="Walkthrough">
      <button
        type="button"
        aria-expanded={enabled}
        className={controlClass}
        onClick={() => write(enabledSlot, !savedEnabled)}
      >
        <Compass size={15} aria-hidden className="text-[#e8c04a]" />
        Walkthrough
      </button>
      {entryId && (viewedZone ? (
        <Link to="/$zone" params={{ zone: viewedZone }} hash="" className="ml-2 text-xs text-parchment-300 underline">Close entry</Link>
      ) : (
        <Link to="/" hash="" className="ml-2 text-xs text-parchment-300 underline">Close entry</Link>
      ))}
      {enabled && <Guide state={state} viewedZone={viewedZone} entryId={entryId} />}
    </section>
  )
}

function Guide({ state, viewedZone, entryId }: { state: LichiiTelemetryState; viewedZone?: string; entryId: string | null }) {
  const tracked = canSyncTelemetryProgress(state)
  const live = isLiveMemoryState(state)
  const { tPlace } = useI18n()
  const saveScope = state.activeSaveSlot
    ? encodeURIComponent(`${state.activeSaveDir ?? ''}/${state.activeSaveSlot}`)
    : 'manual'
  const progressSlot: Slot<GuideProgress> = {
    key: `walkthrough-progress:${saveScope}`,
    empty: emptyGuideProgress,
    parse: parseGuideProgress,
  }
  const progress = useStored(progressSlot)
  const manualGear = useStored(ownedPrereqsSlot)
  const gear = tracked && state.ownedRequirements ? state.ownedRequirements : manualGear
  const currentZone = live ? state.placeSlug : null
  const next = getNextObjective(progress, {
    age: tracked ? state.age : null,
    placeSlug: currentZone,
    ownedRequirements: gear,
    authoritativeHeartContainers: tracked && state.authoritativeHeartContainers,
    collectedHeartContainerIds: state.collectedHeartContainerIds,
  })
  const area = viewedZone ?? currentZone ?? undefined
  const localDirection = currentZone ? next?.from?.[currentZone] : undefined
  const destination = next ? findPlace(next.destination.zone) : undefined
  const destinationName = destination ? tPlace(destination.id, destination.name) : next?.destination.name
  const previous = next ? objectives[objectives.indexOf(next) - 1] : undefined
  const claimingReward = previous?.heart && currentZone === previous.destination.zone &&
    live && state.authoritativeHeartContainers && state.collectedHeartContainerIds?.includes(previous.heart)
  const lastManualDone = progress.done.at(-1)
  const chapter = chapters.find((group) => next && group.objectives.includes(next))
  const lostWoodsTarget = next?.id === 'saria' ? 'meadow' : next?.id === 'bracelet' ? 'goron' : null

  return (
    <div className="mt-2 space-y-3 rounded-md border border-ink-600 bg-ink-950/85 p-3 text-left">
      {entryId && <GuideArticle id={entryId} />}
      <div aria-live="polite">
        <p className="text-xs font-semibold text-[#e8c04a]">Main story</p>
        {next ? (
          <>
            <h2 className="mt-0.5 font-serif text-lg leading-tight text-parchment-50">{next.title}</h2>
            <p className="mt-1 text-xs text-parchment-400">
              {chapter?.title}{next.age && (next.age === 'child' ? ' · Child' : ' · Adult')}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-parchment-200">{localDirection ?? next.hint}</p>
            <p className="mt-1 text-xs font-medium text-[#e8c04a]">Reward: {storyRewards[next.id]}</p>
            {claimingReward && (
              <p className="mt-1 text-xs text-parchment-400">If you just beat the boss, use the blue light or finish the scene before leaving for the next objective.</p>
            )}
          </>
        ) : (
          <p className="mt-1 text-sm text-parchment-200">You’ve reached the end of the story guide.</p>
        )}
      </div>
      {next && (
        <>
          {currentZone === 'lost-woods' && state.mapId === 'principal' && lostWoodsTarget && (
            <LostWoodsHint target={lostWoodsTarget} />
          )}
          <details key={next.id} className="text-sm text-parchment-200">
            <summary className="cursor-pointer text-xs font-semibold text-parchment-100">Show step-by-step directions</summary>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 leading-relaxed">
              {next.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </details>
          <div className="flex flex-wrap items-center gap-2">
            {viewedZone !== next.destination.zone && (
              <Link to="/$zone" params={{ zone: next.destination.zone }} className={controlClass}>
                Map: {destinationName}
              </Link>
            )}
            <button
              type="button"
              className={controlClass}
              onClick={() => {
                const latest = read(progressSlot)
                if (!latest.done.includes(next.id)) {
                  write(progressSlot, { ...latest, done: [...latest.done, next.id] })
                }
              }}
            >
              I finished this
            </button>
          </div>
        </>
      )}
      {area && <WalkthroughDetours zone={area} state={state} gear={gear} liveHere={currentZone === area} saveScope={saveScope} entryId={entryId} />}
      <details className="border-t border-ink-700 pt-2 text-xs text-parchment-400">
        <summary className="cursor-pointer text-parchment-200">Story checkpoint</summary>
        <p className="mt-2">
          {saveScope === 'manual' ? 'Manual guide progress on this device.' : `Guide progress for ${state.activeSaveSlot} on this device.`}
          {' '}Choose where to resume if the tracker hasn’t seen an earlier milestone.
        </p>
        <label className="mt-2 block" htmlFor="walkthrough-checkpoint">Resume from</label>
        <select
          id="walkthrough-checkpoint"
          className="mt-1 block w-full rounded border border-ink-600 bg-ink-900 p-1.5 text-parchment-50"
          value={progress.resume ?? ''}
          onChange={(event) => write(progressSlot, { ...read(progressSlot), resume: event.target.value || null })}
        >
          <option value="">Use tracked progress</option>
          {chapters.map((group) => (
            <optgroup key={group.title} label={group.title}>
              {group.objectives.map((objective) => <option key={objective.id} value={objective.id}>{objective.title}</option>)}
            </optgroup>
          ))}
        </select>
        {lastManualDone && (
          <button
            type="button"
            className={`${controlClass} mt-2`}
            onClick={() => {
              const latest = read(progressSlot)
              write(progressSlot, { ...latest, done: latest.done.filter((id) => id !== lastManualDone) })
            }}
          >
            Undo last manual completion
          </button>
        )}
      </details>
    </div>
  )
}

function LostWoodsHint({ target }: { target: 'meadow' | 'goron' }) {
  const { mapFraction } = useLichiiPosition()
  const direction = mapFraction && lostWoodsDirection(mapFraction, target)
  return direction ? <p className="text-sm font-medium leading-snug text-[#e8c04a]">{direction}</p> : null
}
