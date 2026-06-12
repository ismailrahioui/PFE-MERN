import { useState } from 'react'

const PRIORITIES = ['all', 'low', 'medium', 'high', 'urgent']

function SearchFilter({ onSearch, onFilter }) {
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('all')
  const [showCompleted, setShowCompleted] = useState(true)

  const handleSearch = (value) => {
    setSearch(value)
    onSearch(value)
  }

  const handlePriority = (value) => {
    setPriority(value)
    onFilter({ priority: value, showCompleted })
  }

  const handleCompleted = (value) => {
    setShowCompleted(value)
    onFilter({ priority, showCompleted: value })
  }

  const priorityColor = {
    all: 'bg-gray-600 text-gray-300',
    low: 'bg-green-500/20 text-green-400',
    medium: 'bg-yellow-500/20 text-yellow-400',
    high: 'bg-orange-500/20 text-orange-400',
    urgent: 'bg-red-500/20 text-red-400',
  }

  return (
    <div className="flex flex-wrap items-center gap-3 mb-6 p-3 ">

      {/* Search */}
      <div className="relative flex-1 min-w-48">
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full bg-gray-700 text-white pl-9 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Rechercher une carte..."
        />
      </div>

      {/* Priority Filter */}
      <div className="flex gap-2 flex-wrap">
        {PRIORITIES.map(p => (
          <button
            key={p}
            onClick={() => handlePriority(p)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border-2 ${
              priority === p
                ? `${priorityColor[p]} border-current`
                : 'bg-gray-700 text-gray-400 border-transparent hover:border-gray-500'
            }`}
          >
            {p === 'all' ? 'Tous' : p}
          </button>
        ))}
      </div>

      {/* Show Completed Toggle */}
      <button
        onClick={() => handleCompleted(!showCompleted)}
        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
          showCompleted
            ? 'bg-blue-500/20 text-blue-400'
            : 'bg-gray-700 text-gray-400'
        }`}
      >
        {showCompleted ? 'Avec complétées' : 'Sans complétées'}
      </button>

    </div>
  )
}

export default SearchFilter