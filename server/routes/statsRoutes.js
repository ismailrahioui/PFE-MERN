const express = require('express')
const router = express.Router()
const { protect } = require('../middleware/authMiddleware')
const Board = require('../models/Board')
const Card = require('../models/Card')

router.get('/', protect, async (req, res) => {
  try {
    // Boards dyal user
    const boards = await Board.find({
      $or: [{ owner: req.user.id }, { members: req.user.id }]
    })
    const boardIds = boards.map(b => b._id)

    // Cards stats
    const totalCards = await Card.countDocuments({ board: { $in: boardIds } })
    const completedCards = await Card.countDocuments({ board: { $in: boardIds }, completed: true })
    const pendingCards = totalCards - completedCards

    // By priority
    const priorities = ['low', 'medium', 'high', 'urgent']
    const byPriority = {}
    await Promise.all(
      priorities.map(async (p) => {
        byPriority[p] = await Card.countDocuments({ board: { $in: boardIds }, priority: p })
      })
    )

    // Completion rate
    const completionRate = totalCards > 0
      ? Math.round((completedCards / totalCards) * 100)
      : 0

    res.json({
      totalBoards: boards.length,
      totalCards,
      completedCards,
      pendingCards,
      byPriority,
      completionRate,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router