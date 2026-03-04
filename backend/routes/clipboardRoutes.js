const express = require('express');
const router = express.Router();
const { getItems, createItem, deleteItem } = require('../controllers/clipboardController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All clipboard routes require authentication

router.get('/', getItems);
router.post('/', createItem);
router.delete('/:id', deleteItem);

module.exports = router;
