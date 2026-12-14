import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CategoryFilter } from './components/CategoryFilter'
import { Layout } from './components/Layout'
import { LocationFilter } from './components/LocationFilter'
import { MaterialIcon } from './components/MaterialIcon'
import { Pagination } from './components/Pagination'
import { ResourceCard } from './components/ResourceCard'
import { SearchBar } from './components/SearchBar'
import {
  TUTORIAL_STORAGE_KEY,
  TutorialOverlay,
  type CardTourStage,
  type FooterTourStage,
} from './components/TutorialOverlay'
import { CATEGORIES, SEARCH_NOTICES, TRANSLATIONS } from './data/categories'
import englishData from './data/english.json'
import spanishData from './data/spanish.json'
import { useSearch, useSearchNotices } from './hooks/useSearch'
import type { Language, PageSize, Resource } from './types'
import { getLocationOptions } from './utils/location'

const RESOURCES_BY_LANG: Record<Language, Resource[]> = {
  en: englishData,
  es: spanishData,
}

const TUTORIAL_SAMPLE_RESOURCE: Record<Language, Resource> = {
  en: {
    name: 'Sample Community Center',
    categories: ['Food Pantries & Meals', 'Bills, Rent & Financial Help'],
    phone: '(479) 555-0199',
    address: '123 Main St, Rogers, AR 72756',
    website: 'https://example.org',
    email: 'help@samplecenter.org',
    notes: 'Open Mon–Fri, 9:00 AM – 4:00 PM. Please bring a photo ID.',
  },
  es: {
    name: 'Centro Comunitario de Ejemplo',
    categories: [
      'Despensas de Alimentos y Comidas',
      'Recibos, Renta y Ayuda Financiera',
    ],
    phone: '(479) 555-0199',
    address: '123 Main St, Rogers, AR 72756',
    website: 'https://example.org',
    email: 'ayuda@centrodeejemplo.org',
    notes: 'Abierto lunes a viernes, 9:00 AM – 4:00 PM. Traer identificación.',
  },
}

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en'
  try {
    const saved = localStorage.getItem('preferred_language')
    if (saved === 'en' || saved === 'es') {
      return saved
    }
    const browserLang =
      navigator.languages && navigator.languages.length > 0
        ? navigator.languages[0]
        : navigator.language

    return browserLang?.toLowerCase().startsWith('es') ? 'es' : 'en'
  } catch {
    return 'en'
  }
}

function getInitialTutorialOpen(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem(TUTORIAL_STORAGE_KEY) !== 'true'
  } catch {
    return false
  }
}

export function App() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage)
  const [showTutorial, setShowTutorial] = useState<boolean>(getInitialTutorialOpen)
  const [tutorialStep, setTutorialStep] = useState<number>(-1)
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false)
  const [isLocationMenuOpen, setIsLocationMenuOpen] = useState(false)
  const [tutorialCardStage, setTutorialCardStage] =
    useState<CardTourStage | null>(null)
  const [tutorialFooterStage, setTutorialFooterStage] =
    useState<FooterTourStage | null>(null)
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null)
  const [pageSize, setPageSize] = useState<PageSize>(10)
  const [currentPage, setCurrentPage] = useState(1)
  const filterSectionRef = useRef<HTMLDivElement>(null)
  const advanceCardStepRef = useRef<(() => void) | null>(null)
  const advanceFooterStepRef = useRef<(() => void) | null>(null)
  const handleRegisterCardAdvance = useCallback((fn: (() => void) | null) => {
    advanceCardStepRef.current = fn
  }, [])
  const handleRegisterFooterAdvance = useCallback((fn: (() => void) | null) => {
    advanceFooterStepRef.current = fn
  }, [])

  const t = TRANSLATIONS[language]
  const allResources = RESOURCES_BY_LANG[language]
  const filteredResources = useSearch(
    allResources,
    query,
    language,
    selectedCategory,
    selectedLocation,
  )
  const activeNotices = useSearchNotices(SEARCH_NOTICES[language], query)

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const resource of allResources) {
      for (const cat of resource.categories) {
        counts[cat] = (counts[cat] || 0) + 1
      }
    }
    return counts
  }, [allResources])

  const locationOptions = useMemo(
    () => getLocationOptions(allResources),
    [allResources],
  )

  const isFiltered = Boolean(query.trim() || selectedCategory || selectedLocation)

  const totalPages = Math.max(1, Math.ceil(filteredResources.length / pageSize))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * pageSize
  const paginatedResources = filteredResources.slice(
    startIndex,
    startIndex + pageSize,
  )

  useEffect(() => {
    document.documentElement.lang = language
    document.title = `${t.siteTitle} | ${t.siteSubtitle}`
  }, [language, t.siteTitle, t.siteSubtitle])

  const handleSelectLanguage = (nextLang: Language) => {
    if (nextLang === language) return
    try {
      localStorage.setItem('preferred_language', nextLang)
    } catch {
      // ignore
    }

    // Preserve corresponding category selection across language switch
    setSelectedCategory((prev) => {
      if (!prev) return null
      const prevList = CATEGORIES[language]
      const nextList = CATEGORIES[nextLang]
      const index = (prevList as readonly string[]).indexOf(prev)
      if (index !== -1 && index < nextList.length) {
        return nextList[index]
      }
      return null
    })

    setLanguage(nextLang)
    setCurrentPage(1)
  }

  const handleToggleLanguage = () => {
    handleSelectLanguage(language === 'en' ? 'es' : 'en')
  }

  const handleCompleteTutorial = () => {
    try {
      localStorage.setItem(TUTORIAL_STORAGE_KEY, 'true')
    } catch {
      // ignore
    }
    setTutorialCardStage(null)
    setTutorialFooterStage(null)
    setShowTutorial(false)
  }

  const handleOpenTutorial = () => {
    setShowTutorial(true)
  }

  const handleQueryChange = (newQuery: string) => {
    setQuery(newQuery)
    setCurrentPage(1)
  }

  const handleSelectCategory = (category: string | null) => {
    setSelectedCategory(category)
    setCurrentPage(1)
  }

  const handleSelectLocation = (location: string | null) => {
    setSelectedLocation(location)
    setCurrentPage(1)
  }

  const handleCardTagClick = (category: string) => {
    setSelectedCategory(category)
    setCurrentPage(1)
    filterSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleClearAll = () => {
    setQuery('')
    setSelectedCategory(null)
    setSelectedLocation(null)
    setCurrentPage(1)
  }

  const handlePageSizeChange = (newSize: PageSize) => {
    setPageSize(newSize)
    setCurrentPage(1)
  }

  return (
    <Layout
      language={language}
      t={t}
      onToggleLanguage={handleToggleLanguage}
      allResources={allResources}
      categories={CATEGORIES[language]}
      cities={locationOptions.cities}
      hasRemote={locationOptions.hasRemote}
      selectedCategory={selectedCategory}
      selectedLocation={selectedLocation}
      onOpenTutorial={handleOpenTutorial}
      tutorialFooterStage={showTutorial ? tutorialFooterStage : null}
      onTutorialFooterClick={() => advanceFooterStepRef.current?.()}
    >
      <TutorialOverlay
        isOpen={showTutorial}
        language={language}
        query={query}
        selectedCategory={selectedCategory}
        selectedLocation={selectedLocation}
        isCategoryMenuOpen={isCategoryMenuOpen}
        isLocationMenuOpen={isLocationMenuOpen}
        defaultCategory={CATEGORIES[language][0]}
        resultsCount={filteredResources.length}
        onSelectLanguage={handleSelectLanguage}
        onTrySearch={handleQueryChange}
        onSelectCategory={handleSelectCategory}
        onSelectLocation={handleSelectLocation}
        onResetDemoFilters={handleClearAll}
        onCardTourStageChange={setTutorialCardStage}
        onRegisterCardAdvance={handleRegisterCardAdvance}
        onFooterTourStageChange={setTutorialFooterStage}
        onRegisterFooterAdvance={handleRegisterFooterAdvance}
        onStepChange={setTutorialStep}
        onComplete={handleCompleteTutorial}
      />

      <div className="flex flex-col gap-6">
        <div ref={filterSectionRef} className="flex flex-col gap-3 scroll-mt-4">
          <div data-tour="search">
            <SearchBar
              query={query}
              onChange={handleQueryChange}
              t={t}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div data-tour="category-filter">
              <CategoryFilter
                categories={CATEGORIES[language]}
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
                categoryCounts={categoryCounts}
                totalCount={allResources.length}
                tutorialHighlightCategory={
                  showTutorial && tutorialStep === 3 && !selectedCategory
                    ? CATEGORIES[language][0]
                    : null
                }
                onMenuOpenChange={setIsCategoryMenuOpen}
                t={t}
              />
            </div>

            <div data-tour="location-filter">
              <LocationFilter
                cities={locationOptions.cities}
                hasRemote={locationOptions.hasRemote}
                selectedLocation={selectedLocation}
                onSelectLocation={handleSelectLocation}
                locationCounts={locationOptions.counts}
                totalCount={allResources.length}
                tutorialHighlightLocation={
                  showTutorial && tutorialStep === 5 && !selectedLocation
                    ? 'Rogers'
                    : null
                }
                onMenuOpenChange={setIsLocationMenuOpen}
                t={t}
              />
            </div>
          </div>
        </div>

        {activeNotices.length > 0 && (
          <div className="flex flex-col gap-3" role="region" aria-label="Special notices">
            {activeNotices.map((notice) => (
              <div
                key={notice.id}
                className="rounded-xl border-2 border-amber-500 bg-amber-50 p-4 text-amber-950 shadow-sm"
              >
                <p className="text-sm font-bold sm:text-base">{notice.title}</p>
                <p className="mt-1 text-sm leading-relaxed">{notice.message}</p>
              </div>
            ))}
          </div>
        )}

        <div
          data-tour="results-count"
          className="flex items-center justify-between px-1"
        >
          <p
            role="status"
            aria-live="polite"
            className="text-sm font-semibold text-slate-700 sm:text-base"
          >
            {t.resultsCount(paginatedResources.length, filteredResources.length)}
          </p>
        </div>

        {paginatedResources.length > 0 ? (
          <ul
            role="list"
            className="resource-list grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            {showTutorial && tutorialCardStage !== null && (
              <li
                key="__tutorial-sample-card__"
                data-tour="sample-card"
                className="flex flex-col"
              >
                <ResourceCard
                  resource={TUTORIAL_SAMPLE_RESOURCE[language]}
                  t={t}
                  highlightedPart={
                    tutorialCardStage === 'overview' ? null : tutorialCardStage
                  }
                  isPreview
                  onPreviewPartClick={() => advanceCardStepRef.current?.()}
                />
              </li>
            )}
            {paginatedResources.map((resource, idx) => (
              <li
                key={resource.name}
                data-tour={idx === 0 ? 'first-card' : undefined}
                className="flex flex-col"
              >
                <ResourceCard
                  resource={resource}
                  t={t}
                  onSelectCategory={handleCardTagClick}
                  isFirstCard={idx === 0}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-slate-300 bg-white p-8 text-center shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              {t.noResultsTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              {t.noResultsDescription}
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={handleClearAll}
                className="mt-5 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-sky-800 px-5 py-2.5 text-base font-semibold text-white shadow-sm transition hover:bg-sky-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                <MaterialIcon name="close" className="h-5 w-5" />
                <span>{t.clearAllFilters}</span>
              </button>
            )}
          </div>
        )}

        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
          t={t}
        />
      </div>
    </Layout>
  )
}

export default App
