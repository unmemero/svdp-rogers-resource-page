import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { Language } from '../types'
import { MaterialIcon } from './MaterialIcon'

export const TUTORIAL_STORAGE_KEY = 'svdp_tutorial_completed'

interface TutorialStep {
  target?: string
  preferBottomAnchor?: boolean
  title: Record<Language, string>
  description?: Record<Language, string>
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    // Always bilingual so anyone immediately recognizes what to tap
    title: {
      en: 'Choose Language / Elija su idioma',
      es: 'Elija su idioma / Choose Language',
    },
  },
  {
    target: '[data-tour="language-toggle"]',
    title: {
      en: 'Change Language Anytime',
      es: 'Cambie el idioma cuando quiera',
    },
    description: {
      en: 'Tap this button at the top anytime to switch between English and Español.',
      es: 'Toque este botón arriba en cualquier momento para cambiar entre Español e English.',
    },
  },
  {
    target: '[data-tour="search"]',
    title: {
      en: 'Search Resources',
      es: 'Buscar recursos',
    },
    description: {
      en: 'Type a word like "food", "rent", "diapers", or a ZIP code. The list below updates right away to show matching places.',
      es: 'Escriba una palabra como "comida", "renta", "pañales" o un código postal. La lista de abajo se actualiza al instante con las opciones que coinciden con lo que busca.',
    },
  },
  {
    target: '[data-tour="category-filter"]',
    title: {
      en: 'Pick a Category',
      es: 'Elija una categoría',
    },
    description: {
      en: 'Tap here to choose the type of help you need (like Food, Bills, or Shelter). Only places offering that help will show.',
      es: 'Toque aquí para elegir el tipo de ayuda que necesita (como Alimentos, Recibos o Refugio). Solo aparecerán los lugares que ofrecen esa ayuda.',
    },
  },
  {
    target: '[data-tour="location-filter"]',
    title: {
      en: 'Pick a City',
      es: 'Elija una ciudad',
    },
    description: {
      en: 'Tap here to see resources in your city, or pick Phone & Online for hotlines that serve all areas.',
      es: 'Toque aquí para ver recursos en su ciudad, o elija Teléfono y en línea para líneas de ayuda para todas las áreas.',
    },
  },
  {
    target: '[data-tour="first-card"]',
    title: {
      en: 'Organization Cards',
      es: 'Tarjetas de organizaciones',
    },
    description: {
      en: 'Each card is a local organization. It shows the name, the types of help it offers, and its contact details.',
      es: 'Cada tarjeta es una organización local. Muestra el nombre, los tipos de ayuda que ofrece y su información de contacto.',
    },
  },
  {
    target: '[data-tour="first-card-contact"]',
    title: {
      en: 'Tap to Call, Map, or Visit',
      es: 'Toque para llamar o ver el mapa',
    },
    description: {
      en: 'Tap a phone number to call, an address to open Google Maps, a website to visit, or an email to write.',
      es: 'Toque el teléfono para llamar, la dirección para abrir Google Maps, el sitio web para visitarlo o el correo para escribir.',
    },
  },
  {
    target: '[data-tour="footer-actions"]',
    preferBottomAnchor: true,
    title: {
      en: 'Share, Print, or Contact Us',
      es: 'Comparta, imprima o contáctenos',
    },
    description: {
      en: 'Use QR Code to share on another phone, Print Directory to download a PDF, Tutorial to replay this guide, or Contact Us to send feedback.',
      es: 'Use Código QR para compartir en otro teléfono, Imprimir Directorio para descargar un PDF, Tutorial para ver esta guía de nuevo, o Contáctenos para enviar comentarios.',
    },
  },
]

const UI_COPY: Record<
  Language,
  {
    stepOf: (current: number, total: number) => string
    skip: string
    back: string
    next: string
    start: string
    done: string
    closeAria: string
  }
> = {
  en: {
    stepOf: (current, total) => `Step ${current} of ${total}`,
    skip: 'Skip',
    back: 'Back',
    next: 'Next',
    start: 'Start Guide',
    done: 'Done',
    closeAria: 'Close tutorial',
  },
  es: {
    stepOf: (current, total) => `Paso ${current} de ${total}`,
    skip: 'Omitir',
    back: 'Atrás',
    next: 'Siguiente',
    start: 'Comenzar guía',
    done: 'Listo',
    closeAria: 'Cerrar tutorial',
  },
}

interface SpotlightRect {
  top: number
  left: number
  width: number
  height: number
}

interface TutorialOverlayProps {
  isOpen: boolean
  language: Language
  onSelectLanguage: (language: Language) => void
  onComplete: () => void
}

export function TutorialOverlay({
  isOpen,
  language,
  onSelectLanguage,
  onComplete,
}: TutorialOverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [stepIndex, setStepIndex] = useState(0)
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null)
  const [viewport, setViewport] = useState({ width: 0, height: 0 })
  const titleId = useId()
  const maskId = useId()

  const step = TUTORIAL_STEPS[stepIndex]
  const copy = UI_COPY[language]
  const isFirstStep = stepIndex === 0
  const isLastStep = stepIndex === TUTORIAL_STEPS.length - 1

  const measureTarget = useCallback(() => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    setViewport({ width: vw, height: vh })

    if (!step.target) {
      setSpotlightRect(null)
      return
    }

    const el = document.querySelector<HTMLElement>(step.target)
    if (!el) {
      setSpotlightRect(null)
      return
    }

    const rect = el.getBoundingClientRect()
    const pad = 8
    setSpotlightRect({
      top: Math.max(4, rect.top - pad),
      left: Math.max(4, rect.left - pad),
      width: Math.min(vw - 8, rect.width + pad * 2),
      height: Math.min(vh - 8, rect.height + pad * 2),
    })
  }, [step.target])

  // Open/close native <dialog> when isOpen changes
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  // Scroll target into an overlap-free position and measure spotlight rect
  useEffect(() => {
    if (!isOpen) return

    if (step.target) {
      const el = document.querySelector<HTMLElement>(step.target)
      if (el) {
        const vw = window.innerWidth
        const rect = el.getBoundingClientRect()
        const elTopInDoc = rect.top + window.scrollY

        if (step.preferBottomAnchor) {
          // Footer: scroll to bottom so the target sits at the bottom and card docks at top
          window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: 'instant',
          })
        } else if (vw < 640) {
          // Mobile: position target near top of screen so bottom-docked card never overlaps it
          window.scrollTo({
            top: Math.max(0, elTopInDoc - 24),
            behavior: 'instant',
          })
        } else {
          // Desktop: keep target comfortably in upper-middle of viewport
          window.scrollTo({
            top: Math.max(0, elTopInDoc - 110),
            behavior: 'instant',
          })
        }
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }

    const raf = requestAnimationFrame(measureTarget)
    window.addEventListener('resize', measureTarget)
    window.addEventListener('scroll', measureTarget, true)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', measureTarget)
      window.removeEventListener('scroll', measureTarget, true)
    }
  }, [isOpen, step.target, step.preferBottomAnchor, measureTarget])

  // Sync native Esc / cancel / close with completion state
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => {
      setStepIndex(0)
      if (isOpen) {
        onComplete()
      }
    }

    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [isOpen, onComplete])

  const handleFinish = (scrollToTop = false) => {
    setStepIndex(0)
    dialogRef.current?.close()
    onComplete()
    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleNext = () => {
    if (isLastStep) {
      handleFinish(true)
    } else {
      setStepIndex((prev) => prev + 1)
    }
  }

  const handleBack = () => {
    setStepIndex((prev) => Math.max(0, prev - 1))
  }

  // Compute responsive card positioning + arrow direction
  const isMobile = viewport.width > 0 && viewport.width < 640
  const cardStyle: React.CSSProperties = {}
  let arrowDirection: 'up' | 'down' | null = null

  if (!spotlightRect) {
    cardStyle.top = '50%'
    cardStyle.left = '50%'
    cardStyle.transform = 'translate(-50%, -50%)'
  } else if (isMobile) {
    const targetMidY = spotlightRect.top + spotlightRect.height / 2
    const showAtTop = Boolean(step.preferBottomAnchor) || targetMidY > viewport.height * 0.56
    cardStyle.left = '16px'
    cardStyle.right = '16px'
    if (showAtTop) {
      cardStyle.top = '16px'
      arrowDirection = 'down'
    } else {
      cardStyle.bottom = '16px'
      arrowDirection = 'up'
    }
  } else {
    const cardWidth = Math.min(420, viewport.width - 32)
    const estimatedCardHeight = 240
    const spaceBelow = viewport.height - (spotlightRect.top + spotlightRect.height)
    const placeBelow =
      !step.preferBottomAnchor &&
      (spaceBelow >= estimatedCardHeight + 24 || spotlightRect.top < estimatedCardHeight)

    const idealLeft = spotlightRect.left + spotlightRect.width / 2 - cardWidth / 2
    const clampedLeft = Math.max(16, Math.min(idealLeft, viewport.width - cardWidth - 16))

    cardStyle.width = `${cardWidth}px`
    cardStyle.left = `${clampedLeft}px`

    if (placeBelow) {
      cardStyle.top = `${Math.min(
        spotlightRect.top + spotlightRect.height + 18,
        viewport.height - estimatedCardHeight - 16,
      )}px`
      arrowDirection = 'up'
    } else {
      cardStyle.bottom = `${Math.min(
        viewport.height - spotlightRect.top + 18,
        viewport.height - 16,
      )}px`
      arrowDirection = 'down'
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="tutorial-dialog text-slate-900"
    >
      {/* Dimmed backdrop with optional spotlight cutout */}
      <svg
        aria-hidden="true"
        className="fixed inset-0 h-full w-full"
        width={viewport.width || '100%'}
        height={viewport.height || '100%'}
      >
        <defs>
          <mask id={maskId}>
            <rect width="100%" height="100%" fill="white" />
            {spotlightRect && (
              <rect
                x={spotlightRect.left}
                y={spotlightRect.top}
                width={spotlightRect.width}
                height={spotlightRect.height}
                rx="14"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(15, 23, 42, 0.72)"
          mask={`url(#${maskId})`}
        />
      </svg>

      {/* Pulsing highlight ring around target element */}
      {spotlightRect && (
        <div
          aria-hidden="true"
          style={{
            top: `${spotlightRect.top}px`,
            left: `${spotlightRect.left}px`,
            width: `${spotlightRect.width}px`,
            height: `${spotlightRect.height}px`,
          }}
          className="tutorial-ring pointer-events-none fixed rounded-[14px] transition-all duration-300"
        />
      )}

      {/* Responsive tutorial card */}
      <div
        key={stepIndex}
        style={cardStyle}
        className={`tutorial-card-enter fixed z-10 rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-2xl sm:p-6 ${
          !spotlightRect ? 'w-[calc(100vw-2rem)] max-w-md' : ''
        }`}
      >
        {/* Animated directional pointer pointing toward highlighted target */}
        {arrowDirection === 'up' && (
          <div
            aria-hidden="true"
            className="tutorial-arrow-up pointer-events-none absolute -top-3.5 left-1/2 -ml-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-sky-600 text-white shadow-md"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z" />
            </svg>
          </div>
        )}
        {arrowDirection === 'down' && (
          <div
            aria-hidden="true"
            className="tutorial-arrow-down pointer-events-none absolute -bottom-3.5 left-1/2 -ml-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-sky-600 text-white shadow-md"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z" />
            </svg>
          </div>
        )}

        {/* Top bar: step counter + close button */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900 sm:text-sm">
            {copy.stepOf(stepIndex + 1, TUTORIAL_STEPS.length)}
          </span>
          <button
            type="button"
            onClick={() => handleFinish(false)}
            aria-label={copy.closeAria}
            className="icon-button inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            <MaterialIcon name="close" className="h-5 w-5" />
          </button>
        </div>

        {/* Heading & optional description */}
        <h1
          id={titleId}
          className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl"
        >
          {step.title[language]}
        </h1>
        {step.description && (
          <p className="mt-2 text-base leading-relaxed text-slate-700">
            {step.description[language]}
          </p>
        )}

        {/* Step 1: Prominent Language Switcher */}
        {isFirstStep && (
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

        {/* Step dots */}
        <div
          aria-hidden="true"
          className="mt-4 flex items-center justify-center gap-2"
        >
          {TUTORIAL_STEPS.map((_, idx) => (
            <span
              key={idx}
              className={`h-2.5 rounded-full transition-all duration-200 ${
                idx === stepIndex ? 'w-6 bg-sky-800' : 'w-2.5 bg-slate-300'
              }`}
            />
          ))}
        </div>

        {/* Navigation actions */}
        <div className="mt-5 flex items-center justify-between gap-3">
          {isFirstStep ? (
            <button
              type="button"
              onClick={() => handleFinish(false)}
              className="min-h-[48px] rounded-xl px-4 py-2.5 text-base font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
            >
              {copy.skip}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleBack}
              className="min-h-[48px] rounded-xl border-2 border-slate-300 bg-white px-4 py-2.5 text-base font-bold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
            >
              {copy.back}
            </button>
          )}

          <button
            type="button"
            autoFocus
            onClick={handleNext}
            className="min-h-[48px] flex-1 rounded-xl bg-sky-800 px-5 py-2.5 text-base font-bold text-white shadow-sm transition hover:bg-sky-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:flex-none"
          >
            {isFirstStep ? copy.start : isLastStep ? copy.done : copy.next}
          </button>
        </div>
      </div>
    </dialog>
  )
}
