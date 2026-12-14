export type Language = 'en' | 'es'

export interface Resource {
  name: string
  categories: string[]
  phone: string
  address: string
  website: string
  email: string
  notes?: string
  keywords?: string[]
}

export interface SearchNotice {
  id: string
  keywords: string[]
  title: string
  message: string
}

export type PageSize = 10 | 20 | 50

export interface Translations {
  siteTitle: string
  siteSubtitle: string
  skipToContent: string
  searchLabel: string
  searchPlaceholder: string
  clearSearch: string
  resultsCount: (shown: number, total: number) => string
  noResultsTitle: string
  noResultsDescription: string
  phoneLabel: string
  addressLabel: string
  websiteLabel: string
  emailLabel: string
  notesLabel: string
  visitWebsite: string
  sendEmail: string
  itemsPerPage: string
  pageOf: (current: number, total: number) => string
  previousPage: string
  nextPage: string
  feedbackSubject: string
  languageToggleLabel: string
  allCategoriesLabel: string
  categoriesSectionLabel: string
  clearCategoryFilter: string
  allLocationsLabel: string
  locationSectionLabel: string
  clearLocationFilter: string
  remoteLocationLabel: string
  disclaimerAccuracy: string
  footerAttribution: (lastUpdate: string) => string
  qrButtonLabel: string
  qrCloseLabel: string
  clearAllFilters: string
  downloadPdfLabel: string
  downloadingPdfLabel: string
  tutorialButtonLabel: string
  purposeTitle: string
  purposeBody: string
  shareResourceAria: (name: string) => string
  shareCopiedLabel: string
  shareMoreResources: string
  printModalTitle: string
  printModalDescription: string
  printMatchingCount: (count: number) => string
  printResetFilters: string
  printConfirmLabel: string
}
