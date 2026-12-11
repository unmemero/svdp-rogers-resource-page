import type { Resource, Translations } from '../types'

export type CardPart =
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

export function ResourceCard({
  resource,
  t,
  onSelectCategory,
  isFirstCard = false,
  highlightedPart = null,
  isPreview = false,
  onPreviewPartClick,
}: ResourceCardProps) {
  const partClass = (part: CardPart) =>
    highlightedPart === part
      ? `rounded-lg bg-amber-100/90 ring-2 ring-amber-500 px-2 py-1.5 -mx-2 transition-all duration-300 shadow-sm ${
          onPreviewPartClick ? 'cursor-pointer' : ''
        }`
      : 'transition-all duration-300'

  const handlePartClick = (part: CardPart) =>
    isPreview && highlightedPart === part && onPreviewPartClick
      ? (e: React.MouseEvent) => {
          e.preventDefault()
          e.stopPropagation()
          onPreviewPartClick()
        }
      : undefined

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
        <h2
          data-tour-part={isPreview ? 'name' : undefined}
          onClick={handlePartClick('name')}
          className={`text-lg font-bold text-slate-900 sm:text-xl ${partClass('name')}`}
        >
          {resource.name}
        </h2>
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
