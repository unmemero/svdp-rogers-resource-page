import { useState, type ReactNode } from 'react'
import { LAST_UPDATED, LAST_UPDATED_ES } from '../data/categories'
import type { Language, Resource, Translations } from '../types'
import { FeedbackButton } from './FeedbackButton'
import { Header } from './Header'
import { MaterialIcon } from './MaterialIcon'
import { PrintDirectoryModal } from './PrintDirectoryModal'
import { QrCodeModal } from './QrCodeModal'
import type { FooterTourStage } from './TutorialOverlay'

const PURPOSE_STORAGE_KEY = 'svdp_purpose_open'

function getInitialPurposeOpen(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem(PURPOSE_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

interface LayoutProps {
  language: Language
  t: Translations
  onToggleLanguage: () => void
  allResources?: Resource[]
  categories?: readonly string[]
  cities?: string[]
  hasRemote?: boolean
  selectedCategory?: string | null
  selectedLocation?: string | null
  onOpenTutorial?: () => void
  tutorialFooterStage?: FooterTourStage | null
  onTutorialFooterClick?: () => void
  children: ReactNode
}

export function Layout({
  language,
  t,
  onToggleLanguage,
  allResources,
  categories = [],
  cities = [],
  hasRemote = false,
  selectedCategory = null,
  selectedLocation = null,
  onOpenTutorial,
  tutorialFooterStage = null,
  onTutorialFooterClick,
  children,
}: LayoutProps) {
  const [isPurposeOpen, setIsPurposeOpen] = useState<boolean>(getInitialPurposeOpen)
  const lastUpdate = language === 'en' ? LAST_UPDATED : LAST_UPDATED_ES

  const handleTogglePurpose = () => {
    setIsPurposeOpen((prev) => {
      const next = !prev
      try {
        localStorage.setItem(PURPOSE_STORAGE_KEY, String(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  const footerItemClass = (part: Exclude<FooterTourStage, 'overview'>) =>
    tutorialFooterStage === part
      ? 'inline-flex rounded-xl bg-sky-50/90 p-1.5 -m-1.5 ring-2 ring-sky-400 shadow-[0_0_18px_rgba(56,189,248,0.65)] cursor-pointer transition-all duration-300'
      : 'inline-flex transition-all duration-300'

  const handleFooterCapture =
    (part: Exclude<FooterTourStage, 'overview'>) => (e: React.MouseEvent) => {
      if (!tutorialFooterStage) return
      e.preventDefault()
      e.stopPropagation()
      if (tutorialFooterStage === 'overview' || tutorialFooterStage === part) {
        onTutorialFooterClick?.()
      }
    }

  return (
    <div className="flex min-h-svh flex-col bg-slate-50 text-slate-900">
      <Header
        language={language}
        t={t}
        onToggleLanguage={onToggleLanguage}
      />

      <section
        aria-label={t.purposeTitle}
        className="border-b border-amber-200 bg-amber-50 text-slate-800"
      >
        <div className="bg-amber-400">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <button
              type="button"
              onClick={handleTogglePurpose}
              aria-expanded={isPurposeOpen}
              className="flex w-full items-center justify-between gap-2 py-2.5 text-left text-sm font-bold text-slate-950 transition hover:text-slate-800 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-800 sm:text-base"
            >
              <span>{t.purposeTitle}</span>
              <MaterialIcon
                name="expand_more"
                className={`h-5 w-5 shrink-0 text-slate-950 transition-transform duration-200 ${
                  isPurposeOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>
        {isPurposeOpen && (
          <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6">
            <p className="text-sm leading-relaxed text-slate-800 sm:text-base">
              {t.purposeBody.split(/\*\*(.+?)\*\*/g).map((part, idx) =>
                idx % 2 === 1 ? (
                  <strong key={idx} className="font-bold text-slate-950">
                    {part}
                  </strong>
                ) : (
                  part
                ),
              )}
            </p>
          </div>
        )}
      </section>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-slate-300 bg-white px-4 py-6 text-slate-700 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 text-center text-xs leading-relaxed sm:text-sm">
          <p>{t.disclaimerAccuracy}</p>
          <p className="mt-2 border-t border-slate-200 pt-3 font-semibold text-slate-900">
            {t.footerAttribution(lastUpdate)}
          </p>
          <div
            data-tour="footer-actions"
            className="mt-2 flex flex-wrap items-center justify-center gap-3"
          >
            <div
              data-tour-footer="qr"
              onClickCapture={handleFooterCapture('qr')}
              className={footerItemClass('qr')}
            >
              <QrCodeModal t={t} />
            </div>
            {allResources && allResources.length > 0 && (
              <div
                data-tour-footer="print"
                onClickCapture={handleFooterCapture('print')}
                className={footerItemClass('print')}
              >
                <PrintDirectoryModal
                  allResources={allResources}
                  categories={categories}
                  cities={cities}
                  hasRemote={hasRemote}
                  initialCategory={selectedCategory}
                  initialLocation={selectedLocation}
                  language={language}
                  t={t}
                />
              </div>
            )}
            {onOpenTutorial && (
              <div
                data-tour-footer="tutorial"
                onClickCapture={handleFooterCapture('tutorial')}
                className={footerItemClass('tutorial')}
              >
                <button
                  type="button"
                  onClick={onOpenTutorial}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-800"
                >
                  <MaterialIcon name="help" className="h-5 w-5 shrink-0 text-white" />
                  <span>{t.tutorialButtonLabel}</span>
                </button>
              </div>
            )}
            <div
              data-tour-footer="contact"
              onClickCapture={handleFooterCapture('contact')}
              className={footerItemClass('contact')}
            >
              <FeedbackButton
                subject={t.feedbackSubject}
                label={language === 'en' ? 'Contact Us' : 'Contáctenos'}
              />
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

