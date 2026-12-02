import type { Language, Translations } from '../types'
import { FeedbackButton } from './FeedbackButton'
import { LanguageToggle } from './LanguageToggle'

interface HeaderProps {
  language: Language
  t: Translations
  onToggleLanguage: () => void
}

export function Header({ language, t, onToggleLanguage }: HeaderProps) {
  const logoUrl = `${import.meta.env.BASE_URL}society-of-st-vincent-de-paul.svg`

  return (
    <header className="bg-sky-900 text-white shadow-md">
      <a href="#main-heading" className="visually-hidden skip-link">
        {t.skipToContent}
      </a>
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-2.5 px-4 py-3 sm:gap-3.5 sm:px-6 sm:py-4">
        <div className="mx-auto flex max-w-full items-center justify-center gap-3 pl-12 text-left sm:pl-0">
          <img
            src={logoUrl}
            alt="Society of St. Vincent de Paul - Rogers"
            width={64}
            height={64}
            className="h-12 w-12 shrink-0 drop-shadow-sm sm:h-16 sm:w-16"
          />
          <div className="max-w-[15rem] sm:max-w-none">
            <h1
              id="main-heading"
              tabIndex={-1}
              className="text-base leading-snug font-bold tracking-tight text-white sm:text-2xl focus:outline-none"
            >
              {t.siteTitle}
            </h1>
            <p className="text-xs text-sky-100 sm:mt-0.5 sm:text-base">{t.siteSubtitle}</p>
          </div>
        </div>

        <div className="toolbar flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <LanguageToggle
            language={language}
            label={t.languageToggleLabel}
            onToggle={onToggleLanguage}
          />
          <FeedbackButton subject={t.feedbackSubject} />
        </div>
      </div>
    </header>
  )
}

