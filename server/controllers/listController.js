const List = require('../models/List');
const Board = require('../models/Board');

// 📋 GET all lists dyal board
const getLists = async (req, res) => {
  try {
    const lists = await List.find({ board: req.params.boardId })
      .sort({ position: 1 });
    res.json(lists);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ➕ CREATE list
const createList = async (req, res) => {
  try {
    const { title, boardId } = req.body;

    // Check wash board kayn
    const board = await Board.findById(boardId);
    if (!board) return res.status(404).json({ message: 'Board introuvable' });

    // Position automatique
    const lastList = await List.findOne({ board: boardId }).sort({ position: -1 });
    const position = lastList ? lastList.position + 1 : 0;

    const list = await List.create({ title, board: boardId, position });
    res.status(201).json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✏️ UPDATE list
const updateList = async (req, res) => {
  try {
    const list = await List.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!list) return res.status(404).json({ message: 'List introuvable' });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🗑️ DELETE list
const deleteList = async (req, res) => {
  try {
    const list = await List.findByIdAndDelete(req.params.id);
    if (!list) return res.status(404).json({ message: 'List introuvable' });
    res.json({ message: 'List supprimée' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getLists, createList, updateList, deleteList };