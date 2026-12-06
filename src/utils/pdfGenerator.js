import { createElement } from 'react'
import { downloadBlob, slugify } from '@/lib/utils'

/** react-pdf is large, so it is only loaded when someone actually exports. */
export async function buildPdfBlob(resume) {
  const [{ pdf, Font }, { default: ResumePdf }] = await Promise.all([
    import('@react-pdf/renderer'),
    import('@/pdf/ResumePdf'),
  ])
  // Keep line breaks identical to the preview: no automatic hyphenation.
  Font.registerHyphenationCallback((word) => [word])
  return pdf(createElement(ResumePdf, { resume })).toBlob()
}

export async function downloadResumePdf(resume) {
  const blob = await buildPdfBlob(resume)
  downloadBlob(blob, `${slugify(resume.data.personal.fullName || resume.name)}-resume.pdf`)
}

/** Opens the real PDF in a new tab so it prints exactly as it downloads (Ctrl+P). */
export async function openPdfForPrint(resume) {
  const win = window.open('', '_blank')
  if (!win) throw new Error('Your browser blocked the new tab. Allow pop-ups for this site and try again.')
  win.document.title = 'Preparing PDF...'
  try {
    const blob = await buildPdfBlob(resume)
    win.location.href = URL.createObjectURL(blob)
  } catch (err) {
    win.close()
    throw err
  }
}
