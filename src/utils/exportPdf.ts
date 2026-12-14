import { LAST_UPDATED, LAST_UPDATED_ES } from '../data/categories'
import type { Language, Resource, Translations } from '../types'
import { REMOTE_LOCATION_KEY } from './location'

interface ExportPdfOptions {
  resources: Resource[]
  language: Language
  t: Translations
  selectedCategory: string | null
  selectedLocation?: string | null
  query: string
}

export async function exportResourcesToPdf({
  resources,
  language,
  t,
  selectedCategory,
  selectedLocation,
  query,
}: ExportPdfOptions): Promise<void> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ])

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'letter',
  })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginX = 36
  const lastUpdate = language === 'en' ? LAST_UPDATED : LAST_UPDATED_ES

  // Header
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.setTextColor(12, 74, 110) // sky-900
  doc.text(t.siteTitle, marginX, 42)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(51, 65, 85) // slate-700

  const filterParts: string[] = []
  if (selectedCategory) filterParts.push(selectedCategory)
  if (selectedLocation) {
    filterParts.push(
      selectedLocation === REMOTE_LOCATION_KEY
        ? t.remoteLocationLabel
        : selectedLocation,
    )
  }
  if (query.trim()) filterParts.push(`"${query.trim()}"`)

  const subtitle =
    filterParts.length > 0
      ? `${t.siteSubtitle} — ${filterParts.join(' | ')} (${resources.length})`
      : `${t.siteSubtitle} (${resources.length})`

  doc.text(subtitle, marginX, 58)
  doc.setFontSize(8.5)
  doc.setTextColor(100, 116, 139) // slate-500
  doc.text(`${lastUpdate} • ${t.disclaimerAccuracy}`, marginX, 72, {
    maxWidth: pageWidth - marginX * 2,
  })

  const rows = resources.map((r) => [
    r.name,
    r.categories.length > 0
      ? r.categories.map((c) => `• ${c}`).join('\n')
      : '—',
    r.phone || '—',
    r.email || '—',
    r.address || '—',
    r.notes || '—',
  ])

  autoTable(doc, {
    startY: 88,
    margin: { left: marginX, right: marginX, bottom: 40 },
    head: [
      language === 'en'
        ? ['Organization', 'Categories', 'Phone', 'Email', 'Address', 'Notes']
        : ['Organización', 'Categorías', 'Teléfono', 'Correo', 'Dirección', 'Notas'],
    ],
    body: rows,
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: 5,
      textColor: [15, 23, 42],
      overflow: 'linebreak',
      valign: 'top',
    },
    headStyles: {
      fillColor: [12, 74, 110],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 120, fontStyle: 'bold' },
      1: { cellWidth: 115 },
      2: { cellWidth: 82 },
      3: { cellWidth: 118 },
      4: { cellWidth: 120 },
      5: { cellWidth: 'auto' },
    },
    didDrawPage: (data) => {
      const pageCount = doc.getNumberOfPages()
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(100, 116, 139)
      doc.text(
        t.pageOf(data.pageNumber, pageCount),
        pageWidth - marginX,
        pageHeight - 20,
        { align: 'right' },
      )
      doc.text(t.footerAttribution(lastUpdate), marginX, pageHeight - 20)
    },
  })

  const slugParts: string[] = []
  if (selectedCategory) {
    slugParts.push(
      selectedCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    )
  }
  if (selectedLocation) {
    const locSlug =
      selectedLocation === REMOTE_LOCATION_KEY
        ? 'phone-online'
        : selectedLocation.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    slugParts.push(locSlug)
  }
  const slug = slugParts.length > 0 ? slugParts.join('-') : 'all'
  doc.save(`svdp-rogers-resources-${slug}.pdf`)
}
