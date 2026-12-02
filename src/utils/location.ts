import type { Resource } from '../types'

export const REMOTE_LOCATION_KEY = '__remote__'

// Multi-word cities listed first so they match before any single-word overlap
const KNOWN_CITIES = [
  'Bella Vista',
  'Fort Smith',
  'Little Flock',
  'Pea Ridge',
  'Siloam Springs',
  'Bentonville',
  'Decatur',
  'Fayetteville',
  'Gentry',
  'Gravette',
  'Greenland',
  'Lincoln',
  'Lowell',
  'Rogers',
  'Springdale',
] as const

const CITY_PATTERNS = KNOWN_CITIES.map((city) => ({
  city,
  regex: new RegExp(`\\b${city.replace(/\s+/g, '\\s+')}\\b`, 'i'),
}))

export function getResourceLocation(resource: Resource): string {
  const address = (resource.address || '').trim()

  if (address) {
    for (const { city, regex } of CITY_PATTERNS) {
      if (regex.test(address)) {
        return city
      }
    }

    // Fallback for any newly added city in "..., City, AR 72..." format
    const fallbackMatch = address.match(/,\s*([A-Za-z][A-Za-z\s]+?)\s*,?\s*\b(?:AR|Arkansas)\b/i)
    if (fallbackMatch) {
      return fallbackMatch[1].trim()
    }
  } else {
    // No street address: check if the org name explicitly identifies a city
    const name = resource.name || ''
    for (const { city, regex } of CITY_PATTERNS) {
      if (regex.test(name)) {
        return city
      }
    }
  }

  return REMOTE_LOCATION_KEY
}

export function getLocationOptions(resources: Resource[]): {
  cities: string[]
  counts: Record<string, number>
  hasRemote: boolean
} {
  const counts: Record<string, number> = {}
  for (const resource of resources) {
    const loc = getResourceLocation(resource)
    counts[loc] = (counts[loc] || 0) + 1
  }

  const hasRemote = Boolean(counts[REMOTE_LOCATION_KEY])
  const cities = Object.keys(counts)
    .filter((key) => key !== REMOTE_LOCATION_KEY)
    .sort((a, b) => a.localeCompare(b))

  return { cities, counts, hasRemote }
}
