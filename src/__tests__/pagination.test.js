import { describe, it, expect } from 'vitest'
import { paginate } from '@/utils/pagination'

describe('paginate', () => {
  it('keeps everything on one page when it fits', () => {
    expect(paginate([10, 10, 10], [false, false, false], 100)).toEqual([[0, 1, 2]])
  })

  it('moves a block that does not fit to the next page', () => {
    expect(paginate([60, 60, 30], [false, false, false], 100)).toEqual([[0], [1, 2]])
  })

  it('keeps a section title with the block that follows it', () => {
    // title (keep) + next must fit together; 90 + 20 > 100 so the title moves too
    expect(paginate([90, 10, 20, 30], [false, true, false, false], 100)).toEqual([[0], [1, 2, 3]])
  })

  it('never loops on an oversized block', () => {
    const pages = paginate([500, 10], [true, false], 100)
    expect(pages.flat()).toEqual([0, 1])
  })
})
