// workout dates are stored as "YYYY-MM-DD" in local time

export function toDateString(date: Date) {
  return date.toLocaleDateString('en-CA')
}

export function parseDate(date: string) {
  return new Date(date + 'T00:00')
}

// the monday that starts the week a date is in, as "YYYY-MM-DD"
export function weekStart(date: Date) {
  const monday = new Date(date)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  return toDateString(monday)
}

// "2026-12-07" -> "Dec 7"
export function shortDate(date: string) {
  return parseDate(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
