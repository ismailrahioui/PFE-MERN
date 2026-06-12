import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

const COLORS = [
  '#0079BF', '#D29034', '#519839', '#B04632',
  '#89609E', '#CD5A91', '#4BBF6B', '#00AECC'
]

function BoardsPage() {
  const [boards, setBoards] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', color: COLORS[0] })
  const navigate = useNavigate()

  // Fetch boards
  useEffect(() => {
    fetchBoards()
  }, [])

  const fetchBoards = async () => {
    try {
      const { data } = await api.get('/boards')
      setBoards(data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const createBoard = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/boards', form)
      setBoards([...boards, data])
      setShowModal(false)
      setForm({ title: '', description: '', color: COLORS[0] })
    } catch (error) {
      console.error(error)
    }
  }

  const deleteBoard = async (id) => {
    if (!confirm('Supprimer ce board?')) return
    try {
      await api.delete(`/boards/${id}`)
      setBoards(boards.filter(b => b._id !== id))
    } catch (error) {
      console.error(error)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-gray-400 text-xl">Chargement...</p>
    </div>
  )

  return (
    <div className="max-w-7xl h-[88vh] mx-auto px-6 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">Mes Boards</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium transition-colors"
        >
          + Nouveau Board
        </button>
      </div>

      {/* Boards Grid */}
      {boards.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400 text-xl mb-4">Aucun board pour l'instant</p>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            Créer votre premier board
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {boards.map(board => (
            <div
              key={board._id}
              onClick={() => navigate(`/board/${board._id}`)}
              className="relative rounded-xl p-5 cursor-pointer hover:opacity-90 transition-opacity h-32 flex flex-col justify-between"
              style={{ backgroundColor: board.color }}
            >
              <h3 className="text-white font-bold text-lg">{board.title}</h3>
              {board.description && (
                <p className="text-white/70 text-sm">{board.description}</p>
              )}
              <button
                onClick={(e) => { e.stopPropagation(); deleteBoard(board._id) }}
                className="absolute top-3 right-3 text-white/50 hover:text-white text-lg"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modal — Create Board */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
          <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-6">Nouveau Board</h2>

            <form onSubmit={createBoard} className="space-y-4">
              <div>
                <label className="block text-gray-300 text-sm mb-2">Titre</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                  placeholder="Mon projet..."
                  required
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">Description</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                  placeholder="Description optionnelle..."
                />
              </div>

              {/* Color Picker */}
              <div>
                <label className="block text-gray-300 text-sm mb-2">Couleur</label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm({ ...form, color })}
                      className="w-8 h-8 rounded-full border-2 transition-all"
                      style={{
                        backgroundColor: color,
                        borderColor: form.color === color ? 'white' : 'transparent'
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div
                className="w-full h-16 rounded-lg flex items-center px-4"
                style={{ backgroundColor: form.color }}
              >
                <span className="text-white font-bold">{form.title || 'Preview...'}</span>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors"
                >
                  Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default BoardsPage