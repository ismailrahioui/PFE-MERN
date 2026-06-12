import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import api from '../services/api'
import useSocket from '../hooks/useSocket'
import SearchFilter from '../components/SearchFilter'
import { Check,Undo  } from 'lucide-react';


function BoardPage() {
    const { id } = useParams()
    const [board, setBoard] = useState(null)
    const [lists, setLists] = useState([])
    const [cards, setCards] = useState({}) // { listId: [cards] }
    const [loading, setLoading] = useState(true)
    const [newListTitle, setNewListTitle] = useState('')
    const [showAddList, setShowAddList] = useState(false)
    const [newCardTitle, setNewCardTitle] = useState({}) // { listId: '' }
    const [newCardPriority, setNewCardPriority] = useState({}) // { listId: 'medium' }
    const [showAddCard, setShowAddCard] = useState({}) // { listId: bool }
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState({ priority: 'all', showCompleted: true })
    const xpByPriority = { low: 10, medium: 20, high: 30, urgent: 50 }


    useEffect(() => {
        fetchBoardData()
    }, [id])

    // 📥 Fetch kol data
    const fetchBoardData = async () => {
        try {
        const { data: boardData } = await api.get(`/boards/${id}`)
        setBoard(boardData)

        const { data: listsData } = await api.get(`/lists/${id}`)
        setLists(listsData)

        // Fetch cards dyal kol list
        const cardsObj = {}
        await Promise.all(
            listsData.map(async (list) => {
            const { data: cardsData } = await api.get(`/cards/${list._id}`)
            cardsObj[list._id] = cardsData
            })
        )
        setCards(cardsObj)
        } catch (error) {
        console.error(error)
        } finally {
        setLoading(false)
        }
    }

    // ➕ Add List
    const addList = async (e) => {
        e.preventDefault()
        if (!newListTitle.trim()) return
        try {
            const { data } = await api.post('/lists', { title: newListTitle, boardId: id })
            setLists([...lists, data])
            setCards({ ...cards, [data._id]: [] })
            setNewListTitle('')
            setShowAddList(false)
            // 🔴 Emit
            socket?.emit('list-created', { boardId: id, list: data })
        } catch (error) {
            console.error(error)
        }
    }

    // ➕ Add Card
   const addCard = async (listId) => {
  if (!newCardTitle[listId]?.trim()) return
  const priority = newCardPriority[listId] || 'medium'
  try {
    const { data } = await api.post('/cards', {
      title: newCardTitle[listId],
      listId,
      boardId: id,
      priority,
      xpReward: xpByPriority[priority],
    })
    setCards({ ...cards, [listId]: [...(cards[listId] || []), data] })
    setNewCardTitle({ ...newCardTitle, [listId]: '' })
    setNewCardPriority({ ...newCardPriority, [listId]: 'medium' })
    setShowAddCard({ ...showAddCard, [listId]: false })
    socket?.emit('card-created', { boardId: id, card: data, listId })
  } catch (error) {
    console.error(error)
  }
}

    const deleteCard = async (cardId, listId) => {
            try {
                await api.delete(`/cards/${cardId}`)
                setCards({
                ...cards,
                [listId]: cards[listId].filter(c => c._id !== cardId)
                })
                // 🔴 Emit
                socket?.emit('card-deleted', { boardId: id, cardId, listId })
            } 
            catch (error) {
                console.error(error)
            }
    }

    const deleteList = async (listId) => {
        if (!confirm('Supprimer cette liste?')) return
            try {
                await api.delete(`/lists/${listId}`)
                setLists(lists.filter(l => l._id !== listId))
                const newCards = { ...cards }
                delete newCards[listId]
                setCards(newCards)
                // 🔴 Emit
                socket?.emit('list-deleted', { boardId: id, listId })
            } catch (error) {
                console.error(error)
            }
    }

    // ✅ Complete Card + XP
  const completeCard = async (cardId, listId) => {
  try {
    const { data } = await api.put(`/cards/${cardId}/complete`)

    setCards({
      ...cards,
      [listId]: cards[listId].map(c => c._id === cardId ? data.card : c)
    })

    // Update XP f localStorage
    const storedUser = JSON.parse(localStorage.getItem('user'))
    const updatedUser = { ...storedUser, xp: data.newXP, level: data.newLevel }
    localStorage.setItem('user', JSON.stringify(updatedUser))
    window.dispatchEvent(new Event('storage'))

    // Notification
    // if (data.action === 'completed') {
    //   alert(`✅ +${data.xpGained} XP!${data.levelUp ? ' 🎉 LEVEL UP!' : ''}`)
    // } else {
    //   alert(`🔄 -${Math.abs(data.xpGained)} XP — Tâche remise en cours`)
    // }

  } catch (error) {
    console.error(error)
  }
}
    // 🔀 Drag & Drop
    const onDragEnd = async (result) => {
        const { destination, source, draggableId } = result
        if (!destination) return
        if (destination.droppableId === source.droppableId &&
            destination.index === source.index) return

        const sourceListId = source.droppableId
        const destListId = destination.droppableId
        const sourceCards = [...(cards[sourceListId] || [])]
        const destCards = sourceListId === destListId
        ? sourceCards
        : [...(cards[destListId] || [])]

        const [movedCard] = sourceCards.splice(source.index, 1)
        destCards.splice(destination.index, 0, movedCard)

        // Update state immediately (optimistic)
        if (sourceListId === destListId) {
        setCards({ ...cards, [sourceListId]: destCards })
        } else {
        setCards({ ...cards, [sourceListId]: sourceCards, [destListId]: destCards })
        }

        // Update backend
        try {
            await api.put(`/cards/${draggableId}/move`, {
                listId: destListId,
                position: destination.index,
            })
            // 🔴 Emit
            socket?.emit('card-moved', {
                boardId: id,
                cardId: draggableId,
                listId: destListId,
                sourceListId,
                position: destination.index,
            })
            } catch (error) {
            console.error(error)
            fetchBoardData()
        }
    }
    // 🔴 Real-time Socket
    const socket = useSocket(id, {
    'card-moved': ({ cardId, listId, position, sourceListId }) => {
        setCards(prev => {
        const sourceCards = [...(prev[sourceListId] || [])]
        const destCards = sourceListId === listId
            ? sourceCards
            : [...(prev[listId] || [])]
        const movedIndex = sourceCards.findIndex(c => c._id === cardId)
        if (movedIndex === -1) return prev
        const [movedCard] = sourceCards.splice(movedIndex, 1)
        destCards.splice(position, 0, { ...movedCard, list: listId })
        return sourceListId === listId
            ? { ...prev, [listId]: destCards }
            : { ...prev, [sourceListId]: sourceCards, [listId]: destCards }
        })
    },
    'card-created': ({ card, listId }) => {
        setCards(prev => ({
        ...prev,
        [listId]: [...(prev[listId] || []), card]
        }))
    },
    'card-completed': ({ cardId, listId }) => {
        setCards(prev => ({
        ...prev,
        [listId]: prev[listId].map(c =>
            c._id === cardId ? { ...c, completed: true } : c
        )
        }))
    },
    'card-deleted': ({ cardId, listId }) => {
        setCards(prev => ({
        ...prev,
        [listId]: prev[listId].filter(c => c._id !== cardId)
        }))
    },
    'list-created': ({ list }) => {
        setLists(prev => [...prev, list])
        setCards(prev => ({ ...prev, [list._id]: [] }))
    },
    'list-deleted': ({ listId }) => {
        setLists(prev => prev.filter(l => l._id !== listId))
        setCards(prev => {
        const newCards = { ...prev }
        delete newCards[listId]
        return newCards
        })
    },
    })

  // Priority colors
    const priorityColor = {
        low: 'bg-green-500/20 text-green-400',
        medium: 'bg-yellow-500/20 text-yellow-400',
        high: 'bg-orange-500/20 text-orange-400',
        urgent: 'bg-red-500/20 text-red-400',
    }

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-400 text-xl">Chargement...</p>
        </div>
    )
    // 🔍 Filter cards
    const getFilteredCards = (listId) => {
    return (cards[listId] || []).filter(card => {
        // Search filter
        const matchSearch = card.title.toLowerCase().includes(search.toLowerCase())
        
        // Priority filter
        const matchPriority = filter.priority === 'all' || card.priority === filter.priority
        
        // Completed filter
        const matchCompleted = filter.showCompleted ? true : !card.completed

        return matchSearch && matchPriority && matchCompleted
    })
    }
    return (
        <div className="min-h-screen p-6" style={{ backgroundColor: board?.color + '22' }}>
            {/* 🔍 Search & Filter */}
                <SearchFilter
                onSearch={(value) => setSearch(value)}
                onFilter={(value) => setFilter(value)}
                />
        {/* Board Header */}
        <div className="mb-6">
            <h1 className="text-3xl font-bold text-white">{board?.title}</h1>
            {board?.description && (
            <p className="text-gray-400 mt-1">{board?.description}</p>
            )}
        </div>
       
        {/* Drag & Drop Context */}
        
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex gap-4 overflow-x-auto pb-4">

            {/* Lists */}
            {lists.map(list => (
                <div key={list._id} className="flex-shrink-0 w-72">
                <div className="bg-gray-800 rounded-xl p-3">

                    {/* List Header */}
                    <div className="flex items-center justify-between mb-3">
                    <h3 className="text-white font-semibold">{list.title}</h3>
                    <button
                        onClick={() => deleteList(list._id)}
                        className="text-gray-500 hover:text-red-400 transition-colors"
                    >
                        ×
                    </button>
                    </div>

                    {/* Cards */}
                    <Droppable droppableId={list._id}>
                    {(provided, snapshot) => (
                        <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`min-h-4 space-y-2 transition-colors rounded-lg ${
                            snapshot.isDraggingOver ? 'bg-gray-700/50' : ''
                        }`}
                        >
                        {getFilteredCards(list._id).map((card, index) => (
                            <Draggable key={card._id} draggableId={card._id} index={index}>
                            {(provided, snapshot) => (
                                <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`bg-gray-700 rounded-lg p-3 cursor-grab active:cursor-grabbing transition-shadow ${
                                    snapshot.isDragging ? 'shadow-xl ring-2 ring-blue-500' : ''
                                } ${card.completed ? 'opacity-60' : ''}`}
                                >
                                {/* Card Title */}
                                <p className={`text-white text-sm font-medium ${
                                    card.completed ? 'line-through text-gray-400' : ''
                                }`}>
                                    {card.title}
                                </p>

                                {/* Card Footer */}
                                <div className="flex items-center justify-between mt-2">
                                    <div className="flex items-center gap-2">
                                    {/* Priority Badge */}
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColor[card.priority]}`}>
                                        {card.priority}
                                    </span>
                                    {/* XP */}
                                    <span className="text-xs text-yellow-400">
                                        +{card.xpReward}xp
                                    </span>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-1">
                                   <button
                                        onClick={() => completeCard(card._id, list._id)}
                                        className={`text-sm px-1 transition-colors ${
                                        card.completed
                                            ? 'text-yellow-400 hover:text-gray-400'
                                            : 'text-green-400 hover:text-green-300'
                                        }`}
                                        title={card.completed ? 'Remettre en cours' : 'Compléter'}
                                    >
                                        {card.completed ? <Undo /> : <Check />}
                                    </button>
                                    <button
                                        onClick={() => deleteCard(card._id, list._id)}
                                        className="text-gray-500 hover:text-red-400 text-sm px-1"
                                    >
                                        ×
                                    </button>
                                    </div>
                                </div>

                                {/* Due Date */}
                                {card.dueDate && (
                                    <p className="text-xs text-gray-400 mt-1">
                                    📅 {new Date(card.dueDate).toLocaleDateString()}
                                    </p>
                                )}
                                </div>
                            )}
                            </Draggable>
                        ))}
                        {provided.placeholder}
                        </div>
                    )}
                    </Droppable>

                    {/* Add Card */}
                    {showAddCard[list._id] ? (
                    <div className="mt-2 space-y-2">
                        <input
                            type="text"
                            value={newCardTitle[list._id] || ''}
                            onChange={(e) => setNewCardTitle({ ...newCardTitle, [list._id]: e.target.value })}
                            onKeyDown={(e) => e.key === 'Enter' && addCard(list._id)}
                            className="w-full bg-gray-600 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Titre de la carte..."
                            autoFocus
                            />

                            {/* Priority Selector */}
                            <div className="flex gap-1">
                            {['low', 'medium', 'high', 'urgent'].map(p => (
                                <button
                                key={p}
                                onClick={() => setNewCardPriority({ ...newCardPriority, [list._id]: p })}
                                className={`flex-1 py-1 rounded text-xs font-medium transition-all border ${
                                    (newCardPriority[list._id] || 'medium') === p
                                    ? p === 'low'     ? 'bg-green-500/30 text-green-400 border-green-400'
                                    : p === 'medium'  ? 'bg-yellow-500/30 text-yellow-400 border-yellow-400'
                                    : p === 'high'    ? 'bg-orange-500/30 text-orange-400 border-orange-400'
                                    :                   'bg-red-500/30 text-red-400 border-red-400'
                                    : 'bg-gray-700 text-gray-400 border-transparent'
                                }`}
                                >
                                {p}
                                </button>
                            ))}
                            </div>

                            <div className="flex gap-2">
                            <button
                                onClick={() => addCard(list._id)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm"
                            >
                                Ajouter
                            </button>
                            <button
                                onClick={() => {
                                setShowAddCard({ ...showAddCard, [list._id]: false })
                                setNewCardPriority({ ...newCardPriority, [list._id]: 'medium' })
                                }}
                                className="text-gray-400 hover:text-white px-2 py-1.5 text-sm"
                            >
                                ✕
                            </button>
                            </div>
                        </div>
                        ) : (
                    <button
                        onClick={() => setShowAddCard({ ...showAddCard, [list._id]: true })}
                        className="w-full mt-2 text-gray-400 hover:text-white hover:bg-gray-700 py-2 rounded-lg text-sm transition-colors text-left px-2"
                    >
                        + Ajouter une carte
                    </button>
                    )}
                </div>
                </div>
            ))}

            {/* Add List */}
            <div className="flex-shrink-0 w-72">
                {showAddList ? (
                <div className="bg-gray-800 rounded-xl p-3">
                    <input
                    type="text"
                    value={newListTitle}
                    onChange={(e) => setNewListTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addList(e)}
                    className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Titre de la liste..."
                    autoFocus
                    />
                    <div className="flex gap-2 mt-2">
                    <button
                        onClick={addList}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm"
                    >
                        Ajouter
                    </button>
                    <button
                        onClick={() => setShowAddList(false)}
                        className="text-gray-400 hover:text-white px-2 py-1.5 text-sm"
                    >
                        ✕
                    </button>
                    </div>
                </div>
                ) : (
                <button
                    onClick={() => setShowAddList(true)}
                    className="w-full bg-gray-800/60 hover:bg-gray-800 text-gray-300 hover:text-white py-3 px-4 rounded-xl text-sm transition-colors text-left"
                >
                    + Ajouter une liste
                </button>
                )}
            </div>

            </div>
        </DragDropContext>
        </div>
    )
    }

export default BoardPage