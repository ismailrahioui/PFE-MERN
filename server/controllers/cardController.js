const Card = require('../models/Card');
const User = require('../models/User');
const List = require('../models/List');

// 📋 GET all cards dyal list
const getCards = async (req, res) => {
  try {
    const cards = await Card.find({ list: req.params.listId })
      .sort({ position: 1 })
      .populate('assignedTo', 'username email xp level');
    res.json(cards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ➕ CREATE card
const createCard = async (req, res) => {
  try {
    const { title, listId, boardId, priority, dueDate, xpReward } = req.body;

    const lastCard = await Card.findOne({ list: listId }).sort({ position: -1 });
    const position = lastCard ? lastCard.position + 1 : 0;

    const card = await Card.create({
      title,
      list: listId,
      board: boardId,
      priority: priority || 'medium',
      dueDate: dueDate || null,
      xpReward: xpReward || 10,
      position,
    });

    res.status(201).json(card);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✏️ UPDATE card
const updateCard = async (req, res) => {
  try {
    const card = await Card.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!card) return res.status(404).json({ message: 'Card introuvable' });
    res.json(card);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ COMPLETE card + XP reward 🎮
const completeCard = async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);
    if (!card) return res.status(404).json({ message: 'Card introuvable' });

    const user = await User.findById(req.user.id);
    const wasCompleted = card.completed; // ← 7fed l état قبل التبديل

    if (!wasCompleted) {
      card.completed = true;
      user.xp += card.xpReward;
      user.tasksCompleted += 1;
      user.calculateLevel();
    } else {
      card.completed = false;
      user.xp = Math.max(0, user.xp - card.xpReward);
      user.tasksCompleted = Math.max(0, user.tasksCompleted - 1);
      user.calculateLevel();
    }

    await card.save();
    await user.save();

    res.json({
      card,
      xpGained: wasCompleted ? -card.xpReward : card.xpReward, // ← wasCompleted
      newXP: user.xp,
      newLevel: user.level,
      levelUp: false,
      action: wasCompleted ? 'uncompleted' : 'completed', // ← wasCompleted
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🗑️ DELETE card
const deleteCard = async (req, res) => {
  try {
    await Card.findByIdAndDelete(req.params.id);
    res.json({ message: 'Card supprimée' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔀 MOVE card (drag & drop)
const moveCard = async (req, res) => {
  try {
    const { listId, position } = req.body;
    const card = await Card.findByIdAndUpdate(
      req.params.id,
      { list: listId, position },
      { new: true }
    );
    res.json(card);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCards, createCard, updateCard, completeCard, deleteCard, moveCard };