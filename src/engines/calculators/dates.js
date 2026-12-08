const DAY = 86400000

function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  date.setUTCHours(0, 0, 0, 0)
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null
}

function addMonthsClamped(date, count) {
  const year = date.getUTCFullYear(), month = date.getUTCMonth() + count, day = date.getUTCDate()
  const target = new Date(0)
  target.setUTCFullYear(year, month, 1)
  target.setUTCHours(0, 0, 0, 0)
  const last = new Date(target.getTime())
  last.setUTCMonth(last.getUTCMonth() + 1, 0)
  target.setUTCDate(Math.min(day, last.getUTCDate()))
  return target
}

export function ageBetween(birth, asOf) {
  if (!birth || !asOf) return { error: 'Select both dates.' }
  const b = parseDate(birth), a = parseDate(asOf)
  if (!b || !a) return { error: 'Invalid date.' }
  if (a < b) return { error: 'The "as of" date must be on or after the birth date.' }
  let months = (a.getUTCFullYear() - b.getUTCFullYear()) * 12 + a.getUTCMonth() - b.getUTCMonth()
  if (addMonthsClamped(b, months) > a) months--
  const anchor = addMonthsClamped(b, months)
  return { years: Math.floor(months / 12), months: months % 12, days: (a - anchor) / DAY, totalDays: (a - b) / DAY }
}

export function dateDifference(start, end) {
  if (!start || !end) return { error: 'Select both dates.' }
  const a = parseDate(start), b = parseDate(end)
  if (!a || !b) return { error: 'Invalid date.' }
  const days = (b - a) / DAY
  return { days, weeks: (days / 7).toFixed(4).replace(/\.?0+$/, ''), direction: days === 0 ? 'same day' : days > 0 ? 'end is after start' : 'end is before start' }
}
