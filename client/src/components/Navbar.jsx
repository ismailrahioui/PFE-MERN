import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { LogOut,Sun,Moon  } from 'lucide-react';



function Navbar() {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()

  return (
    <nav className="bg-gray-800 border-b border-gray-700 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="text-xl font-bold text-white">
          TaskFlow
        </Link>
        <Link to="/dashboard" className="text-gray-300 hover:text-white text-sm transition-colors">
          Dashboard
        </Link>
        
        {/* Right side */}
        <div className="flex items-center gap-6">

          {/* 🎮 XP Bar */}
          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-gray-400">Level {user?.level}</p>
              <p className="text-xs text-yellow-400">{user?.xp} XP</p>
            </div>
            <div className="w-32 bg-gray-700 rounded-full h-2">
              <div
                className="bg-yellow-400 h-2 rounded-full transition-all duration-500"
                style={{ width: `${(user?.xp % 100)}%` }}
              />
            </div>
          </div>

          {/* Username */}
          <span className="text-gray-300 text-sm">
            {user?.username}
          </span>
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="text-xl hover:scale-110 transition-transform"
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? <Sun /> : <Moon color="#FFF" />}
          </button>
          {/* Logout */}
          <button
            onClick={logout}
            className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-4 py-2 rounded-lg text-sm transition-colors"
          >
           <LogOut /> 
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar