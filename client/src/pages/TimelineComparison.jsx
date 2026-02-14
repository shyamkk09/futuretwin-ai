import { useState } from 'react'
import { motion } from 'framer-motion'
import { GitCompare, Clock, ArrowRight, Save, Share2 } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'
import toast from 'react-hot-toast'

const TimelineComparison = () => {
  const [scenarios, setScenarios] = useState([
    { id: 1, name: 'Current Path', color: '#3b82f6', active: true },
    { id: 2, name: 'Alternative A', color: '#10b981', active: true },
    { id: 3, name: 'Alternative B', color: '#f59e0b', active: false },
  ])

  // Sample comparison data
  const comparisonData = [
    { month: 'Jan', current: 5000, altA: 5000, altB: 5000 },
    { month: 'Feb', current: 5200, altA: 5100, altB: 5300 },
    { month: 'Mar', current: 5400, altA: 5300, altB: 5700 },
    { month: 'Apr', current: 5600, altA: 5600, altB: 6200 },
    { month: 'May', current: 5800, altA: 6000, altB: 6800 },
    { month: 'Jun', current: 6000, altA: 6500, altB: 7500 },
    { month: 'Jul', current: 6200, altA: 7200, altB: 8400 },
    { month: 'Aug', current: 6400, altA: 8000, altB: 9500 },
    { month: 'Sep', current: 6600, altA: 8900, altB: 10800 },
    { month: 'Oct', current: 6800, altA: 9900, altB: 12200 },
    { month: 'Nov', current: 7000, altA: 11000, altB: 13800 },
    { month: 'Dec', current: 7200, altA: 12200, altB: 15600 },
  ]

  const toggleScenario = (id) => {
    setScenarios(scenarios.map(s => 
      s.id === id ? { ...s, active: !s.active } : s
    ))
  }

  const saveComparison = () => {
    toast.success('Timeline comparison saved to your profile')
  }

  const shareComparison = () => {
    toast.success('Share link copied to clipboard')
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-white">Timeline Comparison</h1>
          <p className="text-gray-400 mt-1">Compare multiple future scenarios side by side</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={saveComparison}
            className="px-4 py-2 bg-dark-800 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
          <button 
            onClick={shareComparison}
            className="btn-primary flex items-center gap-2"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      </motion.div>

      {/* Scenario Toggles */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <GitCompare className="w-5 h-5 text-primary-400" />
          Active Scenarios
        </h3>
        <div className="flex flex-wrap gap-4">
          {scenarios.map((scenario) => (
            <button
              key={scenario.id}
              onClick={() => toggleScenario(scenario.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all duration-200 ${
                scenario.active
                  ? 'bg-dark-800 border-gray-600'
                  : 'bg-dark-800/50 border-gray-800 opacity-50'
              }`}
            >
              <div 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: scenario.color }}
              ></div>
              <span className="text-white font-medium">{scenario.name}</span>
              {scenario.active && (
                <div className="w-2 h-2 rounded-full bg-green-400"></div>
              )}
            </button>
          ))}
          <button className="flex items-center gap-2 px-4 py-3 border-2 border-dashed border-gray-600 text-gray-400 rounded-lg hover:border-gray-500 hover:text-gray-300 transition-colors">
            <span className="text-xl">+</span>
            Add Scenario
          </button>
        </div>
      </div>

      {/* Comparison Chart */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white">12-Month Projection Comparison</h3>
            <p className="text-sm text-gray-400">Financial outcomes across different life paths</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Clock className="w-4 h-4" />
            <span>Updated 2 hours ago</span>
          </div>
        </div>

        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis 
                dataKey="month" 
                stroke="#64748b"
                tick={{ fill: '#64748b' }}
              />
              <YAxis 
                stroke="#64748b"
                tick={{ fill: '#64748b' }}
                tickFormatter={(value) => `$${value / 1000}k`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #334155',
                  borderRadius: '8px'
                }}
                formatter={(value) => [`$${value.toLocaleString()}`, '']}
              />
              <Legend />
              
              {scenarios[0].active && (
                <Line 
                  type="monotone" 
                  dataKey="current" 
                  stroke={scenarios[0].color}
                  strokeWidth={3}
                  name={scenarios[0].name}
                  dot={{ r: 4 }}
                />
              )}
              {scenarios[1].active && (
                <Line 
                  type="monotone" 
                  dataKey="altA" 
                  stroke={scenarios[1].color}
                  strokeWidth={3}
                  name={scenarios[1].name}
                  dot={{ r: 4 }}
                />
              )}
              {scenarios[2].active && (
                <Line 
                  type="monotone" 
                  dataKey="altB" 
                  stroke={scenarios[2].color}
                  strokeWidth={3}
                  name={scenarios[2].name}
                  dot={{ r: 4 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Key Differences */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { 
            label: 'Risk Level', 
            current: 'Low', 
            altA: 'Medium', 
            altB: 'High',
            impact: 'Alternative B has 3.2x volatility'
          },
          { 
            label: 'Time to Goal', 
            current: '48 months', 
            altA: '24 months', 
            altB: '18 months',
            impact: 'Alternative B reaches target fastest'
          },
          { 
            label: 'Regret Probability', 
            current: '12%', 
            altA: '8%', 
            altB: '15%',
            impact: 'Alternative A has lowest regret score'
          },
        ].map((diff, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
            className="glass-panel p-6"
          >
            <h4 className="text-sm font-medium text-gray-400 mb-3">{diff.label}</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-blue-400">{diff.current}</span>
                <ArrowRight className="w-4 h-4 text-gray-600" />
                <span className="text-green-400">{diff.altA}</span>
                <ArrowRight className="w-4 h-4 text-gray-600" />
                <span className="text-yellow-400">{diff.altB}</span>
              </div>
              <p className="text-xs text-gray-500 mt-2 pt-2 border-t border-gray-700">
                {diff.impact}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default TimelineComparison