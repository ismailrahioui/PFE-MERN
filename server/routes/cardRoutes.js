const express = require('express');
const router = express.Router();
const { getCards, createCard, updateCard, completeCard, deleteCard, moveCard } = require('../controllers/cardController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/:listId', getCards);
router.post('/', createCard);
router.put('/:id', updateCard);
router.put('/:id/complete', completeCard);
router.put('/:id/move', moveCard);
router.delete('/:id', deleteCard);

module.exports = router;