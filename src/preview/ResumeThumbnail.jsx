import { memo, useMemo } from 'react'
import { buildResume, PAGE } from '@/templates/engine'
import { HTML_PRIMITIVES, css } from '@/preview/htmlPrimitives'
import { PAGE_W_PX } from '@/preview/ResumePreview'
import { useElementWidth } from '@/hooks/useElementWidth'

/** First-page thumbnail (clipped, not paginated). Fills its container's width. */
export const ResumeThumbnail = memo(function ResumeThumbnail({ resume, className = '' }) {
  const [ref, width] = useElementWidth()
  const { blocks, pageStyle } = useMemo(() => buildResume(resume, HTML_PRIMITIVES), [resume])
  const scale = width / PAGE_W_PX

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none relative w-full overflow-hidden bg-white ${className}`}
      style={{ aspectRatio: `${PAGE.width} / ${PAGE.height}` }}
    >
      {width > 0 && (
        <div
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
          {blocks.map((b) => (
            <div key={b.key}>{b.node}</div>
          ))}
        </div>
      )}
    </div>
  )
})
