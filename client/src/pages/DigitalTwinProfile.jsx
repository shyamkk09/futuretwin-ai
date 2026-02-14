import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Brain, Shield, TrendingUp, Activity } from "lucide-react"
import api from "../api/axios"
import toast from "react-hot-toast"

const DigitalTwinProfile = () => {
  const [vector, setVector] = useState(null)
  const [confidence, setConfidence] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchVector = async () => {
      try {
        const res = await api.get("/simulation/behavior-vector")
        setVector(res.data.vector)
        setConfidence(res.data.confidence)
      } catch (error) {
        toast.error("Failed to load digital twin profile")
      } finally {
        setLoading(false)
      }
    }

    fetchVector()
  }, [])

  if (loading) {
    return (
      <div className="text-center text-gray-400 mt-20">
        Loading Digital Twin...
      </div>
    )
  }

  if (!vector) {
    return (
      <div className="text-center text-gray-400 mt-20">
        No behavioral data available yet.
      </div>
    )
  }

  return (
    <div className="space-y-8">

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-white">
          🧠 Digital Twin Profile
        </h1>
        <p className="text-gray-400 mt-1">
          Your AI behavioral identity based on decisions & habits
        </p>
      </motion.div>

      {/* Behavior Dimensions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <ProfileCard 
          icon={Activity}
          title="Consistency"
          value={vector.consistency}
          color="green"
        />

        <ProfileCard 
          icon={Shield}
          title="Risk Taking"
          value={vector.risk_taking || vector.riskTaking}
          color="yellow"
        />

        <ProfileCard 
          icon={TrendingUp}
          title="Learning"
          value={vector.learning}
          color="blue"
        />

      </div>

      {/* Confidence Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-panel p-6"
      >
        <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary-400" />
          Twin Confidence Level
        </h3>

        <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
          <div
            className="bg-primary-500 h-4"
            style={{ width: `${confidence * 100}%` }}
          />
        </div>

        <p className="text-gray-400 mt-2">
          {Math.round(confidence * 100)}% model accuracy confidence
        </p>
      </motion.div>

      {/* AI Insight */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-panel p-6"
      >
        <h3 className="text-white font-semibold mb-3">
          AI Personality Insight
        </h3>

        <p className="text-gray-300 leading-relaxed">
          Based on your behavioral history, you demonstrate 
          a balanced but cautious decision-making pattern. 
          You tend to evaluate long-term outcomes before acting 
          and show moderate risk tolerance. As your data grows, 
          your Digital Twin will become increasingly precise.
        </p>
      </motion.div>

    </div>
  )
}

const ProfileCard = ({ icon: Icon, title, value, color }) => {
  const percentage = Math.round(value * 100)

  return (
    <div className="glass-panel p-6 text-center">
      <Icon className={`w-10 h-10 mx-auto mb-3 text-${color}-400`} />
      <h3 className="text-white font-semibold">{title}</h3>
      <p className={`text-4xl font-bold text-${color}-400`}>
        {percentage}%
      </p>
    </div>
  )
}

export default DigitalTwinProfile
