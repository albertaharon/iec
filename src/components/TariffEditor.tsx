import { useEffect, useRef, useState } from 'react'
import type { HourTariff, TariffSchedule } from '../types'
import { defaultTariff, allCheapTariff } from '../lib/tariff'

interface Props {
  schedule: TariffSchedule
  onChange: (s: TariffSchedule) => void
}

const DAYS_HE = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']
const HOURS = Array.from({ length: 24 }, (_, i) => i)

export default function TariffEditor({ schedule, onChange }: Props) {
  const [brush, setBrush] = useState<HourTariff>('expensive')
  const isPainting = useRef(false)

  useEffect(() => {
    const stop = () => { isPainting.current = false }
    window.addEventListener('mouseup', stop)
    return () => window.removeEventListener('mouseup', stop)
  }, [])

  const paint = (day: number, hour: number) => {
    onChange(schedule.map((d, di) =>
      di === day ? d.map((h, hi) => (hi === hour ? brush : h)) : d
    ))
  }

  const onMouseDown = (day: number, hour: number, e: React.MouseEvent) => {
    e.preventDefault()
    isPainting.current = true
    paint(day, hour)
  }

  const onMouseEnter = (day: number, hour: number) => {
    if (isPainting.current) paint(day, hour)
  }

  // Toggle an entire day column
  const toggleDay = (dayIndex: number) => {
    const allExpensive = schedule[dayIndex]!.every(h => h === 'expensive')
    onChange(schedule.map((d, di) =>
      di === dayIndex ? d.map((): HourTariff => allExpensive ? 'cheap' : 'expensive') : d
    ))
  }

  // Toggle an entire hour row
  const toggleHour = (hour: number) => {
    const allExpensive = schedule.every(d => d[hour] === 'expensive')
    onChange(schedule.map(d =>
      d.map((h, hi) => (hi === hour ? (allExpensive ? 'cheap' : 'expensive') : h))
    ))
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
      <h2 className="text-gray-900 dark:text-slate-200 font-semibold mb-3">הגדרת תעריפים לפי שעה</h2>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        {/* Brush */}
        <div className="flex items-center gap-1 border border-gray-200 dark:border-slate-700 rounded-lg p-0.5">
          <button
            onClick={() => setBrush('cheap')}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors font-medium ${
              brush === 'cheap'
                ? 'bg-emerald-500 text-white'
                : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800'
            }`}
          >
            🟢 זול
          </button>
          <button
            onClick={() => setBrush('expensive')}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors font-medium ${
              brush === 'expensive'
                ? 'bg-red-500 text-white'
                : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800'
            }`}
          >
            🔴 יקר
          </button>
        </div>

        {/* Presets */}
        <span className="text-gray-400 dark:text-slate-500 text-xs">פריסות:</span>
        <button
          onClick={() => onChange(defaultTariff())}
          className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700
                     text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
        >
          תעריף חברת חשמל
        </button>
        <button
          onClick={() => onChange(allCheapTariff())}
          className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700
                     text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
        >
          הכל זול
        </button>

        <span className="text-gray-400 dark:text-slate-500 text-xs mr-auto hidden sm:block">
          לחץ וגרור לצביעה
        </span>
      </div>

      {/* Grid — always LTR so hours run 00→23 left-to-right */}
      <div className="overflow-x-auto" dir="ltr">
        <div className="inline-flex flex-col gap-0.5 select-none">
          {/* Hour headers */}
          <div className="flex gap-0.5">
            <div className="w-16 shrink-0" /> {/* spacer for day labels */}
            {HOURS.map(h => (
              <button
                key={h}
                onClick={() => toggleHour(h)}
                title={`לחץ לשינוי כל שעה ${h}`}
                className="w-6 h-5 text-center text-gray-400 dark:text-slate-500 hover:text-gray-700
                           dark:hover:text-slate-300 transition-colors"
                style={{ fontSize: 9 }}
              >
                {String(h).padStart(2, '0')}
              </button>
            ))}
          </div>

          {/* Day rows */}
          {DAYS_HE.map((dayLabel, dayIndex) => (
            <div key={dayIndex} className="flex gap-0.5 items-center">
              <button
                onClick={() => toggleDay(dayIndex)}
                title={`לחץ לשינוי כל ${dayLabel}`}
                className="w-16 shrink-0 text-right text-xs text-gray-500 dark:text-slate-400
                           hover:text-gray-800 dark:hover:text-slate-200 transition-colors pr-1"
              >
                {dayLabel}
              </button>
              {HOURS.map(h => {
                const tariff = schedule[dayIndex]![h]!
                return (
                  <div
                    key={h}
                    className={`w-6 h-5 rounded-sm cursor-pointer transition-opacity hover:opacity-75 ${
                      tariff === 'expensive' ? 'bg-red-500' : 'bg-emerald-500'
                    }`}
                    onMouseDown={(e) => onMouseDown(dayIndex, h, e)}
                    onMouseEnter={() => onMouseEnter(dayIndex, h)}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>

      <p className="text-gray-400 dark:text-slate-500 text-xs mt-3">
        ברירת מחדל: תעריף שעות שפל של חברת החשמל (יקר 17:00–22:00 ראשון–חמישי)
      </p>
    </div>
  )
}
