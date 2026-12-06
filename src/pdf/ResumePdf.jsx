import { Document, Page, View } from '@react-pdf/renderer'
import { V, T, L, Img } from '@/pdf/pdfPrimitives'
import { buildResume } from '@/templates/engine'

const PDF_PRIMITIVES = { V, T, L, Img }

/**
 * Each block is a wrap={false} View, so a block that does not fit moves to the
 * next page whole. This is the same rule the preview paginator uses.
 */
export default function ResumePdf({ resume }) {
  const { blocks, pageStyle } = buildResume(resume, PDF_PRIMITIVES)
  const name = resume.data.personal.fullName.trim()
  return (
    <Document
      title={name ? `${name} - Resume` : resume.name}
      author={name || undefined}
      creator="ResumeForge"
      producer="ResumeForge"
    >
      <Page size="A4" style={pageStyle}>
        {blocks.map((b) => (
          <View key={b.key} wrap={false} minPresenceAhead={b.keep ? b.ahead : undefined}>
            {b.node}
          </View>
        ))}
      </Page>
    </Document>
  )
}
