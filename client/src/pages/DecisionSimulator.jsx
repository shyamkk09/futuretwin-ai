import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Brain,
  DollarSign,
  Heart,
  Briefcase
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import toast from 'react-hot-toast'
import SimulationChart from '../components/SimulationChart'

const decisionTypes = [
  { id: 'career', label: 'Career Change', icon: Briefcase, color: 'blue' },
  { id: 'financial', label: 'Major Purchase', icon: DollarSign, color: 'green' },
  { id: 'relocation', label: 'Relocation', icon: RefreshCw, color: 'purple' },
  { id: 'relationship', label: 'Relationship', icon: Heart, color: 'pink' },
  { id: 'education', label: 'Education', icon: Brain, color: 'yellow' },
]

const DecisionSimulator = () => {
  const navigate = useNavigate()

  const [selectedType, setSelectedType] = useState(null)
  const [scenario, setScenario] = useState('')
  const [parameters, setParameters] = useState({
    timeframe: 12,
    riskTolerance: 50,
    investment: 5000,
  })
  const [isSimulating, setIsSimulating] = useState(false)
  const [results, setResults] = useState(null)

  const runSimulation = async () => {
    if (!selectedType || !scenario.trim()) {
      toast.error('Please select a decision type and describe your scenario')
      return
    }

    setIsSimulating(true)

    try {
      const response = await api.post('/simulation/run', {
        decisionType: selectedType,
        scenario,
        parameters,
      })

      setResults(response.data)
      toast.success('Simulation completed successfully 🚀')

    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Simulation failed'
      )
    } finally {
      setIsSimulating(false)
    }
  }

  const goToHistory = () => {
    navigate('/history')
  }

  return (
    <div className="space-y-6">

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-white">Decision Simulator</h1>
        <p className="text-gray-400 mt-1">
          Simulate future outcomes using Monte Carlo AI
        </p>
      </motion.div>

      {/* Decision Types */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {decisionTypes.map((type) => {
          const Icon = type.icon
          const isSelected = selectedType === type.id

          return (
            <motion.button
              key={type.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelectedType(type.id)}
              className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                isSelected
                  ? 'bg-primary-500/20 border-primary-500 text-white'
                  : 'bg-dark-800 border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              <Icon className="w-8 h-8 mx-auto mb-2" />
              <span className="text-sm font-medium">{type.label}</span>
            </motion.button>
          )
        })}
      </div>

      {/* Form */}
      <div className="glass-panel p-6 space-y-6">

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Describe Your Scenario
          </label>
          <textarea
            className="input-field h-32 resize-none"
            placeholder="Describe your decision in detail..."
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Timeframe (months)
            </label>
            <input
              type="range"
              min="3"
              max="60"
              value={parameters.timeframe}
              onChange={(e) =>
                setParameters({
                  ...parameters,
                  timeframe: parseInt(e.target.value),
                })
              }
              className="w-full"
            />
            <div className="text-center text-primary-400 font-medium mt-1">
              {parameters.timeframe} months
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Risk Tolerance
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={parameters.riskTolerance}
              onChange={(e) =>
                setParameters({
                  ...parameters,
                  riskTolerance: parseInt(e.target.value),
                })
              }
              className="w-full"
            />
            <div className="text-center text-primary-400 font-medium mt-1">
              {parameters.riskTolerance}%
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Investment ($)
            </label>
            <input
              type="number"
              className="input-field"
              value={parameters.investment}
              onChange={(e) =>
                setParameters({
                  ...parameters,
                  investment: parseInt(e.target.value) || 0,
                })
              }
            />
          </div>

        </div>

        <button
          onClick={runSimulation}
          disabled={isSimulating}
          className="w-full btn-primary flex items-center justify-center gap-2 py-4 text-lg disabled:opacity-50"
        >
          {isSimulating ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              Running AI Simulation...
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              Run Simulation
            </>
          )}
        </button>

      </div>

      {/* Results */}
      <AnimatePresence>
        {results && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >

            <SimulationChart confidenceInterval={95} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              <div className="glass-panel p-6 text-center">
                <CheckCircle className="w-10 h-10 mx-auto text-green-400 mb-3" />
                <h3 className="text-white font-semibold">Success Probability</h3>
                <p className="text-4xl font-bold text-green-400">
                  {results.successProbability}%
                </p>
              </div>

              <div className="glass-panel p-6 text-center">
                <DollarSign className="w-10 h-10 mx-auto text-primary-400 mb-3" />
                <h3 className="text-white font-semibold">Projected Income</h3>
                <p className="text-4xl font-bold text-primary-400">
                  ${results.projectedIncome?.toLocaleString()}
                </p>
              </div>

              <div className="glass-panel p-6 text-center">
                <AlertTriangle className="w-10 h-10 mx-auto text-yellow-400 mb-3" />
                <h3 className="text-white font-semibold">Regret Score</h3>
                <p className="text-4xl font-bold text-yellow-400">
                  {results.regretScore}/10
                </p>
              </div>

            </div>

            <div className="glass-panel p-6">
              <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                <Brain className="w-5 h-5 text-primary-400" />
                AI Explanation
              </h3>
              <p className="text-gray-300 leading-relaxed">
                {results.explainability}
              </p>
            </div>

            <button
              onClick={goToHistory}
              className="w-full bg-gray-800 hover:bg-gray-700 py-3 rounded-xl text-white font-medium transition"
            >
              View in History
            </button>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}

export default DecisionSimulator
