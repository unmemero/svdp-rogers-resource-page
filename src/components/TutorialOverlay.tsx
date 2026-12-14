import { useCallback, useEffect, useId, useState } from 'react'
import type { Language } from '../types'
import { REMOTE_LOCATION_KEY } from '../utils/location'
import { MaterialIcon } from './MaterialIcon'
import type { CardPart } from './ResourceCard'

export const TUTORIAL_STORAGE_KEY = 'svdp_tutorial_completed'

export type CardTourStage = 'overview' | CardPart
export type FooterTourStage = 'overview' | 'qr' | 'print' | 'tutorial' | 'contact'

interface SpotlightRect {
  top: number
  left: number
  width: number
  height: number
}

const PRACTICE_WORDS = new Set(['food', 'rent', 'comida', 'renta'])

const CARD_WALKTHROUGH: CardTourStage[] = [
  'overview',
  'name',
  'share',
  'categories',
  'phone',
  'address',
  'website',
  'email',
  'notes',
]

const FOOTER_WALKTHROUGH: FooterTourStage[] = [
  'overview',
  'qr',
  'print',
  'tutorial',
  'contact',
]

const FOOTER_BUBBLES: Record<
  Language,
  Record<FooterTourStage, { title: string; text: string }>
> = {
  en: {
    overview: {
      title: 'Helpful Buttons at the Bottom',
      text: 'Extra tools at the bottom to share, print, replay this guide, or reach us.',
    },
    qr: {
      title: 'Share QR Code',
      text: 'Shows a QR code others can scan to open this page.',
    },
    print: {
      title: 'Print Directory',
      text: 'Downloads a printable PDF of the listed resources.',
    },
    tutorial: {
      title: 'Tutorial',
      text: 'Tap anytime to replay this guide.',
    },
    contact: {
      title: 'Contact Us',
      text: 'Email us to suggest a resource or report a correction.',
    },
  },
  es: {
    overview: {
      title: 'Botones útiles al final',
      text: 'Herramientas al final para compartir, imprimir, repetir esta guía o contactarnos.',
    },
    qr: {
      title: 'Compartir código QR',
      text: 'Muestra un código QR para que otros abran esta página.',
    },
    print: {
      title: 'Imprimir directorio',
      text: 'Descarga un PDF imprimible de los recursos mostrados.',
    },
    tutorial: {
      title: 'Tutorial',
      text: 'Toque en cualquier momento para volver a ver esta guía.',
    },
    contact: {
      title: 'Contáctenos',
      text: 'Escríbanos para sugerir un recurso o reportar un cambio.',
    },
  },
}

const CARD_BUBBLES: Record<
  Language,
  Record<CardTourStage, { title: string; text: string }>
> = {
  en: {
    overview: {
      title: "What's Inside Each Card",
      text: "Here's an example card with an organization's info. Tap Next to see each part.",
    },
    share: {
      title: 'Share Button',
      text: 'Send this contact by text, WhatsApp, or email—or copy it on a computer.',
    },
    name: {
      title: 'Organization Name',
      text: 'The name of the organization or program.',
    },
    categories: {
      title: 'Category Tags',
      text: 'Types of help offered. Tap a tag to filter by that category.',
    },
    phone: {
      title: 'Phone Number',
      text: 'Tap to open your phone app ready to call.',
    },
    address: {
      title: 'Address',
      text: 'Tap to open Google Maps for directions.',
    },
    website: {
      title: 'Website',
      text: 'Tap to open their website in a new tab.',
    },
    email: {
      title: 'Email',
      text: 'Tap to open your email app ready to write.',
    },
    notes: {
      title: 'Notes',
      text: 'Extra details like hours, days open, or what to bring.',
    },
  },
  es: {
    overview: {
      title: 'Qué contiene cada tarjeta',
      text: 'Esta es una tarjeta de ejemplo. Toque Siguiente para ver cada parte.',
    },
    share: {
      title: 'Botón de compartir',
      text: 'Envíe este contacto por texto, WhatsApp o correo, o cópielo en su computadora.',
    },
    name: {
      title: 'Nombre de la organización',
      text: 'El nombre de la organización o programa.',
    },
    categories: {
      title: 'Etiquetas de categoría',
      text: 'Tipos de ayuda. Toque una etiqueta para filtrar esa categoría.',
    },
    phone: {
      title: 'Teléfono',
      text: 'Toque para abrir su teléfono listo para llamar.',
    },
    address: {
      title: 'Dirección',
      text: 'Toque para abrir Google Maps y ver cómo llegar.',
    },
    website: {
      title: 'Sitio web',
      text: 'Toque para abrir su sitio web en una nueva pestaña.',
    },
    email: {
      title: 'Correo electrónico',
      text: 'Toque para abrir su correo listo para escribir.',
    },
    notes: {
      title: 'Notas',
      text: 'Detalles útiles como horarios, días de atención o qué llevar.',
    },
  },
}

interface TutorialOverlayProps {
  isOpen: boolean
  language: Language
  query?: string
  selectedCategory?: string | null
  selectedLocation?: string | null
  isCategoryMenuOpen?: boolean
  isLocationMenuOpen?: boolean
  defaultCategory?: string
  resultsCount?: number
  onSelectLanguage: (language: Language) => void
  onTrySearch?: (sampleQuery: string) => void
  onSelectCategory?: (category: string | null) => void
  onSelectLocation?: (location: string | null) => void
  onResetDemoFilters?: () => void
  onCardTourStageChange?: (stage: CardTourStage | null) => void
  onRegisterCardAdvance?: (fn: (() => void) | null) => void
  onFooterTourStageChange?: (stage: FooterTourStage | null) => void
  onRegisterFooterAdvance?: (fn: (() => void) | null) => void
  onStepChange?: (stepIndex: number) => void
  onComplete: () => void
}

const TOTAL_STEPS = 10

const COPY: Record<
  Language,
  {
    stepOf: (current: number, total: number) => string
    skip: string
    back: string
    next: string
    start: string
    done: string
    closeAria: string
    remoteLabel: string
    step1Title: string
    step2Title: string
    step2Prompt: string
    defaultSampleWord: string
    step2SuccessTitle: string
    step2SuccessBody: (term: string) => string
    clearTryLabel: string
    step3Title: string
    step3Prompt: string
    step3SuccessTitle: string
    step3SuccessBody: string
    step4Title: string
    step4Prompt: string
    step4SuccessTitle: string
    step4SuccessBody: (category: string) => string
    tryAnotherCategory: string
    step5Title: string
    step5Prompt: string
    step5SuccessTitle: string
    step5SuccessBody: string
    step6Title: string
    step6Prompt: string
    step6SuccessTitle: string
    step6SuccessBody: (location: string) => string
    tryAnotherLocation: string
    step7Title: string
    step7Prompt: string
    step7SuccessTitle: string
    step7SuccessBody: string
    step8Title: string
    cardPartOf: (current: number, total: number) => string
    footerPartOf: (current: number, total: number) => string
    step10Title: string
    step10Body: string
  }
> = {
  en: {
    stepOf: (current, total) => `Step ${current} of ${total}`,
    skip: 'Skip',
    back: 'Back',
    next: 'Next',
    start: 'Try It Out',
    done: "I'm Ready!",
    closeAria: 'Close tutorial',
    remoteLabel: 'Phone & Online (All Areas)',
    step1Title: 'Choose Language / Elija su idioma',
    step2Title: 'Try Searching',
    step2Prompt:
      'Tap the search box above and type "food" or "rent".',
    defaultSampleWord: 'food',
    step2SuccessTitle: 'Look at the Results Above!',
    step2SuccessBody: (term) =>
      `Searching "${term}" updated the count and brought matching places to the top.`,
    clearTryLabel: 'Try another word',
    step3Title: 'Clear Your Search',
    step3Prompt:
      'Tap the "×" button inside the search box above to clear your search and see all resources again.',
    step3SuccessTitle: 'All Resources Are Back!',
    step3SuccessBody:
      'Nice! Clearing the search brought the full list back above.',
    step4Title: 'Pick a Category',
    step4Prompt:
      'Tap "All Categories" above and choose any type of help (like Food or Bills).',
    step4SuccessTitle: 'Look at the Filtered List!',
    step4SuccessBody: (category) =>
      `Now only "${category}" places are showing above.`,
    tryAnotherCategory: 'Try another category',
    step5Title: 'Clear the Category',
    step5Prompt:
      'Tap the "×" button on the category menu above to clear the filter and show all categories again.',
    step5SuccessTitle: 'Category Cleared!',
    step5SuccessBody:
      'Great! All categories are showing again above.',
    step6Title: 'Pick a City',
    step6Prompt:
      'Tap "All Locations" above and choose a city (like Rogers) or Phone & Online.',
    step6SuccessTitle: 'Filtered by Location!',
    step6SuccessBody: (location) =>
      `Now only places in "${location}" are showing above.`,
    tryAnotherLocation: 'Try another city',
    step7Title: 'Clear the Location',
    step7Prompt:
      'Tap the "×" button on the location menu above to see all cities again.',
    step7SuccessTitle: 'You Got It!',
    step7SuccessBody:
      'All cities are back! Next, let’s look at what each organization card shows.',
    step8Title: 'Inside Each Card',
    cardPartOf: (current, total) => `Card ${current} of ${total}`,
    footerPartOf: (current, total) => `Button ${current} of ${total}`,
    step10Title: "You're All Set!",
    step10Body:
      "You're ready to search, filter, and use every card. Replay anytime with the Tutorial button at the bottom.",
  },
  es: {
    stepOf: (current, total) => `Paso ${current} de ${total}`,
    skip: 'Omitir',
    back: 'Atrás',
    next: 'Siguiente',
    start: 'Probar ahora',
    done: '¡Estoy listo!',
    closeAria: 'Cerrar tutorial',
    remoteLabel: 'Teléfono y en línea (Todas las áreas)',
    step1Title: 'Elija su idioma / Choose Language',
    step2Title: 'Pruebe la búsqueda',
    step2Prompt:
      'Toque el cuadro de búsqueda arriba y escriba "comida" o "renta".',
    defaultSampleWord: 'comida',
    step2SuccessTitle: '¡Vea los resultados arriba!',
    step2SuccessBody: (term) =>
      `Al buscar "${term}", el total cambió y aparecieron arriba los lugares que coinciden.`,
    clearTryLabel: 'Probar otra palabra',
    step3Title: 'Borre su búsqueda',
    step3Prompt:
      'Toque el botón "×" dentro del cuadro de búsqueda arriba para borrar su búsqueda y ver todos los recursos de nuevo.',
    step3SuccessTitle: '¡Todos los recursos regresaron!',
    step3SuccessBody:
      '¡Muy bien! Al borrar la búsqueda volvió a aparecer toda la lista arriba.',
    step4Title: 'Elija una categoría',
    step4Prompt:
      'Toque "Todas las categorías" arriba y elija cualquier tipo de ayuda (como Alimentos o Recibos).',
    step4SuccessTitle: '¡Vea la lista filtrada!',
    step4SuccessBody: (category) =>
      `Ahora solo aparecen lugares de "${category}" arriba.`,
    tryAnotherCategory: 'Probar otra categoría',
    step5Title: 'Borre la categoría',
    step5Prompt:
      'Toque el botón "×" en el menú de categorías arriba para quitar el filtro y ver todas las categorías de nuevo.',
    step5SuccessTitle: '¡Categoría borrada!',
    step5SuccessBody:
      '¡Excelente! Todas las categorías aparecen de nuevo arriba.',
    step6Title: 'Elija una ciudad',
    step6Prompt:
      'Toque "Todas las ubicaciones" arriba y elija una ciudad (como Rogers) o Teléfono y en línea.',
    step6SuccessTitle: '¡Filtrado por ubicación!',
    step6SuccessBody: (location) =>
      `Ahora solo aparecen lugares en "${location}" arriba.`,
    tryAnotherLocation: 'Probar otra ciudad',
    step7Title: 'Borre la ubicación',
    step7Prompt:
      'Toque el botón "×" en el menú de ubicación arriba para ver todas las ciudades de nuevo.',
    step7SuccessTitle: '¡Lo logró!',
    step7SuccessBody:
      '¡Todas las ciudades están de vuelta! Ahora veamos qué muestra cada tarjeta.',
    step8Title: 'Detalles de cada tarjeta',
    cardPartOf: (current, total) => `Tarjeta ${current} de ${total}`,
    footerPartOf: (current, total) => `Botón ${current} de ${total}`,
    step10Title: '¡Todo listo!',
    step10Body:
      'Ya puede buscar, filtrar y usar cada tarjeta. Repita esta guía cuando quiera con el botón Tutorial al final.',
  },
}

export function TutorialOverlay({
  isOpen,
  language,
  query = '',
  selectedCategory = null,
  selectedLocation = null,
  isCategoryMenuOpen = false,
  isLocationMenuOpen = false,
  defaultCategory = 'Food Pantries & Meals',
  resultsCount = 0,
  onSelectLanguage,
  onTrySearch,
  onSelectCategory,
  onSelectLocation,
  onResetDemoFilters,
  onCardTourStageChange,
  onRegisterCardAdvance,
  onFooterTourStageChange,
  onRegisterFooterAdvance,
  onStepChange,
  onComplete,
}: TutorialOverlayProps) {
  const [stepIndex, setStepIndex] = useState(0)
  const [cardPartIndex, setCardPartIndex] = useState(0)
  const [footerPartIndex, setFooterPartIndex] = useState(0)
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null)
  const [accentRect, setAccentRect] = useState<SpotlightRect | null>(null)
  const [isScrollingToTarget, setIsScrollingToTarget] = useState(false)
  const [viewport, setViewport] = useState({ width: 0, height: 0 })
  const titleId = useId()

  const copy = COPY[language] ?? COPY.en
  const isStep1 = stepIndex === 0
  const isStep2 = stepIndex === 1
  const isStep3 = stepIndex === 2
  const isStep4 = stepIndex === 3
  const isStep5 = stepIndex === 4
  const isStep6 = stepIndex === 5
  const isStep7 = stepIndex === 6
  const isStep8 = stepIndex === 7
  const isStep9 = stepIndex === 8
  const isStep10 = stepIndex === 9
  const activeCardStage = CARD_WALKTHROUGH[cardPartIndex]
  const activeCardBubble = (CARD_BUBBLES[language] ?? CARD_BUBBLES.en)[activeCardStage]
  const activeFooterStage = FOOTER_WALKTHROUGH[footerPartIndex]
  const activeFooterBubble = (FOOTER_BUBBLES[language] ?? FOOTER_BUBBLES.en)[activeFooterStage]
  const isLastStep = isStep10
  const isCenteredModal = isStep1 || isStep10

  // Report active tutorial step to parent so dropdowns can highlight sample options
  useEffect(() => {
    onStepChange?.(isOpen ? stepIndex : -1)
  }, [isOpen, stepIndex, onStepChange])

  // Mount the temporary sample card on the page only during Step 8
  useEffect(() => {
    onCardTourStageChange?.(isOpen && isStep8 ? activeCardStage : null)
  }, [isOpen, isStep8, activeCardStage, onCardTourStageChange])

  // Sync highlighted footer button during Step 9
  useEffect(() => {
    onFooterTourStageChange?.(isOpen && isStep9 ? activeFooterStage : null)
  }, [isOpen, isStep9, activeFooterStage, onFooterTourStageChange])

  // Allow tapping/clicking the highlighted card element to advance to the next part (or to Step 9 from Notes)
  useEffect(() => {
    if (!isOpen || !isStep8) {
      onRegisterCardAdvance?.(null)
      return
    }
    onRegisterCardAdvance?.(() => {
      if (cardPartIndex < CARD_WALKTHROUGH.length - 1) {
        setCardPartIndex((prev) => prev + 1)
      } else {
        onCardTourStageChange?.(null)
        setFooterPartIndex(0)
        onFooterTourStageChange?.('overview')
        setStepIndex(8)
      }
    })
    return () => onRegisterCardAdvance?.(null)
  }, [
    isOpen,
    isStep8,
    cardPartIndex,
    onRegisterCardAdvance,
    onCardTourStageChange,
    onFooterTourStageChange,
  ])

  // Allow tapping/clicking the highlighted footer button to advance to the next button (or to Step 10 from Contact Us)
  useEffect(() => {
    if (!isOpen || !isStep9) {
      onRegisterFooterAdvance?.(null)
      return
    }
    onRegisterFooterAdvance?.(() => {
      if (footerPartIndex < FOOTER_WALKTHROUGH.length - 1) {
        setFooterPartIndex((prev) => prev + 1)
      } else {
        onFooterTourStageChange?.(null)
        setStepIndex(9)
      }
    })
    return () => onRegisterFooterAdvance?.(null)
  }, [isOpen, isStep9, footerPartIndex, onRegisterFooterAdvance, onFooterTourStageChange])

  const normalizedQuery = (query ?? '').trim().toLowerCase()
  const step2Done =
    isStep2 && PRACTICE_WORDS.has(normalizedQuery) && resultsCount > 0
  const step3Done = isStep3 && normalizedQuery.length === 0
  const step4Done = isStep4 && Boolean(selectedCategory) && resultsCount > 0
  const step5Done = isStep5 && !selectedCategory
  const step6Done = isStep6 && Boolean(selectedLocation) && resultsCount > 0
  const step7Done = isStep7 && !selectedLocation
  const isHighlightingDropdownOption =
    (isStep4 && !step4Done && isCategoryMenuOpen) ||
    (isStep6 && !step6Done && isLocationMenuOpen)

  const isStepCompleted =
    step2Done || step3Done || step4Done || step5Done || step6Done || step7Done

  const measureTarget = useCallback(() => {
    const vw = window.visualViewport?.width ?? window.innerWidth
    const vh = window.visualViewport?.height ?? window.innerHeight
    setViewport({ width: vw, height: vh })

    if (stepIndex === 0 || stepIndex === 9) {
      setSpotlightRect(null)
      setAccentRect(null)
      return
    }

    const measureBox = (selector: string, pad = 6): SpotlightRect | null => {
      const el = document.querySelector<HTMLElement>(selector)
      if (!el) return null
      const rect = el.getBoundingClientRect()
      return {
        top: Math.max(4, rect.top - pad),
        left: Math.max(4, rect.left - pad),
        width: Math.min(vw - 8, rect.width + pad * 2),
        height: Math.min(vh - 8, rect.height + pad * 2),
      }
    }

    const measureResultsAndCard = () => {
      const countEl = document.querySelector<HTMLElement>('[data-tour="results-count"]')
      const cardEl = document.querySelector<HTMLElement>('[data-tour="first-card"]')
      if (countEl && cardEl) {
        const cRect = cardEl.getBoundingClientRect()
        const rRect = countEl.getBoundingClientRect()
        const pad = 8
        const top = Math.max(4, Math.min(rRect.top, cRect.top) - pad)
        const left = Math.max(4, Math.min(rRect.left, cRect.left) - pad)
        const right = Math.min(vw - 4, Math.max(rRect.right, cRect.right) + pad)
        const bottom = Math.min(vh - 4, Math.max(rRect.bottom, cRect.bottom) + pad)
        setSpotlightRect({
          top,
          left,
          width: Math.max(0, right - left),
          height: Math.max(0, bottom - top),
        })
        setAccentRect({
          top: Math.max(4, rRect.top - 4),
          left: Math.max(4, rRect.left - 6),
          width: Math.min(vw - 8, rRect.width + 12),
          height: rRect.height + 8,
        })
        return true
      }
      return false
    }

    const measureCountOnly = () => {
      const countEl = document.querySelector<HTMLElement>('[data-tour="results-count"]')
      if (!countEl) return false
      const rRect = countEl.getBoundingClientRect()
      const pad = 8
      setSpotlightRect({
        top: Math.max(4, rRect.top - pad),
        left: Math.max(4, rRect.left - pad),
        width: Math.min(vw - 8, rRect.width + pad * 2),
        height: rRect.height + pad * 2,
      })
      setAccentRect({
        top: Math.max(4, rRect.top - 4),
        left: Math.max(4, rRect.left - 6),
        width: Math.min(vw - 8, rRect.width + 12),
        height: rRect.height + 8,
      })
      return true
    }

    const measureBoxWithClearAccent = (boxSelector: string, clearSelector: string) => {
      setSpotlightRect(measureBox(boxSelector, 6))
      const clearBtn = document.querySelector<HTMLElement>(clearSelector)
      if (clearBtn) {
        const bRect = clearBtn.getBoundingClientRect()
        setAccentRect({
          top: Math.max(4, bRect.top - 4),
          left: Math.max(4, bRect.left - 4),
          width: bRect.width + 8,
          height: bRect.height + 8,
        })
      } else {
        setAccentRect(null)
      }
    }

    if (stepIndex === 1) {
      if (step2Done && measureResultsAndCard()) return
      setAccentRect(null)
      setSpotlightRect(measureBox('[data-tour="search"]', 6))
      return
    }

    if (stepIndex === 2) {
      if (step3Done && measureCountOnly()) return
      measureBoxWithClearAccent('[data-tour="search"]', '[data-tour="clear-search"]')
      return
    }

    if (stepIndex === 3) {
      if (step4Done && measureResultsAndCard()) return
      setAccentRect(null)
      if (isCategoryMenuOpen) {
        const optionRect = measureBox('[data-tour="tutorial-category-option"]', 4)
        if (optionRect) {
          setSpotlightRect(optionRect)
          return
        }
      }
      setSpotlightRect(measureBox('[data-tour="category-filter"]', 6))
      return
    }

    if (stepIndex === 4) {
      if (step5Done && measureCountOnly()) return
      measureBoxWithClearAccent('[data-tour="category-filter"]', '[data-tour="clear-category"]')
      return
    }

    if (stepIndex === 5) {
      if (step6Done && measureResultsAndCard()) return
      setAccentRect(null)
      if (isLocationMenuOpen) {
        const optionRect = measureBox('[data-tour="tutorial-location-option"]', 4)
        if (optionRect) {
          setSpotlightRect(optionRect)
          return
        }
      }
      setSpotlightRect(measureBox('[data-tour="location-filter"]', 6))
      return
    }

    if (stepIndex === 6) {
      if (step7Done && measureCountOnly()) return
      measureBoxWithClearAccent('[data-tour="location-filter"]', '[data-tour="clear-location"]')
      return
    }

    if (stepIndex === 7) {
      setAccentRect(null)
      if (activeCardStage === 'overview') {
        setSpotlightRect(measureBox('[data-tour="sample-card"]', 8))
      } else {
        setSpotlightRect(
          measureBox(
            `[data-tour="sample-card"] [data-tour-part="${activeCardStage}"]`,
            6,
          ),
        )
      }
      return
    }

    if (stepIndex === 8) {
      setSpotlightRect(measureBox('[data-tour="footer-actions"]', 10))
      if (activeFooterStage !== 'overview') {
        const footerEl = document.querySelector<HTMLElement>(
          `[data-tour="footer-actions"] [data-tour-footer="${activeFooterStage}"]`,
        )
        if (footerEl) {
          const fRect = footerEl.getBoundingClientRect()
          setAccentRect({
            top: Math.max(4, fRect.top - 4),
            left: Math.max(4, fRect.left - 4),
            width: Math.min(vw - 8, fRect.width + 8),
            height: fRect.height + 8,
          })
          return
        }
      }
      setAccentRect(null)
    }
  }, [
    stepIndex,
    step2Done,
    step3Done,
    step4Done,
    step5Done,
    step6Done,
    step7Done,
    isCategoryMenuOpen,
    isLocationMenuOpen,
    activeCardStage,
    activeFooterStage,
  ])

  // Auto-dismiss mobile keyboard once the user finishes typing a practice word on Step 2
  useEffect(() => {
    if (!isOpen || !step2Done) return
    const input = document.querySelector<HTMLInputElement>('[data-tour="search"] input')
    if (input && document.activeElement === input) {
      input.blur()
    }
  }, [isOpen, step2Done])

  // First scroll smoothly to the target area, then measure and highlight it
  useEffect(() => {
    if (!isOpen) return

    let selector: string | null = null

    if (isStep2) {
      selector = step2Done ? '[data-tour="results-count"]' : '[data-tour="search"]'
    } else if (isStep3) {
      selector = step3Done ? '[data-tour="results-count"]' : '[data-tour="search"]'
    } else if (isStep4) {
      selector = step4Done ? '[data-tour="results-count"]' : '[data-tour="category-filter"]'
    } else if (isStep5) {
      selector = step5Done ? '[data-tour="results-count"]' : '[data-tour="category-filter"]'
    } else if (isStep6) {
      selector = step6Done ? '[data-tour="results-count"]' : '[data-tour="location-filter"]'
    } else if (isStep7) {
      selector = step7Done ? '[data-tour="results-count"]' : '[data-tour="location-filter"]'
    } else if (isStep8) {
      selector =
        activeCardStage === 'overview'
          ? '[data-tour="sample-card"]'
          : `[data-tour="sample-card"] [data-tour-part="${activeCardStage}"]`
    } else if (isStep9) {
      selector = '[data-tour="footer-actions"]'
    }

    let cancelled = false
    let settled = false
    let liveListenersAttached = false
    let idleTimer: ReturnType<typeof setTimeout> | undefined
    let maxTimer: ReturnType<typeof setTimeout> | undefined

    const attachLiveListeners = () => {
      if (liveListenersAttached || cancelled) return
      liveListenersAttached = true
      window.addEventListener('resize', measureTarget)
      window.addEventListener('scroll', measureTarget, true)
      window.visualViewport?.addEventListener('resize', measureTarget)
    }

    const onScrollTick = () => {
      if (idleTimer) clearTimeout(idleTimer)
      idleTimer = setTimeout(finishScroll, 110)
    }

    const finishScroll = () => {
      if (settled || cancelled) return
      settled = true
      if (idleTimer) clearTimeout(idleTimer)
      if (maxTimer) clearTimeout(maxTimer)
      window.removeEventListener('scroll', onScrollTick, true)
      window.removeEventListener('scrollend', finishScroll)
      measureTarget()
      setIsScrollingToTarget(false)
      attachLiveListeners()
    }

    const getTargetScrollY = (): number | null => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      )
      if (isStep9) {
        return maxScroll
      }
      if (!selector) {
        return 0
      }
      const el = document.querySelector<HTMLElement>(selector)
      if (!el) return null
      const rect = el.getBoundingClientRect()
      const elTopInDoc = rect.top + window.scrollY
      const isSmall = window.innerWidth < 640
      const isShort = window.innerHeight < 700
      const topOffset =
        isStep8 && activeCardStage !== 'overview'
          ? isSmall || isShort
            ? 24
            : 88
          : isSmall || isShort
            ? 14
            : 48
      return Math.min(maxScroll, Math.max(0, elTopInDoc - topOffset))
    }

    const raf = requestAnimationFrame(() => {
      if (cancelled) return
      const targetY = getTargetScrollY()

      if (isCenteredModal) {
        if (targetY !== null && Math.abs(window.scrollY - targetY) > 8) {
          window.scrollTo(0, targetY)
        }
        finishScroll()
        return
      }

      if (targetY !== null && Math.abs(window.scrollY - targetY) > 8) {
        setIsScrollingToTarget(true)
        window.addEventListener('scroll', onScrollTick, true)
        window.addEventListener('scrollend', finishScroll, { once: true })
        window.scrollTo({ top: targetY, behavior: 'smooth' })
        idleTimer = setTimeout(finishScroll, 180)
        maxTimer = setTimeout(finishScroll, 550)
      } else {
        finishScroll()
      }
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      if (idleTimer) clearTimeout(idleTimer)
      if (maxTimer) clearTimeout(maxTimer)
      window.removeEventListener('scroll', onScrollTick, true)
      window.removeEventListener('scrollend', finishScroll)
      if (liveListenersAttached) {
        window.removeEventListener('resize', measureTarget)
        window.removeEventListener('scroll', measureTarget, true)
        window.visualViewport?.removeEventListener('resize', measureTarget)
      }
    }
  }, [
    isOpen,
    isCenteredModal,
    isStep2,
    isStep3,
    isStep4,
    isStep5,
    isStep6,
    isStep7,
    isStep8,
    isStep9,
    activeCardStage,
    activeFooterStage,
    step2Done,
    step3Done,
    step4Done,
    step5Done,
    step6Done,
    step7Done,
    isCategoryMenuOpen,
    isLocationMenuOpen,
    measureTarget,
  ])

  const handleFinish = useCallback(
    (scrollToTop = false) => {
      setStepIndex(0)
      setCardPartIndex(0)
      setFooterPartIndex(0)
      onCardTourStageChange?.(null)
      onFooterTourStageChange?.(null)
      onResetDemoFilters?.()
      onComplete()
      if (scrollToTop) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [onCardTourStageChange, onFooterTourStageChange, onResetDemoFilters, onComplete],
  )

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleFinish(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, handleFinish])

  if (!isOpen) return null

  const handleBack = () => {
    if (isStep10) {
      const lastFooterIdx = FOOTER_WALKTHROUGH.length - 1
      setFooterPartIndex(lastFooterIdx)
      onFooterTourStageChange?.(FOOTER_WALKTHROUGH[lastFooterIdx])
      setStepIndex(8)
      return
    }
    if (isStep9) {
      if (footerPartIndex > 0) {
        setFooterPartIndex((prev) => prev - 1)
        return
      }
      onFooterTourStageChange?.(null)
      const lastCardIdx = CARD_WALKTHROUGH.length - 1
      setCardPartIndex(lastCardIdx)
      onCardTourStageChange?.(CARD_WALKTHROUGH[lastCardIdx])
      setStepIndex(7)
      return
    }
    if (isStep8) {
      if (cardPartIndex > 0) {
        setCardPartIndex((prev) => prev - 1)
        return
      }
      onCardTourStageChange?.(null)
    }
    if (stepIndex === 1) {
      onResetDemoFilters?.()
    } else if (stepIndex === 3) {
      onSelectCategory?.(null)
    } else if (stepIndex === 5) {
      onSelectLocation?.(null)
    }
    setStepIndex((prev) => Math.max(0, prev - 1))
  }

  const handleNext = () => {
    if (isStep1) {
      onResetDemoFilters?.()
      setStepIndex(1)
    } else if (isStep2) {
      if (!normalizedQuery) {
        onTrySearch?.(copy.defaultSampleWord)
      }
      setStepIndex(2)
    } else if (isStep3) {
      if (normalizedQuery) {
        onTrySearch?.('')
      }
      onSelectCategory?.(null)
      setStepIndex(3)
    } else if (isStep4) {
      if (!selectedCategory) {
        onSelectCategory?.(defaultCategory)
      }
      setStepIndex(4)
    } else if (isStep5) {
      if (selectedCategory) {
        onSelectCategory?.(null)
      }
      onSelectLocation?.(null)
      setStepIndex(5)
    } else if (isStep6) {
      if (!selectedLocation) {
        onSelectLocation?.('Rogers')
      }
      setStepIndex(6)
    } else if (isStep7) {
      if (selectedLocation) {
        onSelectLocation?.(null)
      }
      setCardPartIndex(0)
      onCardTourStageChange?.('overview')
      setStepIndex(7)
    } else if (isStep8) {
      if (cardPartIndex < CARD_WALKTHROUGH.length - 1) {
        setCardPartIndex((prev) => prev + 1)
      } else {
        onCardTourStageChange?.(null)
        setFooterPartIndex(0)
        onFooterTourStageChange?.('overview')
        setStepIndex(8)
      }
    } else if (isStep9) {
      if (footerPartIndex < FOOTER_WALKTHROUGH.length - 1) {
        setFooterPartIndex((prev) => prev + 1)
      } else {
        onFooterTourStageChange?.(null)
        setStepIndex(9)
      }
    } else {
      handleFinish(true)
    }
  }

  // Card positioning: centered on Step 1 & Step 10; above footer on Step 9; smart non-overlapping placement on desktop & short viewports
  const isMobile = viewport.width > 0 && viewport.width < 640
  const isShortViewport = viewport.height > 0 && viewport.height < 680
  const cardStyle: React.CSSProperties = {}

  if (isCenteredModal || !spotlightRect) {
    cardStyle.top = '50%'
    cardStyle.left = '50%'
    cardStyle.transform = 'translate(-50%, -50%)'
  } else if (isStep9) {
    const anchor = accentRect ?? spotlightRect
    const bottomDistance = Math.max(16, viewport.height - spotlightRect.top + 18)
    cardStyle.bottom = `${Math.min(bottomDistance, Math.max(16, viewport.height - 240))}px`
    if (isMobile) {
      cardStyle.left = '16px'
      cardStyle.right = '16px'
    } else {
      const cardWidth = Math.min(440, viewport.width - 32)
      const idealLeft = anchor.left + anchor.width / 2 - cardWidth / 2
      const clampedLeft = Math.max(16, Math.min(idealLeft, viewport.width - cardWidth - 16))
      cardStyle.width = `${cardWidth}px`
      cardStyle.left = `${clampedLeft}px`
    }
  } else if (isMobile) {
    cardStyle.left = '16px'
    cardStyle.right = '16px'
    if (isStep2 && !step2Done) {
      cardStyle.top = `${spotlightRect.top + spotlightRect.height + 14}px`
    } else {
      cardStyle.bottom = '16px'
    }
  } else {
    const spaceBelow =
      viewport.height - (spotlightRect.top + spotlightRect.height) - 24
    const spaceAbove = spotlightRect.top - 24
    const rightSpace = viewport.width - (spotlightRect.left + spotlightRect.width)
    const leftSpace = spotlightRect.left

    if ((isStep8 || spaceBelow < 260) && rightSpace >= 320) {
      // Place cleanly beside the highlighted card on the right so it never overlaps
      const cardWidth = Math.min(400, rightSpace - 36)
      cardStyle.width = `${cardWidth}px`
      cardStyle.left = `${spotlightRect.left + spotlightRect.width + 20}px`
      cardStyle.top = `${Math.max(
        16,
        Math.min(spotlightRect.top, Math.max(16, viewport.height - 280)),
      )}px`
    } else if (spaceBelow < 260 && leftSpace >= 320) {
      // Place cleanly to the left of the highlighted element
      const cardWidth = Math.min(400, leftSpace - 36)
      cardStyle.width = `${cardWidth}px`
      cardStyle.left = `${Math.max(16, spotlightRect.left - cardWidth - 20)}px`
      cardStyle.top = `${Math.max(
        16,
        Math.min(spotlightRect.top, Math.max(16, viewport.height - 280)),
      )}px`
    } else if (spaceBelow < 240 && spaceAbove >= 220) {
      // Place cleanly above the highlighted element
      const cardWidth = Math.min(440, viewport.width - 32)
      const idealLeft = spotlightRect.left + spotlightRect.width / 2 - cardWidth / 2
      const clampedLeft = Math.max(16, Math.min(idealLeft, viewport.width - cardWidth - 16))
      cardStyle.width = `${cardWidth}px`
      cardStyle.left = `${clampedLeft}px`
      cardStyle.bottom = `${viewport.height - spotlightRect.top + 16}px`
    } else {
      const cardWidth = Math.min(440, viewport.width - 32)
      const idealLeft = spotlightRect.left + spotlightRect.width / 2 - cardWidth / 2
      const clampedLeft = Math.max(16, Math.min(idealLeft, viewport.width - cardWidth - 16))
      cardStyle.width = `${cardWidth}px`
      cardStyle.left = `${clampedLeft}px`
      if (spaceBelow >= 240) {
        cardStyle.top = `${spotlightRect.top + spotlightRect.height + 16}px`
      } else {
        cardStyle.bottom = '16px'
      }
    }
  }

  const getStepTitle = () => {
    if (isStep1) return copy.step1Title
    if (isStep2) return step2Done ? copy.step2SuccessTitle : copy.step2Title
    if (isStep3) return step3Done ? copy.step3SuccessTitle : copy.step3Title
    if (isStep4) return step4Done ? copy.step4SuccessTitle : copy.step4Title
    if (isStep5) return step5Done ? copy.step5SuccessTitle : copy.step5Title
    if (isStep6) return step6Done ? copy.step6SuccessTitle : copy.step6Title
    if (isStep7) return step7Done ? copy.step7SuccessTitle : copy.step7Title
    if (isStep8) return activeCardBubble.title
    if (isStep9) return activeFooterBubble.title
    return copy.step10Title
  }

  const displayLocation =
    selectedLocation === REMOTE_LOCATION_KEY
      ? copy.remoteLabel
      : selectedLocation || ''

  return (
    <div
      role="dialog"
      aria-modal={isCenteredModal ? true : undefined}
      aria-labelledby={titleId}
      className={`pointer-events-none fixed inset-0 text-slate-900 ${
        isHighlightingDropdownOption || isCenteredModal ? 'z-40' : 'z-20'
      }`}
    >
      {/* Backdrop: light dim while scrolling; full dim on centered modals; 4-sided pass-through frame once settled */}
      {isScrollingToTarget && !isCenteredModal ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 bg-slate-900/25 transition-opacity duration-150"
        />
      ) : isCenteredModal || !spotlightRect ? (
        <div
          aria-hidden="true"
          className="pointer-events-auto fixed inset-0 z-40 bg-slate-900/70 backdrop-blur-[1px]"
        />
      ) : (
        <>
          <div
            aria-hidden="true"
            style={{ top: 0, left: 0, right: 0, height: `${spotlightRect.top}px` }}
            className={`pointer-events-auto fixed bg-slate-900/60 ${
              isHighlightingDropdownOption ? 'z-40' : 'z-20'
            }`}
          />
          <div
            aria-hidden="true"
            style={{
              top: `${spotlightRect.top}px`,
              left: 0,
              width: `${spotlightRect.left}px`,
              height: `${spotlightRect.height}px`,
            }}
            className={`pointer-events-auto fixed bg-slate-900/60 ${
              isHighlightingDropdownOption ? 'z-40' : 'z-20'
            }`}
          />
          <div
            aria-hidden="true"
            style={{
              top: `${spotlightRect.top}px`,
              left: `${spotlightRect.left + spotlightRect.width}px`,
              right: 0,
              height: `${spotlightRect.height}px`,
            }}
            className={`pointer-events-auto fixed bg-slate-900/60 ${
              isHighlightingDropdownOption ? 'z-40' : 'z-20'
            }`}
          />
          <div
            aria-hidden="true"
            style={{
              top: `${spotlightRect.top + spotlightRect.height}px`,
              left: 0,
              right: 0,
              bottom: 0,
            }}
            className={`pointer-events-none fixed bg-slate-900/35 ${
              isHighlightingDropdownOption ? 'z-40' : 'z-20'
            }`}
          />
        </>
      )}

      {/* Pulsing highlight ring around active element (shown only after scroll settles) */}
      {!isScrollingToTarget && spotlightRect && (
        <div
          aria-hidden="true"
          style={{
            top: `${spotlightRect.top}px`,
            left: `${spotlightRect.left}px`,
            width: `${spotlightRect.width}px`,
            height: `${spotlightRect.height}px`,
          }}
          className={`tutorial-ring pointer-events-none fixed rounded-[14px] ${
            isHighlightingDropdownOption ? 'z-40' : 'z-20'
          }`}
        />
      )}

      {/* Extra glowy blue highlight directly around the live Results Count or '×' Clear button on the page */}
      {!isScrollingToTarget && accentRect && !isStep8 && !isStep9 && (
        <div
          aria-hidden="true"
          style={{
            top: `${accentRect.top}px`,
            left: `${accentRect.left}px`,
            width: `${accentRect.width}px`,
            height: `${accentRect.height}px`,
          }}
          className="pointer-events-none fixed z-20 rounded-lg bg-sky-400/15 ring-2 ring-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.6)]"
        />
      )}

      {/* Interactive Guide Card / Speech Bubble (z-50) */}
      {(!isScrollingToTarget || isCenteredModal) && (
      <div
        key={
          isStep8
            ? `${stepIndex}-${cardPartIndex}`
            : isStep9
              ? `${stepIndex}-${footerPartIndex}`
              : stepIndex
        }
        style={cardStyle}
        className={`tutorial-card-enter pointer-events-auto fixed z-50 rounded-2xl border-2 bg-white shadow-2xl ${
          isShortViewport && !isCenteredModal
            ? 'max-h-[60dvh] overflow-y-auto p-4'
            : 'p-4 sm:p-5'
        } ${
          isCenteredModal
            ? 'w-[calc(100vw-2rem)] max-w-md border-slate-200'
            : isStep8 || isStep9
              ? 'border-sky-400'
              : 'border-slate-200'
        }`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-900">
            {copy.stepOf(stepIndex + 1, TOTAL_STEPS)}
          </span>
          <button
            type="button"
            onClick={() => handleFinish(false)}
            aria-label={copy.closeAria}
            className="icon-button inline-flex h-8 w-8 min-h-0 min-w-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            <MaterialIcon name="close" className="h-4 w-4" />
          </button>
        </div>

        {/* Title */}
        <h1
          id={titleId}
          className="mt-2 text-lg font-bold text-slate-900 sm:text-xl"
        >
          {getStepTitle()}
        </h1>

        {/* Step 1: Bilingual Language Buttons */}
        {isStep1 && (
          <div
            role="group"
            aria-label="Language / Idioma"
            className="mt-4 grid grid-cols-2 gap-3"
          >
            <button
              type="button"
              onClick={() => onSelectLanguage('en')}
              aria-pressed={language === 'en'}
              className={`min-h-[52px] rounded-xl border-2 px-4 py-3 text-base font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                language === 'en'
                  ? 'border-sky-800 bg-sky-800 text-white shadow-sm'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-sky-700 hover:bg-sky-50'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onSelectLanguage('es')}
              aria-pressed={language === 'es'}
              className={`min-h-[52px] rounded-xl border-2 px-4 py-3 text-base font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                language === 'es'
                  ? 'border-sky-800 bg-sky-800 text-white shadow-sm'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-sky-700 hover:bg-sky-50'
              }`}
            >
              Español
            </button>
          </div>
        )}

        {/* Step 2: Live Interactive Search */}
        {isStep2 && (
          <div className="mt-2">
            {!step2Done ? (
              <p className="text-base leading-relaxed text-slate-700">
                {copy.step2Prompt}
              </p>
            ) : (
              <>
                <p className="text-base leading-relaxed text-slate-700">
                  {copy.step2SuccessBody(query.trim())}
                </p>
                <button
                  type="button"
                  onClick={() => onTrySearch?.('')}
                  className="mt-3 inline-flex min-h-[40px] items-center justify-center rounded-lg text-sm font-bold text-sky-800 underline hover:text-sky-950"
                >
                  {copy.clearTryLabel}
                </button>
              </>
            )}
          </div>
        )}

        {/* Step 3: Live Clear Search */}
        {isStep3 && (
          <div className="mt-2">
            <p className="text-base leading-relaxed text-slate-700">
              {step3Done ? copy.step3SuccessBody : copy.step3Prompt}
            </p>
          </div>
        )}

        {/* Step 4: Live Select Category */}
        {isStep4 && (
          <div className="mt-2">
            {!step4Done ? (
              <p className="text-base leading-relaxed text-slate-700">
                {copy.step4Prompt}
              </p>
            ) : (
              <>
                <p className="text-base leading-relaxed text-slate-700">
                  {copy.step4SuccessBody(selectedCategory || '')}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectCategory?.(null)}
                  className="mt-3 inline-flex min-h-[40px] items-center justify-center rounded-lg text-sm font-bold text-sky-800 underline hover:text-sky-950"
                >
                  {copy.tryAnotherCategory}
                </button>
              </>
            )}
          </div>
        )}

        {/* Step 5: Live Clear Category */}
        {isStep5 && (
          <div className="mt-2">
            <p className="text-base leading-relaxed text-slate-700">
              {step5Done ? copy.step5SuccessBody : copy.step5Prompt}
            </p>
          </div>
        )}

        {/* Step 6: Live Select Location */}
        {isStep6 && (
          <div className="mt-2">
            {!step6Done ? (
              <p className="text-base leading-relaxed text-slate-700">
                {copy.step6Prompt}
              </p>
            ) : (
              <>
                <p className="text-base leading-relaxed text-slate-700">
                  {copy.step6SuccessBody(displayLocation)}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectLocation?.(null)}
                  className="mt-3 inline-flex min-h-[40px] items-center justify-center rounded-lg text-sm font-bold text-sky-800 underline hover:text-sky-950"
                >
                  {copy.tryAnotherLocation}
                </button>
              </>
            )}
          </div>
        )}

        {/* Step 7: Live Clear Location */}
        {isStep7 && (
          <div className="mt-2">
            <p className="text-base leading-relaxed text-slate-700">
              {step7Done ? copy.step7SuccessBody : copy.step7Prompt}
            </p>
          </div>
        )}

        {/* Step 8: Speech bubble explaining the currently highlighted section of the sample card on the page */}
        {isStep8 && (
          <div className="mt-1.5">
            <p className="text-sm leading-snug text-slate-700 sm:text-base">
              {activeCardBubble.text}
            </p>

            {/* Sub-progress bar for Overview + card parts */}
            <div
              aria-hidden="true"
              className="mt-2.5 flex w-full items-center gap-1"
            >
              {CARD_WALKTHROUGH.map((stage, idx) => (
                <span
                  key={stage}
                  className={`h-1.5 flex-1 rounded-full transition-all ${
                    idx === cardPartIndex
                      ? 'bg-sky-600'
                      : idx < cardPartIndex
                        ? 'bg-sky-300'
                        : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
            <p className="mt-1 text-right text-xs font-semibold text-slate-500">
              {copy.cardPartOf(cardPartIndex + 1, CARD_WALKTHROUGH.length)}
            </p>
          </div>
        )}

        {/* Step 9: Speech bubble explaining each miscellaneous button at the bottom of the page */}
        {isStep9 && (
          <div className="mt-1.5">
            <p className="text-sm leading-snug text-slate-700 sm:text-base">
              {activeFooterBubble.text}
            </p>

            {/* Sub-progress bar for Overview + 4 footer buttons */}
            <div
              aria-hidden="true"
              className="mt-2.5 flex w-full items-center gap-1"
            >
              {FOOTER_WALKTHROUGH.map((stage, idx) => (
                <span
                  key={stage}
                  className={`h-1.5 flex-1 rounded-full transition-all ${
                    idx === footerPartIndex
                      ? 'bg-sky-600'
                      : idx < footerPartIndex
                        ? 'bg-sky-300'
                        : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
            <p className="mt-1 text-right text-xs font-semibold text-slate-500">
              {copy.footerPartOf(footerPartIndex + 1, FOOTER_WALKTHROUGH.length)}
            </p>
          </div>
        )}

        {/* Step 10: Final "I'm Ready!" centered modal */}
        {isStep10 && (
          <div className="mt-1.5">
            <p className="text-sm leading-snug text-slate-700 sm:text-base">
              {copy.step10Body}
            </p>
          </div>
        )}

        {/* Step dots */}
        <div
          aria-hidden="true"
          className="mt-3 flex items-center justify-center gap-1.5"
        >
          {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                idx === stepIndex ? 'w-4 bg-sky-800' : 'w-1.5 bg-slate-300'
              }`}
            />
          ))}
        </div>

        {/* Navigation actions */}
        <div className="mt-3.5 flex items-center justify-between gap-2.5">
          {isStep1 ? (
            <button
              type="button"
              onClick={() => handleFinish(false)}
              className="min-h-[40px] rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:text-base"
            >
              {copy.skip}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleBack}
              className="min-h-[40px] rounded-xl border-2 border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:text-base"
            >
              {copy.back}
            </button>
          )}

          <button
            type="button"
            onClick={handleNext}
            className={`min-h-[40px] flex-1 rounded-xl px-4 py-2 text-sm font-bold text-white shadow-sm transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:flex-none sm:text-base ${
              isStepCompleted || isStep10
                ? 'bg-emerald-700 hover:bg-emerald-800'
                : 'bg-sky-800 hover:bg-sky-700'
            }`}
          >
            {isStep1 ? copy.start : isLastStep ? copy.done : copy.next}
          </button>
        </div>
      </div>
      )}
    </div>
  )
}
