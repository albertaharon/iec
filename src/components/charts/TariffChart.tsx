import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'
import type { TariffStats } from '../../types'

interface Props {
  stats: TariffStats
}

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean
  payload?: { name?: string; value?: number; color?: string }[]
  label?: string
}) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700
                    rounded-xl px-4 py-3 text-sm shadow-xl">
      <p className="text-gray-700 dark:text-slate-300 font-semibold mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-medium">
          {p.name}: {(p.value ?? 0).toFixed(2)} kWh
        </p>
      ))}
    </div>
  )
}

export default function TariffChart({ stats }: Props) {
  const [cheapPct, setCheapPct] = useState(80)

  const { weeklyByDay, weeklyTotalCheap, weeklyTotalExpensive } = stats
  const total = Math.round((weeklyTotalCheap + weeklyTotalExpensive) * 100) / 100
  const expPct = total > 0 ? Math.round((weeklyTotalExpensive / total) * 100) : 0
  const cheapFactor = cheapPct / 100
  const weightedRaw = cheapFactor * weeklyTotalCheap + weeklyTotalExpensive
  const weightedKwh = Math.round(weightedRaw * 100) / 100
  const weightedRatio = total > 0 ? Math.round((weightedRaw / total) * 1000) / 1000 : 0

  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-gray-900 dark:text-slate-200 font-semibold">
            צריכה ממוצעת לפי תעריף — שבועי
          </h2>
          {/* Cheap factor control */}
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg px-3 py-1.5" dir="ltr">
            <span className="text-gray-400 dark:text-slate-500 text-xs whitespace-nowrap">עלות שעת זול:</span>
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              value={cheapPct}
              onChange={e => {
                const v = Math.min(100, Math.max(0, Number(e.target.value)))
                setCheapPct(v)
              }}
              className="w-12 bg-transparent text-sm font-semibold text-emerald-600 dark:text-emerald-400
                         focus:outline-none text-center"
            />
            <span className="text-gray-400 dark:text-slate-500 text-xs">% מיקר</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-sm">
          <div className="text-center">
            <p className="text-emerald-600 dark:text-emerald-400 font-bold text-lg">
              {weeklyTotalCheap.toFixed(1)}
            </p>
            <p className="text-gray-400 dark:text-slate-500 text-xs">kWh זול</p>
          </div>
          <div className="text-center">
            <p className="text-red-600 dark:text-red-400 font-bold text-lg">
              {weeklyTotalExpensive.toFixed(1)}
            </p>
            <p className="text-gray-400 dark:text-slate-500 text-xs">kWh יקר</p>
          </div>
          <div className="text-center">
            <p className="text-gray-700 dark:text-slate-300 font-bold text-lg">{expPct}%</p>
            <p className="text-gray-400 dark:text-slate-500 text-xs">בשעות יקרות</p>
          </div>
          <div className="text-center border-r border-l border-gray-200 dark:border-slate-700 px-4">
            <p className="text-blue-600 dark:text-blue-400 font-bold text-lg">
              {total.toFixed(1)}
            </p>
            <p className="text-gray-400 dark:text-slate-500 text-xs">סך הכל kWh</p>
            <p className="text-gray-300 dark:text-slate-600 text-xs">(לא משוקלל)</p>
          </div>
          <div className="text-center">
            <p className="text-amber-600 dark:text-amber-400 font-bold text-lg">
              {weightedKwh.toFixed(1)}
            </p>
            <p className="text-gray-400 dark:text-slate-500 text-xs">kWh משוקלל</p>
            <p className="text-gray-300 dark:text-slate-600 text-xs">(זול×{cheapFactor.toFixed(2)} + יקר)</p>
          </div>
          <div className="text-center">
            <p className="text-purple-600 dark:text-purple-400 font-bold text-lg">
              {weightedRatio.toFixed(3)}
            </p>
            <p className="text-gray-400 dark:text-slate-500 text-xs">משוקלל÷סך הכל</p>
          </div>
        </div>
      </div>

      {/* Chart always LTR */}
      <div dir="ltr">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={weeklyByDay} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis
              dataKey="day"
              tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--chart-axis-line)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              unit=" kWh"
              width={68}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--chart-cursor)' }} />
            <Legend
              formatter={(value) => (
                <span style={{ color: 'var(--chart-axis)', fontSize: 12 }}>{value}</span>
              )}
            />
            <Bar dataKey="cheapAvg" name="שעות זול" fill="#22c55e" fillOpacity={0.85} radius={[3, 3, 0, 0]} />
            <Bar dataKey="expensiveAvg" name="שעות יקר" fill="#ef4444" fillOpacity={0.85} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="text-gray-400 dark:text-slate-500 text-xs mt-2">
        ממוצע לפי מספר פעמי הופעת כל יום בנתונים
      </p>
    </div>
  )
}
