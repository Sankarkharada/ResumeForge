const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2023-05" -> "May 2023". Anything else is returned unchanged. */
export function fmtMonth(value) {
  const m = /^(\d{4})-(\d{2})$/.exec(value || '')
  if (!m) return value || ''
  const month = MONTHS[Number(m[2]) - 1]
  return month ? `${month} ${m[1]}` : m[1]
}

export function dateRange(start, end, current = false) {
  const s = fmtMonth(start)
  const e = current ? 'Present' : fmtMonth(end)
  if (s && e) return `${s} \u2013 ${e}`
  return s || e || ''
}
