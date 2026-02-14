import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

const StatCard = ({ title, value, change, changeType, icon: Icon, delay = 0 }) => {
  const getChangeIcon = () => {
    if (changeType === 'positive') return <TrendingUp className="w-4 h-4 text-green-400" />
    if (changeType === 'negative') return <TrendingDown className="w-4 h-4 text-red-400" />
    return <Minus className="w-4 h-4 text-gray-400" />
  }

  const getChangeColor = () => {
    if (changeType === 'positive') return 'text-green-400'
    if (changeType === 'negative') return 'text-red-400'
    return 'text-gray-400'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="glass-panel p-6 hover:border-primary-500/30 transition-colors"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 bg-primary-600/10 rounded-lg">
          <Icon className="w-6 h-6 text-primary-400" />
        </div>
        {change && (
          <div className={`flex items-center gap-1 ${getChangeColor()}`}>
            {getChangeIcon()}
            <span className="text-sm font-medium">{change}</span>
          </div>
        )}
      </div>
      <h3 className="text-gray-400 text-sm font-medium mb-1">{title}</h3>
      <p className="text-2xl font-bold text-white">{value}</p>
    </motion.div>
  )
}

export default StatCard