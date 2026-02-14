import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  CalendarCheck, 
  GitBranch, 
  GitCompare, 
  UserCircle,
  Sparkles
} from 'lucide-react'
import { motion } from 'framer-motion'

const menuItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/habits', label: 'Habit Tracker', icon: CalendarCheck },
  { path: '/simulator', label: 'Decision Simulator', icon: GitBranch },
  { path: '/timeline', label: 'Timeline Comparison', icon: GitCompare },
  { path: '/profile', label: 'Profile Analytics', icon: UserCircle },
]

const Sidebar = () => {
  return (
    <motion.aside 
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-64 bg-dark-900 border-r border-gray-700/50 flex flex-col"
    >
      <div className="p-6 border-b border-gray-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/25">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-white">FutureTwin</h2>
            <p className="text-xs text-gray-400">AI Digital Twin</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-600/20 text-primary-400 border border-primary-600/30'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="p-4 border-t border-gray-700/50">
        <div className="glass-panel p-4">
          <p className="text-xs text-gray-400 mb-2">Simulation Credits</p>
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-white">1,240</span>
            <span className="text-xs text-green-400">+12 this week</span>
          </div>
        </div>
      </div>
    </motion.aside>
  )
}

export default Sidebar