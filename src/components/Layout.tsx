import type { ReactNode } from 'react'
import { LAST_UPDATED, LAST_UPDATED_ES } from '../data/categories'
import type { Language, Translations } from '../types'
import { FeedbackButton } from './FeedbackButton'
import { Header } from './Header'
import { MaterialIcon } from './MaterialIcon'
import { QrCodeModal } from './QrCodeModal'
import type { FooterTourStage } from './TutorialOverlay'

interface LayoutProps {
  language: Language
  t: Translations
  onToggleLanguage: () => void
  onDownloadPdf?: () => void
  isExportingPdf?: boolean
  canExportPdf?: boolean
  onOpenTutorial?: () => void
  tutorialFooterStage?: FooterTourStage | null
  onTutorialFooterClick?: () => void
  children: ReactNode
}

export function Layout({
  language,
  t,
  onToggleLanguage,
  onDownloadPdf,
  isExportingPdf = false,
  canExportPdf = true,
  onOpenTutorial,
  tutorialFooterStage = null,
  onTutorialFooterClick,
  children,
}: LayoutProps) {
  const lastUpdate = language === 'en' ? LAST_UPDATED : LAST_UPDATED_ES

  const footerItemClass = (part: Exclude<FooterTourStage, 'overview'>) =>
    tutorialFooterStage === part
      ? 'inline-flex rounded-xl bg-amber-100/90 p-1.5 -m-1.5 ring-2 ring-amber-500 shadow-sm cursor-pointer transition-all duration-300'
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
            {onDownloadPdf && canExportPdf && (
              <div
                data-tour-footer="print"
                onClickCapture={handleFooterCapture('print')}
                className={footerItemClass('print')}
              >
                <button
                  type="button"
                  onClick={onDownloadPdf}
                  disabled={isExportingPdf}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-800 disabled:cursor-wait disabled:opacity-60"
                >
                  <MaterialIcon name="print" className="h-5 w-5 shrink-0 text-white" />
                  <span>
                    {isExportingPdf ? t.downloadingPdfLabel : t.downloadPdfLabel}
                  </span>
                </button>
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

