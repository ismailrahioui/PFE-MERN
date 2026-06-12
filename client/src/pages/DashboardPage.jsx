import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { User,FolderClosed,Target   } from 'lucide-react';


function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/stats')
      setStats(data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const xpToNextLevel = 100 - (user?.xp % 100)
  const xpProgress = user?.xp % 100
  const priorityColors = {
    low: '#4BBF6B',
    medium: '#D29034',
    high: '#CD5A91',
    urgent: '#B04632',
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-gray-400 text-xl">Chargement...</p>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">

      {/* Header */}
      <h1 className="text-2xl font-bold text-white mb-8">Dashboard</h1>

      {/* 🎮 XP Card */}
      <div className="bg-gray-800 rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-white font-bold text-xl flex justify-center"> <User/> {user?.username}</h2>
            <p className="text-yellow-400 font-semibold">Level {user?.level} 🎮</p>
          </div>
          <div className="text-right">
            <p className="text-gray-400 text-sm">{user?.xp} XP total</p>
            <p className="text-gray-400 text-sm">{xpToNextLevel} XP → Level {user?.level + 1}</p>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="w-full bg-gray-700 rounded-full h-4">
          <div
            className="bg-yellow-400 h-4 rounded-full transition-all duration-700 relative"
            style={{ width: `${xpProgress}%` }}
          >
            <span className="absolute right-2 top-0 text-xs text-gray-900 font-bold leading-4">
              {xpProgress}%
            </span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Boards', value: stats?.totalBoards, icon:<FolderClosed  size={64} color='#fff' /> , color: 'blue' },
          { label: 'Tâches créées', value: stats?.totalCards, icon: <FolderClosed size={64} color='#fff' />, color: 'purple' },
          { label: 'Complétées', value: stats?.completedCards, icon:<FolderClosed size={64} color='#fff' /> , color: 'green' },
          { label: 'En cours', value: stats?.pendingCards, icon: <FolderClosed size={64} color='#fff' />, color: 'yellow' },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="bg-gray-800 rounded-xl p-5 ">
            <p className="text-3xl mb-2 flex justify-center">{icon}</p>
            <p className="text-2xl font-bold text-white">{value ?? 0}</p>
            <p className="text-gray-400 text-sm">{label}</p>
          </div>
        ))}
      </div>

      {/* Priority Distribution */}
      {stats?.byPriority && (
        <div className="bg-gray-800 rounded-2xl p-6 mb-6">
          <h3 className="text-white font-semibold mb-4 flex justify-center"><Target/> Tâches par priorité</h3>
          <div className="space-y-3">
            {Object.entries(stats.byPriority).map(([priority, count]) => (
              <div key={priority} className="flex items-center gap-3">
                <span className="text-gray-400 text-sm w-16 capitalize">{priority}</span>
                <div className="flex-1 bg-gray-700 rounded-full h-3">
                  <div
                    className="h-3 rounded-full transition-all duration-700"
                    style={{
                      width: `${stats.totalCards ? (count / stats.totalCards) * 100 : 0}%`,
                      backgroundColor: priorityColors[priority]
                    }}
                  />
                </div>
                <span className="text-white text-sm font-medium w-6">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completion Rate */}
      <div className="bg-gray-800 rounded-2xl p-6">
        <h3 className="text-white font-semibold mb-4">Taux de completion</h3>
        <div className="flex items-center gap-6">
          {/* Circle */}
          <div className="relative w-24 h-24">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#374151" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15.9" fill="none"
                stroke="#4BBF6B" strokeWidth="3"
                strokeDasharray={`${stats?.completionRate ?? 0} 100`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-white font-bold">
              {stats?.completionRate ?? 0}%
            </span>
          </div>
          <div>
            <p className="text-white font-medium">
              {stats?.completedCards} / {stats?.totalCards} tâches complétées
            </p>
            <p className="text-gray-400 text-sm mt-1">
              {stats?.completionRate >= 80
                ? ' Excellent travail!'
                : stats?.completionRate >= 50
                ? ' Continuez!'
                : 'Vous pouvez le faire!'}
            </p>
          </div>
        </div>
      </div>

    </div>
  )
}

export default DashboardPage