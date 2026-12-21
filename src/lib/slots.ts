import { parseDate, toIsoDate } from './format'
import type { Doctor, ScheduleBlock } from './types'

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h! * 60 + (m ?? 0)
}
const fromMinutes = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`

export function worksOn(schedule: ScheduleBlock[], date: Date): boolean {
  return schedule.some((b) => b.day === date.getDay())
}

/** All bookable start times for a doctor on a date, minus taken and past slots. */
export function slotsFor(doctor: Pick<Doctor, 'schedule'>, isoDate: string, slotMinutes: number, taken: string[] = [], now = new Date()): string[] {
  const date = parseDate(isoDate)
  const takenSet = new Set(taken.map((t) => t.slice(0, 5)))
  const isToday = toIsoDate(now) === isoDate
  const nowMinutes = now.getHours() * 60 + now.getMinutes() + 30 // at least 30 min notice
  const out: string[] = []
  for (const block of doctor.schedule.filter((b) => b.day === date.getDay())) {
    for (let t = toMinutes(block.start); t + slotMinutes <= toMinutes(block.end); t += slotMinutes) {
      if (isToday && t < nowMinutes) continue
      const s = fromMinutes(t)
      if (!takenSet.has(s)) out.push(s)
    }
  }
  return [...new Set(out)].sort()
}

/** The next N calendar days starting today. */
export function upcomingDays(count: number, from = new Date()): string[] {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  return Array.from({ length: count }, (_, i) => toIsoDate(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)))
}

export function scheduleSummary(schedule: ScheduleBlock[]): { day: number; ranges: string[] }[] {
  const byDay = new Map<number, string[]>()
  for (const b of [...schedule].sort((a, b) => a.day - b.day || a.start.localeCompare(b.start))) {
    byDay.set(b.day, [...(byDay.get(b.day) ?? []), `${b.start}–${b.end}`])
  }
  // Monday first, Sunday last
  return [...byDay.entries()].sort(([a], [b]) => ((a + 6) % 7) - ((b + 6) % 7)).map(([day, ranges]) => ({ day, ranges }))
}
