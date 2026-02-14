import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import ProtectedRoute from './routes/ProtectedRoute'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import HabitTracker from './pages/HabitTracker'
import DecisionSimulator from './pages/DecisionSimulator'
import TimelineComparison from './pages/TimelineComparison'
import ProfileAnalytics from './pages/ProfileAnalytics'
import DigitalTwinProfile from './pages/DigitalTwinProfile'

function App() {
  return (
    <div className="min-h-screen bg-dark-950">
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#fff',
            border: '1px solid #334155',
          },
        }}
      />
      
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Routes with Layout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/habits" element={<HabitTracker />} />
            <Route path="/simulator" element={<DecisionSimulator />} />
            <Route path="/timeline" element={<TimelineComparison />} />
            <Route path="/digital-twin" element={<DigitalTwinProfile />} />
            <Route path="/profile" element={<ProfileAnalytics />} />
          </Route>
        </Route>
      </Routes>
    </div>
  )
}

// Layout component with Navbar and Sidebar
function Layout() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/habits" element={<HabitTracker />} />
            <Route path="/simulator" element={<DecisionSimulator />} />
            <Route path="/timeline" element={<TimelineComparison />} />
            <Route path="/profile" element={<ProfileAnalytics />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default App