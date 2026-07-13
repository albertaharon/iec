import type { HourTariff, MeterRecord, TariffSchedule, TariffStats } from '../types'

const WEEKDAYS_HE = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']

// Default: cheap 05:00-16:59 Sun-Thu, expensive everything else
export function defaultTariff(): TariffSchedule {
  return Array.from({ length: 7 }, (_, day) =>
    Array.from({ length: 24 }, (_, hour): HourTariff => {
      if (day >= 0 && day <= 4 && hour >= 5 && hour <= 16) return 'cheap'  // 05:00-16:59 Sun-Thu
      return 'expensive'
    })
  )
}

export function allCheapTariff(): TariffSchedule {
  return Array.from({ length: 7 }, () =>
    Array.from({ length: 24 }, (): HourTariff => 'cheap')
  )
}

export function computeTariffStats(
  records: MeterRecord[],
  schedule: TariffSchedule,
): TariffStats {
  const dayTotals: { cheap: number; expensive: number }[] =
    Array.from({ length: 7 }, () => ({ cheap: 0, expensive: 0 }))
  const seenDates = Array.from({ length: 7 }, () => new Set<string>())

  for (const r of records) {
    const [yyyy, mm, dd] = r.date.split('-')
    const jsDate = new Date(Number(yyyy), Number(mm) - 1, Number(dd))
    const dayIndex = jsDate.getDay()
    const hour = parseInt(r.time.split(':')[0]!)
    const tariff = schedule[dayIndex]?.[hour] ?? 'cheap'

    seenDates[dayIndex]!.add(r.date)

    if (tariff === 'cheap') {
      dayTotals[dayIndex]!.cheap += r.consumption
    } else {
      dayTotals[dayIndex]!.expensive += r.consumption
    }
  }

  const weeklyByDay = WEEKDAYS_HE.map((day, dayIndex) => {
    const count = seenDates[dayIndex]!.size || 1
    return {
      day,
      dayIndex,
      cheapAvg: Math.round((dayTotals[dayIndex]!.cheap / count) * 100) / 100,
      expensiveAvg: Math.round((dayTotals[dayIndex]!.expensive / count) * 100) / 100,
    }
  })

  const weeklyTotalCheap =
    Math.round(weeklyByDay.reduce((s, d) => s + d.cheapAvg, 0) * 100) / 100
  const weeklyTotalExpensive =
    Math.round(weeklyByDay.reduce((s, d) => s + d.expensiveAvg, 0) * 100) / 100

  return { weeklyByDay, weeklyTotalCheap, weeklyTotalExpensive }
}
