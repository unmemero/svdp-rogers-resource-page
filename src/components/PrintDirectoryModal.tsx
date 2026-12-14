import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { Language, Resource, Translations } from '../types'
import { exportResourcesToPdf } from '../utils/exportPdf'
import {
  getResourceLocation,
  REMOTE_LOCATION_KEY,
} from '../utils/location'
import { MaterialIcon } from './MaterialIcon'

interface PrintDirectoryModalProps {
  allResources: Resource[]
  categories: readonly string[]
  cities: string[]
  hasRemote: boolean
  initialCategory: string | null
  initialLocation: string | null
  language: Language
  t: Translations
}

export function PrintDirectoryModal({
  allResources,
  categories,
  cities,
  hasRemote,
  initialCategory,
  initialLocation,
  language,
  t,
}: PrintDirectoryModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  const [printCategory, setPrintCategory] = useState<string | null>(initialCategory)
  const [printLocation, setPrintLocation] = useState<string | null>(initialLocation)
  const [openMenu, setOpenMenu] = useState<'category' | 'location' | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  // Fallback for browsers without native <dialog closedby="any"> support
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target !== dialog) return
      const rect = dialog.getBoundingClientRect()
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width

      if (!isDialogContent) {
        dialog.close()
      }
    }

    dialog.addEventListener('click', handleBackdropClick)
    return () => dialog.removeEventListener('click', handleBackdropClick)
  }, [])

  const matchingResources = useMemo(
    () =>
      allResources.filter((r) => {
        if (printCategory && !r.categories.includes(printCategory)) return false
        if (printLocation && getResourceLocation(r) !== printLocation) return false
        return true
      }),
    [allResources, printCategory, printLocation],
  )

  const handleOpen = () => {
    setPrintCategory(initialCategory)
    setPrintLocation(initialLocation)
    setOpenMenu(null)
    dialogRef.current?.showModal()
  }

  const handleExport = async () => {
    if (isExporting || matchingResources.length === 0) return
    setIsExporting(true)
    try {
      await exportResourcesToPdf({
        resources: matchingResources,
        language,
        t,
        selectedCategory: printCategory,
        selectedLocation: printLocation,
        query: '',
      })
      dialogRef.current?.close()
    } finally {
      setIsExporting(false)
    }
  }

  const hasFilter = Boolean(printCategory || printLocation)
  const selectedLocationLabel =
    printLocation === REMOTE_LOCATION_KEY
      ? t.remoteLocationLabel
      : printLocation || t.allLocationsLabel

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-800"
      >
        <MaterialIcon name="print" className="h-5 w-5 shrink-0 text-white" />
        <span>{t.downloadPdfLabel}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: 'any' } as Record<string, string>)}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-md overflow-y-auto rounded-2xl border border-slate-300 bg-white p-0 text-left text-slate-900 shadow-2xl"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2
                id={titleId}
                className="text-lg font-bold text-slate-900 sm:text-xl"
              >
                {t.printModalTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {t.printModalDescription}
              </p>
            </div>
            <form method="dialog">
              <button
                type="submit"
                aria-label={t.qrCloseLabel}
                className="icon-button inline-flex h-8 w-8 min-h-0 min-w-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                <MaterialIcon name="close" className="h-5 w-5" />
              </button>
            </form>
          </div>

          <div className="mt-4 flex flex-col gap-3.5">
            {/* Category picker (contained inside modal) */}
            <div className="min-w-0">
              <span className="mb-1 block text-sm font-semibold text-slate-800">
                {t.categoriesSectionLabel}
              </span>
              <button
                type="button"
                aria-expanded={openMenu === 'category'}
                onClick={() =>
                  setOpenMenu((prev) => (prev === 'category' ? null : 'category'))
                }
                className={`flex min-h-[44px] w-full min-w-0 items-center justify-between gap-2 rounded-lg border-2 px-3 py-2 text-left text-sm font-medium transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:text-base ${
                  printCategory
                    ? 'border-sky-700 bg-sky-50 text-sky-950'
                    : 'border-slate-300 bg-white text-slate-900 hover:border-slate-400'
                }`}
              >
                <span className="min-w-0 flex-1 truncate">
                  {printCategory || t.allCategoriesLabel}
                </span>
                <MaterialIcon
                  name="expand_more"
                  className={`h-5 w-5 shrink-0 text-slate-600 transition-transform duration-150 ${
                    openMenu === 'category' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openMenu === 'category' && (
                <ul
                  role="listbox"
                  aria-label={t.categoriesSectionLabel}
                  className="mt-1.5 max-h-48 w-full overflow-y-auto rounded-lg border border-slate-300 bg-white p-1 shadow-md"
                >
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setPrintCategory(null)
                        setOpenMenu(null)
                      }}
                      className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition ${
                        !printCategory
                          ? 'bg-sky-800 font-semibold text-white'
                          : 'text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        {t.allCategoriesLabel}
                      </span>
                      {!printCategory && (
                        <MaterialIcon name="check" className="h-4 w-4 shrink-0" />
                      )}
                    </button>
                  </li>
                  {categories.map((cat) => {
                    const isSelected = printCategory === cat
                    return (
                      <li key={cat}>
                        <button
                          type="button"
                          onClick={() => {
                            setPrintCategory(cat)
                            setOpenMenu(null)
                          }}
                          className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition ${
                            isSelected
                              ? 'bg-sky-800 font-semibold text-white'
                              : 'text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          <span className="min-w-0 flex-1 truncate">{cat}</span>
                          {isSelected && (
                            <MaterialIcon name="check" className="h-4 w-4 shrink-0" />
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            {/* Location picker (contained inside modal) */}
            <div className="min-w-0">
              <span className="mb-1 block text-sm font-semibold text-slate-800">
                {t.locationSectionLabel}
              </span>
              <button
                type="button"
                aria-expanded={openMenu === 'location'}
                onClick={() =>
                  setOpenMenu((prev) => (prev === 'location' ? null : 'location'))
                }
                className={`flex min-h-[44px] w-full min-w-0 items-center justify-between gap-2 rounded-lg border-2 px-3 py-2 text-left text-sm font-medium transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:text-base ${
                  printLocation
                    ? 'border-sky-700 bg-sky-50 text-sky-950'
                    : 'border-slate-300 bg-white text-slate-900 hover:border-slate-400'
                }`}
              >
                <span className="min-w-0 flex-1 truncate">
                  {selectedLocationLabel}
                </span>
                <MaterialIcon
                  name="expand_more"
                  className={`h-5 w-5 shrink-0 text-slate-600 transition-transform duration-150 ${
                    openMenu === 'location' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openMenu === 'location' && (
                <ul
                  role="listbox"
                  aria-label={t.locationSectionLabel}
                  className="mt-1.5 max-h-48 w-full overflow-y-auto rounded-lg border border-slate-300 bg-white p-1 shadow-md"
                >
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setPrintLocation(null)
                        setOpenMenu(null)
                      }}
                      className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition ${
                        !printLocation
                          ? 'bg-sky-800 font-semibold text-white'
                          : 'text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        {t.allLocationsLabel}
                      </span>
                      {!printLocation && (
                        <MaterialIcon name="check" className="h-4 w-4 shrink-0" />
                      )}
                    </button>
                  </li>
                  {cities.map((city) => {
                    const isSelected = printLocation === city
                    return (
                      <li key={city}>
                        <button
                          type="button"
                          onClick={() => {
                            setPrintLocation(city)
                            setOpenMenu(null)
                          }}
                          className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition ${
                            isSelected
                              ? 'bg-sky-800 font-semibold text-white'
                              : 'text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          <span className="min-w-0 flex-1 truncate">{city}</span>
                          {isSelected && (
                            <MaterialIcon name="check" className="h-4 w-4 shrink-0" />
                          )}
                        </button>
                      </li>
                    )
                  })}
                  {hasRemote && (
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setPrintLocation(REMOTE_LOCATION_KEY)
                          setOpenMenu(null)
                        }}
                        className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition ${
                          printLocation === REMOTE_LOCATION_KEY
                            ? 'bg-sky-800 font-semibold text-white'
                            : 'text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        <span className="min-w-0 flex-1 truncate">
                          {t.remoteLocationLabel}
                        </span>
                        {printLocation === REMOTE_LOCATION_KEY && (
                          <MaterialIcon name="check" className="h-4 w-4 shrink-0" />
                        )}
                      </button>
                    </li>
                  )}
                </ul>
              )}
            </div>

            <div
              role="status"
              aria-live="polite"
              className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold ${
                matchingResources.length > 0
                  ? 'bg-sky-50 text-sky-950'
                  : 'bg-amber-50 text-amber-950'
              }`}
            >
              <span>{t.printMatchingCount(matchingResources.length)}</span>
              {hasFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setPrintCategory(null)
                    setPrintLocation(null)
                    setOpenMenu(null)
                  }}
                  className="ml-2 min-h-0 min-w-0 shrink-0 text-xs font-bold text-sky-800 underline hover:text-sky-950"
                >
                  {t.printResetFilters}
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-end gap-2.5">
            <form method="dialog">
              <button
                type="submit"
                className="min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:text-base"
              >
                {t.qrCloseLabel}
              </button>
            </form>
            <button
              type="button"
              onClick={handleExport}
              disabled={isExporting || matchingResources.length === 0}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-sky-800 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-800 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:text-base"
            >
              <MaterialIcon name="print" className="h-5 w-5 shrink-0 text-white" />
              <span>
                {isExporting ? t.downloadingPdfLabel : t.printConfirmLabel}
              </span>
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
