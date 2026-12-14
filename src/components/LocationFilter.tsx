import { useEffect, useId, useRef, useState } from 'react'
import { MaterialIcon } from './MaterialIcon'
import type { Translations } from '../types'
import { REMOTE_LOCATION_KEY } from '../utils/location'

interface LocationFilterProps {
  cities: string[]
  hasRemote: boolean
  selectedLocation: string | null
  onSelectLocation: (location: string | null) => void
  locationCounts?: Record<string, number>
  totalCount?: number
  tutorialHighlightLocation?: string | null
  onMenuOpenChange?: (isOpen: boolean) => void
  t: Translations
}

export function LocationFilter({
  cities,
  hasRemote,
  selectedLocation,
  onSelectLocation,
  locationCounts,
  totalCount,
  tutorialHighlightLocation = null,
  onMenuOpenChange,
  t,
}: LocationFilterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const highlightedOptionRef = useRef<HTMLButtonElement>(null)
  const listboxId = useId()
  const labelId = useId()

  useEffect(() => {
    onMenuOpenChange?.(isOpen)
  }, [isOpen, onMenuOpenChange])

  useEffect(() => {
    if (!isOpen || !tutorialHighlightLocation) return
    highlightedOptionRef.current?.scrollIntoView({ block: 'nearest' })
  }, [isOpen, tutorialHighlightLocation])

  const activeLabel =
    selectedLocation === REMOTE_LOCATION_KEY
      ? t.remoteLocationLabel
      : selectedLocation || t.allLocationsLabel

  const activeIcon =
    selectedLocation === REMOTE_LOCATION_KEY ? 'public' : 'location_on'

  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('touchstart', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleSelect = (location: string | null) => {
    onSelectLocation(location)
    setIsOpen(false)
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="flex items-center justify-between pb-1.5">
        <label
          id={labelId}
          htmlFor={listboxId}
          className="text-sm font-bold text-slate-700 sm:text-base"
        >
          {t.locationSectionLabel}
        </label>
        {selectedLocation && (
          <button
            type="button"
            onClick={() => handleSelect(null)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-800 underline hover:text-sky-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:text-sm"
          >
            <MaterialIcon name="close" className="h-3.5 w-3.5" />
            <span>{t.clearLocationFilter}</span>
          </button>
        )}
      </div>

      {/* Collapsible trigger */}
      <button
        id={listboxId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby={`${labelId} ${listboxId}`}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border-2 border-slate-500 bg-white px-4 py-3 text-left shadow-sm transition hover:border-sky-800 hover:bg-slate-50/50 focus-visible:border-sky-800 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
      >
        <span className="flex min-w-0 items-center gap-3">
          <MaterialIcon
            name={activeIcon}
            className={`h-5 w-5 shrink-0 ${
              selectedLocation ? 'text-sky-800' : 'text-slate-600'
            }`}
          />
          <span className="truncate text-base font-semibold text-slate-900">
            {activeLabel}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-2">
          {selectedLocation && (
            <span
              role="button"
              tabIndex={0}
              data-tour="clear-location"
              aria-label={t.clearLocationFilter}
              onClick={(e) => {
                e.stopPropagation()
                handleSelect(null)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation()
                  handleSelect(null)
                }
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-200 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-700"
            >
              <MaterialIcon name="close" className="h-5 w-5" />
            </span>
          )}
          <MaterialIcon
            name="expand_more"
            className={`h-6 w-6 text-slate-600 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-sky-800' : ''
            }`}
          />
        </span>
      </button>

      {/* Collapsible dropdown menu */}
      {isOpen && (
        <div
          role="listbox"
          aria-labelledby={labelId}
          className="absolute z-30 mt-1.5 max-h-96 w-full overflow-y-auto rounded-xl border-2 border-slate-300 bg-white p-1.5 shadow-lg ring-1 ring-black/5"
        >
          {/* Option: All Locations */}
          <button
            type="button"
            role="option"
            aria-selected={selectedLocation === null}
            onClick={() => handleSelect(null)}
            className={`flex min-h-[48px] w-full items-center justify-between gap-2 rounded-lg px-3.5 py-3 text-left text-base transition ${
              selectedLocation === null
                ? 'bg-sky-50 font-bold text-sky-950'
                : 'font-medium text-slate-800 hover:bg-slate-100 hover:text-slate-950'
            } focus-visible:outline-2 focus-visible:outline-sky-700`}
          >
            <span className="flex min-w-0 items-center gap-3">
              <MaterialIcon
                name="location_on"
                className={`h-5 w-5 shrink-0 ${
                  selectedLocation === null ? 'text-sky-800' : 'text-slate-500'
                }`}
              />
              <span className="truncate">{t.allLocationsLabel}</span>
            </span>
            <span className="flex shrink-0 items-center gap-2">
              {typeof totalCount === 'number' && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm font-semibold text-slate-700">
                  {totalCount}
                </span>
              )}
              {selectedLocation === null && (
                <MaterialIcon name="check" className="h-5 w-5 text-sky-800" />
              )}
            </span>
          </button>

          <div className="my-1 border-t border-slate-200" />

          {/* Cities */}
          {cities.map((city) => {
            const isSelected = selectedLocation === city
            const isTutorialTarget = tutorialHighlightLocation === city
            const count = locationCounts?.[city]

            return (
              <button
                key={city}
                ref={isTutorialTarget ? highlightedOptionRef : undefined}
                type="button"
                role="option"
                data-tour={isTutorialTarget ? 'tutorial-location-option' : undefined}
                aria-selected={isSelected}
                onClick={() => handleSelect(city)}
                className={`flex min-h-[48px] w-full items-center justify-between gap-2 rounded-lg px-3.5 py-3 text-left text-base transition ${
                  isSelected
                    ? 'bg-sky-50 font-bold text-sky-950'
                    : 'font-medium text-slate-800 hover:bg-slate-100 hover:text-slate-950'
                } focus-visible:outline-2 focus-visible:outline-sky-700`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <MaterialIcon
                    name="location_on"
                    className={`h-5 w-5 shrink-0 ${
                      isSelected ? 'text-sky-800' : 'text-sky-700'
                    }`}
                  />
                  <span className="truncate">{city}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {typeof count === 'number' && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${
                        isSelected
                          ? 'bg-sky-100 text-sky-900'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                  {isSelected && (
                    <MaterialIcon name="check" className="h-5 w-5 text-sky-800" />
                  )}
                </span>
              </button>
            )
          })}

          {/* Option: Phone & Online */}
          {hasRemote && (
            <>
              <div className="my-1 border-t border-slate-200" />
              <button
                type="button"
                role="option"
                aria-selected={selectedLocation === REMOTE_LOCATION_KEY}
                onClick={() => handleSelect(REMOTE_LOCATION_KEY)}
                className={`flex min-h-[48px] w-full items-center justify-between gap-2 rounded-lg px-3.5 py-3 text-left text-base transition ${
                  selectedLocation === REMOTE_LOCATION_KEY
                    ? 'bg-sky-50 font-bold text-sky-950'
                    : 'font-medium text-slate-800 hover:bg-slate-100 hover:text-slate-950'
                } focus-visible:outline-2 focus-visible:outline-sky-700`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <MaterialIcon
                    name="public"
                    className={`h-5 w-5 shrink-0 ${
                      selectedLocation === REMOTE_LOCATION_KEY
                        ? 'text-sky-800'
                        : 'text-sky-700'
                    }`}
                  />
                  <span className="truncate">{t.remoteLocationLabel}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {typeof locationCounts?.[REMOTE_LOCATION_KEY] === 'number' && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${
                        selectedLocation === REMOTE_LOCATION_KEY
                          ? 'bg-sky-100 text-sky-900'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {locationCounts[REMOTE_LOCATION_KEY]}
                    </span>
                  )}
                  {selectedLocation === REMOTE_LOCATION_KEY && (
                    <MaterialIcon name="check" className="h-5 w-5 text-sky-800" />
                  )}
                </span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
