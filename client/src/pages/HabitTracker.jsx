import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Check, X, Calendar, TrendingUp, Clock } from 'lucide-react'
import api from '../api/axios'
import toast from 'react-hot-toast'

const HabitTracker = () => {
  const [habits, setHabits] = useState([])
  const [newHabit, setNewHabit] = useState({ name: '', category: 'health', frequency: 'daily' })
  const [showAddForm, setShowAddForm] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHabits()
  }, [])

  const fetchHabits = async () => {
    try {
      const response = await api.get('/habits')
      setHabits(response.data)
    } catch (error) {
      toast.error('Failed to load habits')
    } finally {
      setLoading(false)
    }
  }

  const addHabit = async (e) => {
    e.preventDefault()
    try {
      const response = await api.post('/habits', newHabit)
      setHabits([...habits, response.data])
      setNewHabit({ name: '', category: 'health', frequency: 'daily' })
      setShowAddForm(false)
      toast.success('Habit added successfully')
    } catch (error) {
      toast.error('Failed to add habit')
    }
  }

  const toggleHabit = async (habitId, date) => {
    try {
      const response = await api.patch(`/habits/${habitId}/toggle`, { date })
      setHabits(habits.map(h => h._id === habitId ? response.data : h))
    } catch (error) {
      toast.error('Failed to update habit')
    }
  }

  const deleteHabit = async (habitId) => {
    try {
      await api.delete(`/habits/${habitId}`)
      setHabits(habits.filter(h => h._id !== habitId))
      toast.success('Habit deleted')
    } catch (error) {
      toast.error('Failed to delete habit')
    }
  }

  const getCategoryColor = (category) => {
    const colors = {
      health: 'bg-green-500/20 text-green-400 border-green-500/30',
      productivity: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      learning: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      finance: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      social: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
    }
    return colors[category] || colors.health
  }

  // Generate last 7 days for the tracker
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return date.toISOString().split('T')[0]
  })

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
          <h1 className="text-3xl font-bold text-white">Habit Tracker</h1>
          <p className="text-gray-400 mt-1">Build better patterns for your future self</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Habit
        </button>
      </motion.div>

      {/* Add Habit Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={addHabit}
            className="glass-panel p-6 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Habit Name</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  placeholder="e.g., Morning Meditation"
                  value={newHabit.name}
                  onChange={(e) => setNewHabit({ ...newHabit, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                <select
                  className="input-field"
                  value={newHabit.category}
                  onChange={(e) => setNewHabit({ ...newHabit, category: e.target.value })}
                >
                  <option value="health">Health</option>
                  <option value="productivity">Productivity</option>
                  <option value="learning">Learning</option>
                  <option value="finance">Finance</option>
                  <option value="social">Social</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Frequency</label>
                <select
                  className="input-field"
                  value={newHabit.frequency}
                  onChange={(e) => setNewHabit({ ...newHabit, frequency: e.target.value })}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn-primary">Create Habit</button>
              <button 
                type="button" 
                onClick={() => setShowAddForm(false)}
                className="px-6 py-3 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Habits List */}
      <div className="grid grid-cols-1 gap-4">
        {habits.length === 0 ? (
          <div className="glass-panel p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-white mb-2">No habits yet</h3>
            <p className="text-gray-400">Start building your digital twin by tracking your daily habits</p>
          </div>
        ) : (
          habits.map((habit, index) => (
            <motion.div
              key={habit._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-panel p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getCategoryColor(habit.category)}`}>
                    {habit.category}
                  </div>
                  <h3 className="text-lg font-semibold text-white">{habit.name}</h3>
                  <span className="text-sm text-gray-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {habit.frequency}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-white">{habit.streak || 0}</p>
                    <p className="text-xs text-gray-400">day streak</p>
                  </div>
                  <button 
                    onClick={() => deleteHabit(habit._id)}
                    className="p-2 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Weekly Tracker */}
              <div className="flex items-center gap-2">
                {last7Days.map((date, dayIndex) => {
                  const isCompleted = habit.completedDates?.includes(date)
                  const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'narrow' })
                  
                  return (
                    <button
                      key={date}
                      onClick={() => toggleHabit(habit._id, date)}
                      className={`flex-1 p-3 rounded-lg border transition-all duration-200 ${
                        isCompleted
                          ? 'bg-primary-600 border-primary-500 text-white'
                          : 'bg-dark-800 border-gray-700 text-gray-500 hover:border-gray-600'
                      }`}
                    >
                      <span className="text-xs block mb-1 opacity-70">{dayName}</span>
                      {isCompleted ? (
                        <Check className="w-5 h-5 mx-auto" />
                      ) : (
                        <div className="w-5 h-5 mx-auto rounded-full border-2 border-current opacity-30"></div>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Impact Score */}
              <div className="mt-4 flex items-center gap-2 text-sm">
                <TrendingUp className="w-4 h-4 text-primary-400" />
                <span className="text-gray-400">
                  Impact on your digital twin: 
                  <span className="text-primary-400 font-medium ml-1">
                    +{habit.impactScore || 2.4}% behavioral alignment
                  </span>
                </span>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}

export default HabitTracker