import { Link } from '@tanstack/react-router'
import { Compass } from 'lucide-react'
import { useMemo } from 'react'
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
import { lostWoodsDirectionParts } from '../lib/walkthrough-lost-woods'

export const enabledSlot: Slot<boolean> = {
  key: 'walkthrough-enabled',
  empty: false,
  parse: (raw) => raw === true,
}

function hashSaveDir(dir: string): string {
  let hash = 2166136261
  for (let i = 0; i < dir.length; i++) {
    hash ^= dir.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(36)
}

const controlClass = 'inline-flex items-center gap-1.5 rounded-md border border-ink-600 px-2 py-1 text-xs text-parchment-50 hover:border-parchment-400 hover:bg-ink-700 focus-visible:outline focus-visible:outline-[#e8c04a]'

export function Walkthrough({ state, viewedZone }: { state: LichiiTelemetryState; viewedZone?: string }) {
  const { t } = useI18n()
  const savedEnabled = useStored(enabledSlot)
  const entryId = useGuideEntryId()
  const enabled = savedEnabled || !!entryId
  return (
    <section className={`pointer-events-auto ${viewedZone ? 'mt-3 ' : ''}${enabled ? 'w-full max-w-[24rem]' : ''}`} aria-label={t('walkthrough.title')}>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-expanded={enabled}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-[#e8c04a] ${
            enabled
              ? 'border-moss/60 bg-moss/15 text-parchment-50'
              : 'border-ink-600 bg-ink-800/85 text-parchment-200 hover:border-[#e8c04a]/60 hover:text-parchment-50'
          }`}
          onClick={() => write(enabledSlot, !savedEnabled)}
        >
          <Compass size={14} aria-hidden className={enabled ? 'text-moss' : 'text-[#e8c04a]'} />
          <span>{t('walkthrough.title')}</span>
        </button>
        {entryId && (viewedZone ? (
          <Link to="/$zone" params={{ zone: viewedZone }} hash="" className="text-xs text-parchment-300 underline hover:text-parchment-100">{t('walkthrough.closeEntry')}</Link>
        ) : (
          <Link to="/" hash="" className="text-xs text-parchment-300 underline hover:text-parchment-100">{t('walkthrough.closeEntry')}</Link>
        ))}
      </div>
      {enabled && <Guide state={state} viewedZone={viewedZone} entryId={entryId} />}
    </section>
  )
}

function Guide({ state, viewedZone, entryId }: { state: LichiiTelemetryState; viewedZone?: string; entryId: string | null }) {
  const tracked = canSyncTelemetryProgress(state)
  const live = isLiveMemoryState(state)
  const { t, tPlace, tWalkthrough } = useI18n()
  const saveScope = state.activeSaveSlot
    ? `${state.activeSaveDir ? `${hashSaveDir(state.activeSaveDir)}-` : ''}${encodeURIComponent(state.activeSaveSlot)}`
    : 'manual'
  const progressSlot = useMemo<Slot<GuideProgress>>(
    () => ({
      key: `walkthrough-progress:${saveScope}`,
      empty: emptyGuideProgress,
      parse: parseGuideProgress,
    }),
    [saveScope],
  )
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
  const destinationName = destination ? tPlace(destination.id, destination.name) : (next?.destination.name ?? '')
  const previous = next ? objectives[objectives.indexOf(next) - 1] : undefined
  const claimingReward = previous?.heart && currentZone === previous.destination.zone &&
    live && state.authoritativeHeartContainers && state.collectedHeartContainerIds?.includes(previous.heart)
  const lastManualDone = progress.done.at(-1)
  const chapter = chapters.find((group) => next && group.objectives.includes(next))
  const lostWoodsTarget = next?.id === 'saria' ? 'meadow' : next?.id === 'bracelet' ? 'goron' : null

  return (
    <div className="mt-2 max-h-[44dvh] space-y-3 overflow-y-auto rounded-lg border border-ink-600/80 bg-ink-950/90 p-3 text-left shadow-lg [color-scheme:dark]">
      {entryId && <GuideArticle id={entryId} />}
      <div aria-live="polite">
        <p className="text-xs font-semibold text-[#e8c04a]">{t('walkthrough.mainStory')}</p>
        {next ? (
          <>
            <h2 className="mt-0.5 font-serif text-lg leading-tight text-parchment-50">{tWalkthrough(next.title)}</h2>
            <p className="mt-1 text-xs text-parchment-400">
              {chapter ? tWalkthrough(chapter.title) : ''}{next.age && ` · ${next.age === 'child' ? t('panel.ageChild') : t('panel.ageAdult')}`}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-parchment-200">{tWalkthrough(localDirection ?? next.hint)}</p>
            {storyRewards[next.id] && (
              <p className="mt-1 text-xs font-medium text-[#e8c04a]">{t('walkthrough.reward', { reward: tWalkthrough(storyRewards[next.id]!) })}</p>
            )}
            {claimingReward && (
              <p className="mt-1 text-xs text-parchment-400">{t('walkthrough.bossLightHint')}</p>
            )}
          </>
        ) : (
          <p className="mt-1 text-sm text-parchment-200">{t('walkthrough.endOfGuide')}</p>
        )}
      </div>
      {next && (
        <>
          {currentZone === 'lost-woods' && state.mapId === 'principal' && lostWoodsTarget && (
            <LostWoodsHint target={lostWoodsTarget} />
          )}
          <details key={next.id} className="text-sm text-parchment-200">
            <summary className="cursor-pointer text-xs font-semibold text-parchment-100">{t('walkthrough.showSteps')}</summary>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 leading-relaxed">
              {next.steps.map((step) => <li key={step}>{tWalkthrough(step)}</li>)}
            </ol>
          </details>
          <div className="flex flex-wrap items-center gap-2">
            {viewedZone !== next.destination.zone && (
              <Link to="/$zone" params={{ zone: next.destination.zone }} className={controlClass}>
                {t('walkthrough.mapLink', { place: destinationName })}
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
              {t('walkthrough.finished')}
            </button>
          </div>
        </>
      )}
      {area && <WalkthroughDetours zone={area} state={state} gear={gear} liveHere={currentZone === area} saveScope={saveScope} entryId={entryId} />}
      <details className="border-t border-ink-700 pt-2 text-xs text-parchment-400">
        <summary className="cursor-pointer text-parchment-200">{t('walkthrough.checkpoint')}</summary>
        <p className="mt-2">
          {saveScope === 'manual' ? t('walkthrough.checkpointManual') : t('walkthrough.checkpointSlot', { slot: state.activeSaveSlot ?? '' })}
          {' '}{t('walkthrough.checkpointChoose')}
        </p>
        <label className="mt-2 block" htmlFor="walkthrough-checkpoint">{t('walkthrough.resumeFrom')}</label>
        <select
          id="walkthrough-checkpoint"
          className="mt-1 block w-full rounded border border-ink-600 bg-ink-900 p-1.5 text-parchment-50"
          value={progress.resume ?? ''}
          onChange={(event) => write(progressSlot, { ...read(progressSlot), resume: event.target.value || null })}
        >
          <option value="">{t('walkthrough.useTracked')}</option>
          {chapters.map((group) => (
            <optgroup key={group.title} label={tWalkthrough(group.title)}>
              {group.objectives.map((objective) => <option key={objective.id} value={objective.id}>{tWalkthrough(objective.title)}</option>)}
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
            {t('walkthrough.undoLast')}
          </button>
        )}
      </details>
    </div>
  )
}

function LostWoodsHint({ target }: { target: 'meadow' | 'goron' }) {
  const { t, tWalkthrough } = useI18n()
  const { mapFraction } = useLichiiPosition()
  const parts = mapFraction && lostWoodsDirectionParts(mapFraction, target)
  if (!parts) return null
  const junction = tWalkthrough(parts.junction)
  const dirKey = parts.kind === 'go'
    ? parts.direction === 'up'
      ? 'walkthrough.dirUp'
      : parts.direction === 'down'
        ? 'walkthrough.dirDown'
        : parts.direction === 'left'
          ? 'walkthrough.dirLeft'
          : 'walkthrough.dirRight'
    : null
  const direction = parts.kind === 'continue'
    ? t('walkthrough.lwContinue', { junction })
    : t('walkthrough.lwGo', { direction: t(dirKey!), junction })
  return <p className="text-sm font-medium leading-snug text-[#e8c04a]">{direction}</p>
}
