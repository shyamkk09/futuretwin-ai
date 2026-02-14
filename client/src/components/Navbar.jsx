import { useAuth } from '../context/AuthContext'
import { Bell, User, LogOut } from 'lucide-react'
import { motion } from 'framer-motion'

const Navbar = () => {
  const { user, logout } = useAuth()

  return (
    <motion.nav 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="h-16 bg-dark-800/50 backdrop-blur-lg border-b border-gray-700/50 flex items-center justify-between px-6"
    >
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold gradient-text">FutureTwin AI</h1>
        <span className="text-xs px-2 py-1 bg-primary-600/20 text-primary-400 rounded-full border border-primary-600/30">
          Beta
        </span>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors relative">
          <Bell className="w-5 h-5 text-gray-400" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        
        <div className="flex items-center gap-3 pl-4 border-l border-gray-700">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-white">{user?.name}</p>
            <p className="text-xs text-gray-400">{user?.email}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <button 
            onClick={logout}
            className="p-2 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.nav>
  )
}

export default Navbar