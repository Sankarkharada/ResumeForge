/**
 * Greedy block pagination used by the live preview. The PDF uses react-pdf's
 * wrap={false} blocks, which follow the same rule: a block that does not fit
 * the remaining space moves to the next page. A block flagged `keep` must fit
 * together with the block(s) that follow it (section titles, entry headers).
 */
export function paginate(heights, keeps, pageHeight) {
  const pages = [[]]
  let used = 0
  for (let i = 0; i < heights.length; i++) {
    let need = heights[i]
    for (let j = i; keeps[j] && j + 1 < heights.length; j++) need += heights[j + 1]
    // Only chain keep-with-next while the chain itself can fit on one page.
    if (need > pageHeight) need = heights[i]
    const current = pages[pages.length - 1]
    if (used + need > pageHeight && current.length > 0) {
      pages.push([])
      used = 0
    }
    pages[pages.length - 1].push(i)
    used += heights[i]
  }
  return pages
}
