import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { buildResume, PAGE, PX_PER_PT } from '@/templates/engine'
import { HTML_PRIMITIVES, css } from '@/preview/htmlPrimitives'
import { paginate } from '@/utils/pagination'
import { useElementWidth } from '@/hooks/useElementWidth'
import { clamp } from '@/lib/utils'

export const PAGE_W_PX = PAGE.width * PX_PER_PT
export const PAGE_H_PX = PAGE.height * PX_PER_PT

/** Paginated A4 pages. `scale` shrinks/grows the on-screen size only. */
export const ResumePreview = memo(function ResumePreview({ resume, scale = 1, onPages }) {
  const { blocks, margin, pageStyle } = useMemo(() => buildResume(resume, HTML_PRIMITIVES), [resume])
  // eslint-disable-next-line no-unused-vars
  const { paddingTop, paddingRight, paddingBottom, paddingLeft, ...textStyle } = pageStyle
  const measureRef = useRef(null)
  const [pages, setPages] = useState(() => [blocks.map((_, i) => i)])

  useLayoutEffect(() => {
    const el = measureRef.current
    if (!el) return
    const heights = Array.from(el.children).map((c) => c.getBoundingClientRect().height)
    const pageHeight = (PAGE.height - margin * 2 - 2) * PX_PER_PT
    const next = paginate(heights, blocks.map((b) => b.keep), pageHeight)
    setPages(next)
    onPages?.(next.length)
  }, [blocks, margin, onPages])

  const contentWidth = `${PAGE.width - margin * 2}pt`

  return (
    <div>
      {/* Off-screen copy used only to measure block heights for pagination. */}
      <div
        ref={measureRef}
        aria-hidden="true"
        style={{ position: 'absolute', left: -99999, top: 0, visibility: 'hidden', width: contentWidth, ...css(textStyle) }}
      >
        {blocks.map((b) => (
          <div key={b.key}>{b.node}</div>
        ))}
      </div>

      {pages.map((indices, pageIndex) => (
        <div
          key={pageIndex}
          className="relative mx-auto mb-4 bg-white shadow-sheet"
          style={{ width: PAGE_W_PX * scale, height: PAGE_H_PX * scale }}
        >
          <div
            className="resume-sheet"
            data-page={pageIndex + 1}
            style={{
              ...css(pageStyle),
              position: 'absolute',
              top: 0,
              left: 0,
              width: `${PAGE.width}pt`,
              height: `${PAGE.height}pt`,
              boxSizing: 'border-box',
              overflow: 'hidden',
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            {indices.map((i) => (
              <div key={blocks[i].key}>{blocks[i].node}</div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
})

/** Preview that measures its container and fits the page width. `zoom` multiplies the fit scale. */
export function PreviewViewport({ resume, zoom = 1, onPages, className = '' }) {
  const [ref, width] = useElementWidth()
  const fit = clamp((width - 24) / PAGE_W_PX, 0.2, 1.4)
  return (
    <div ref={ref} className={`overflow-auto ${className}`}>
      {width > 0 && <ResumePreview resume={resume} scale={fit * zoom} onPages={onPages} />}
    </div>
  )
}
