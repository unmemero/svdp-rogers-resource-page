import { useEffect, useRef, useState } from 'react'
import type { Resource, Translations } from '../types'
import { MaterialIcon } from './MaterialIcon'

export type CardPart =
  | 'share'
  | 'name'
  | 'categories'
  | 'phone'
  | 'address'
  | 'website'
  | 'email'
  | 'notes'

interface ResourceCardProps {
  resource: Resource
  t: Translations
  onSelectCategory?: (category: string) => void
  isFirstCard?: boolean
  highlightedPart?: CardPart | null
  isPreview?: boolean
  onPreviewPartClick?: () => void
}

function formatPhoneHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '')
  return `tel:${digits}`
}

function formatMapsHref(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
}

function buildShareText(resource: Resource, t: Translations): string {
  const lines: string[] = [resource.name]

  if (resource.phone) {
    lines.push(`${t.phoneLabel}: ${resource.phone}`)
  } else if (resource.address) {
    lines.push(`${t.addressLabel}: ${resource.address}`)
  } else if (resource.website) {
    lines.push(`${t.websiteLabel}: ${resource.website}`)
  } else if (resource.email) {
    lines.push(`${t.emailLabel}: ${resource.email}`)
  }

  const pageUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : ''
  if (pageUrl) {
    lines.push('', `${t.shareMoreResources}: ${pageUrl}`)
  }

  return lines.join('\n')
}

export function ResourceCard({
  resource,
  t,
  onSelectCategory,
  isFirstCard = false,
  highlightedPart = null,
  isPreview = false,
  onPreviewPartClick,
}: ResourceCardProps) {
  const [copied, setCopied] = useState(false)
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  )

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current)
    }
  }, [])

  const partClass = (part: CardPart) =>
    highlightedPart === part && onPreviewPartClick ? 'cursor-pointer' : ''

  const handlePartClick = (part: CardPart) =>
    isPreview && highlightedPart === part && onPreviewPartClick
      ? (e: React.MouseEvent) => {
          e.preventDefault()
          e.stopPropagation()
          onPreviewPartClick()
        }
      : undefined

  const handleShareClick = async (e: React.MouseEvent) => {
    if (isPreview) {
      e.preventDefault()
      e.stopPropagation()
      if (highlightedPart === 'share' && onPreviewPartClick) {
        onPreviewPartClick()
      }
      return
    }

    const text = buildShareText(resource, t)

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: resource.name,
          text,
        })
        return
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
      }
    }

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current)
      copiedTimerRef.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable
    }
  }

  const linkTabIndex = isPreview ? -1 : undefined

  return (
    <article
      onClick={
        isPreview && !highlightedPart && onPreviewPartClick
          ? (e) => {
              e.preventDefault()
              onPreviewPartClick()
            }
          : undefined
      }
      className={`resource-card flex flex-col justify-between gap-4 rounded-xl border border-slate-300 bg-white p-5 shadow-sm transition hover:border-sky-700/60 hover:shadow-md ${
        isPreview
          ? onPreviewPartClick
            ? !highlightedPart
              ? 'select-none cursor-pointer'
              : 'select-none'
            : 'pointer-events-none select-none'
          : ''
      }`}
    >
      <header className="flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <h2
            data-tour-part={isPreview ? 'name' : undefined}
            onClick={handlePartClick('name')}
            className={`min-w-0 flex-1 text-lg font-bold text-slate-900 sm:text-xl ${partClass('name')}`}
          >
            {resource.name}
          </h2>
          <button
            type="button"
            data-tour-part={isPreview ? 'share' : undefined}
            onClick={handleShareClick}
            tabIndex={linkTabIndex}
            aria-label={copied ? t.shareCopiedLabel : t.shareResourceAria(resource.name)}
            title={copied ? t.shareCopiedLabel : t.shareResourceAria(resource.name)}
            className={`icon-button mt-0.5 inline-flex h-7 w-7 min-h-0 min-w-0 shrink-0 items-center justify-center rounded-md border transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
              copied
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800'
            } ${partClass('share')}`}
          >
            <MaterialIcon
              name={copied ? 'check' : 'share'}
              className="h-3.5 w-3.5"
            />
          </button>
        </div>
        {resource.categories.length > 0 && (
          <ul
            role="list"
            data-tour-part={isPreview ? 'categories' : undefined}
            onClick={handlePartClick('categories')}
            className={`flex flex-wrap gap-1.5 ${partClass('categories')}`}
            aria-label="Categories"
          >
            {resource.categories.map((category) => (
              <li key={category}>
                {onSelectCategory && !isPreview ? (
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900 transition hover:bg-sky-100 hover:border-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:text-sm"
                  >
                    {category}
                  </button>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900 sm:text-sm">
                    {category}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </header>

      <dl
        data-tour={isFirstCard ? 'first-card-contact' : undefined}
        className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-3.5 text-sm sm:text-base"
      >
        {resource.phone && (
          <div
            data-tour-part={isPreview ? 'phone' : undefined}
            onClick={handlePartClick('phone')}
            className={`flex items-start gap-2.5 ${partClass('phone')}`}
          >
            <dt className="font-semibold text-slate-700 shrink-0">
              {t.phoneLabel}:
            </dt>
            <dd className="min-w-0">
              <a
                href={isPreview ? undefined : formatPhoneHref(resource.phone)}
                tabIndex={linkTabIndex}
                className="font-semibold text-sky-800 underline decoration-2 underline-offset-2 hover:text-sky-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                {resource.phone}
              </a>
            </dd>
          </div>
        )}

        {resource.address && (
          <div
            data-tour-part={isPreview ? 'address' : undefined}
            onClick={handlePartClick('address')}
            className={`flex items-start gap-2.5 ${partClass('address')}`}
          >
            <dt className="font-semibold text-slate-700 shrink-0">
              {t.addressLabel}:
            </dt>
            <dd className="min-w-0">
              <a
                href={isPreview ? undefined : formatMapsHref(resource.address)}
                target={isPreview ? undefined : '_blank'}
                rel={isPreview ? undefined : 'noopener noreferrer'}
                tabIndex={linkTabIndex}
                className="font-semibold text-sky-800 underline decoration-2 underline-offset-2 hover:text-sky-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                {resource.address}
              </a>
            </dd>
          </div>
        )}

        {resource.website && (
          <div
            data-tour-part={isPreview ? 'website' : undefined}
            onClick={handlePartClick('website')}
            className={`flex items-start gap-2.5 ${partClass('website')}`}
          >
            <dt className="font-semibold text-slate-700 shrink-0">
              {t.websiteLabel}:
            </dt>
            <dd className="min-w-0">
              <a
                href={isPreview ? undefined : resource.website}
                target={isPreview ? undefined : '_blank'}
                rel={isPreview ? undefined : 'noopener noreferrer'}
                tabIndex={linkTabIndex}
                className="font-semibold text-sky-800 underline decoration-2 underline-offset-2 hover:text-sky-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                {t.visitWebsite}
                <span className="visually-hidden"> ({resource.name})</span>
              </a>
            </dd>
          </div>
        )}

        {resource.email && (
          <div
            data-tour-part={isPreview ? 'email' : undefined}
            onClick={handlePartClick('email')}
            className={`flex items-start gap-2.5 ${partClass('email')}`}
          >
            <dt className="font-semibold text-slate-700 shrink-0">
              {t.emailLabel}:
            </dt>
            <dd className="min-w-0">
              <a
                href={isPreview ? undefined : `mailto:${resource.email}`}
                tabIndex={linkTabIndex}
                className="font-semibold text-sky-800 underline decoration-2 underline-offset-2 hover:text-sky-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                {resource.email}
              </a>
            </dd>
          </div>
        )}

        {resource.notes && (
          <div
            data-tour-part={isPreview ? 'notes' : undefined}
            onClick={handlePartClick('notes')}
            className={`flex items-start gap-2.5 ${partClass('notes')}`}
          >
            <dt className="font-semibold text-slate-700 shrink-0">
              {t.notesLabel}:
            </dt>
            <dd className="min-w-0 text-slate-800">{resource.notes}</dd>
          </div>
        )}
      </dl>
    </article>
  )
}
