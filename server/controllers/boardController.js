const Board = require('../models/Board');

const getBoards = async (req, res) => {
  try {
    const boards = await Board.find({
      $or: [{ owner: req.user.id }, { members: req.user.id }]
    }).populate('owner', 'username email xp level');
    res.json(boards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id)
      .populate('owner', 'username email xp level')
      .populate('members', 'username email xp level');
    if (!board) return res.status(404).json({ message: 'Board introuvable' });
    res.json(board);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBoard = async (req, res) => {
  try {
    const { title, description, color } = req.body;
    const board = await Board.create({
      title,
      description,
      color,
      owner: req.user.id,
      members: [req.user.id],
    });
    res.status(201).json(board);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const updateBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: 'Board introuvable' });
    if (board.owner.toString() !== req.user.id)
      return res.status(403).json({ message: 'Non autorisé' });

    const updated = await Board.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const deleteBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: 'Board introuvable' });
    if (board.owner.toString() !== req.user.id)
      return res.status(403).json({ message: 'Non autorisé' });

    await Board.findByIdAndDelete(req.params.id);
    res.json({ message: 'Board supprimé' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getBoards, getBoard, createBoard, updateBoard, deleteBoard };