import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, 
  Activity, 
  Brain, 
  Target,
  Zap,
  Clock
} from 'lucide-react'
import StatCard from '../components/StatCard'
import SimulationChart from '../components/SimulationChart'
import api from '../api/axios'

const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [recentSimulations, setRecentSimulations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, simsRes] = await Promise.all([
        api.get('/profile/stats'),
        api.get('/simulation/recent')
      ])
      setStats(statsRes.data)
      setRecentSimulations(simsRes.data)
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Sample simulation data for the chart
  const simulationData = [
    { month: 1, projection: 5000, upperBound: 5500, lowerBound: 4500, probability: 0.65 },
    { month: 2, projection: 5200, upperBound: 5800, lowerBound: 4600, probability: 0.68 },
    { month: 3, projection: 5400, upperBound: 6200, lowerBound: 4600, probability: 0.70 },
    { month: 4, projection: 5800, upperBound: 6800, lowerBound: 4800, probability: 0.72 },
    { month: 5, projection: 6100, upperBound: 7300, lowerBound: 4900, probability: 0.75 },
    { month: 6, projection: 6500, upperBound: 7900, lowerBound: 5100, probability: 0.78 },
    { month: 7, projection: 6900, upperBound: 8500, lowerBound: 5300, probability: 0.80 },
    { month: 8, projection: 7400, upperBound: 9200, lowerBound: 5600, probability: 0.82 },
    { month: 9, projection: 7900, upperBound: 9900, lowerBound: 5900, probability: 0.84 },
    { month: 10, projection: 8500, upperBound: 10700, lowerBound: 6300, probability: 0.86 },
    { month: 11, projection: 9200, upperBound: 11600, lowerBound: 6800, probability: 0.88 },
    { month: 12, projection: 10000, upperBound: 12600, lowerBound: 7400, probability: 0.90 },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1">Your digital twin overview and insights</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Zap className="w-4 h-4" />
          New Simulation
        </button>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Behavioral Score"
          value={stats?.behavioralScore || "78/100"}
          change="+5.2%"
          changeType="positive"
          icon={Brain}
          delay={0}
        />
        <StatCard
          title="Risk Tolerance"
          value={stats?.riskTolerance || "Medium-High"}
          change="+2.1%"
          changeType="positive"
          icon={Activity}
          delay={0.1}
        />
        <StatCard
          title="Active Simulations"
          value={stats?.activeSimulations || "12"}
          change="+3"
          changeType="positive"
          icon={Target}
          delay={0.2}
        />
        <StatCard
          title="Projected Growth"
          value={stats?.projectedGrowth || "+24%"}
          change="+8.4%"
          changeType="positive"
          icon={TrendingUp}
          delay={0.3}
        />
      </div>

      {/* Main Chart */}
      <SimulationChart 
        data={simulationData} 
        confidenceInterval={95}
      />

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-panel p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Recent Simulations</h3>
          <div className="space-y-4">
            {recentSimulations.length > 0 ? (
              recentSimulations.map((sim, index) => (
                <div 
                  key={sim._id || index}
                  className="flex items-center justify-between p-4 bg-dark-800/50 rounded-lg hover:bg-dark-800 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-600/20 flex items-center justify-center">
                      <Brain className="w-5 h-5 text-primary-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">{sim.scenario}</p>
                      <p className="text-sm text-gray-400">{sim.decisionType}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-green-400">{sim.successProbability}%</p>
                    <p className="text-xs text-gray-500">{new Date(sim.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            ) : (
              [1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-dark-800/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-600/20 flex items-center justify-center">
                      <Brain className="w-5 h-5 text-primary-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">Career Change Analysis</p>
                      <p className="text-sm text-gray-400">Professional Decision</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-green-400">78.5%</p>
                    <p className="text-xs text-gray-500">2 hours ago</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-panel p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Upcoming Milestones</h3>
          <div className="space-y-4">
            {[
              { title: 'Skill Mastery Prediction', date: '3 months', progress: 65 },
              { title: 'Financial Independence', date: '18 months', progress: 42 },
              { title: 'Career Transition Window', date: '6 months', progress: 78 },
              { title: 'Optimal Investment Period', date: '2 months', progress: 89 },
            ].map((milestone, index) => (
              <div key={index} className="p-4 bg-dark-800/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary-400" />
                    <span className="font-medium text-white">{milestone.title}</span>
                  </div>
                  <span className="text-sm text-gray-400">{milestone.date}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-primary-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${milestone.progress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-2">{milestone.progress}% probability achieved</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Dashboard