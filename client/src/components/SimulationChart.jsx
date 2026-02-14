import { useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  Legend
} from 'recharts'
import { motion } from 'framer-motion'

const SimulationChart = ({ data, confidenceInterval }) => {
  const [hoveredData, setHoveredData] = useState(null)

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-800 border border-gray-700 p-4 rounded-lg shadow-xl">
          <p className="text-gray-400 text-sm mb-2">Month {label}</p>
          <div className="space-y-1">
            <p className="text-primary-400 font-medium">
              Projected: ${payload[0].value?.toLocaleString()}
            </p>
            <p className="text-gray-500 text-xs">
              Confidence: {confidenceInterval}%
            </p>
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="glass-panel p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white">Monte Carlo Simulation Results</h3>
          <p className="text-sm text-gray-400">1000 simulation runs aggregated</p>
        </div>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary-500"></div>
            <span className="text-gray-400">Mean Projection</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary-500/20"></div>
            <span className="text-gray-400">Confidence Interval</span>
          </div>
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} onMouseMove={(e) => setHoveredData(e.activePayload)}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
            <XAxis 
              dataKey="month" 
              stroke="#64748b"
              tick={{ fill: '#64748b' }}
              tickLine={{ stroke: '#64748b' }}
            />
            <YAxis 
              stroke="#64748b"
              tick={{ fill: '#64748b' }}
              tickLine={{ stroke: '#64748b' }}
              tickFormatter={(value) => `$${value / 1000}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            
            {/* Confidence interval area */}
            <ReferenceArea
              x1={0}
              x2={data.length - 1}
              y1={data[0]?.lowerBound}
              y2={data[0]?.upperBound}
              fill="#3b82f6"
              fillOpacity={0.1}
            />
            
            <Line
              type="monotone"
              dataKey="projection"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#60a5fa', strokeWidth: 2 }}
              name="Projected Outcome"
            />
            <Line
              type="monotone"
              dataKey="upperBound"
              stroke="#3b82f6"
              strokeWidth={1}
              strokeDasharray="5 5"
              dot={false}
              name="Upper Bound (95%)"
            />
            <Line
              type="monotone"
              dataKey="lowerBound"
              stroke="#3b82f6"
              strokeWidth={1}
              strokeDasharray="5 5"
              dot={false}
              name="Lower Bound (95%)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {hoveredData && (
        <div className="mt-4 p-4 bg-dark-800/50 rounded-lg border border-gray-700">
          <p className="text-sm text-gray-400">
            At month {hoveredData[0]?.payload?.month}, the model predicts a 
            <span className="text-primary-400 font-medium"> {(hoveredData[0]?.payload?.probability * 100).toFixed(1)}% </span>
            probability of positive outcome based on current behavioral patterns.
          </p>
        </div>
      )}
    </motion.div>
  )
}

export default SimulationChart