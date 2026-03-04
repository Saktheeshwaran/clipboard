const ClipboardItem = require('../models/ClipboardItem');

// @desc   Get all clipboard items for the logged-in user
// @route  GET /api/clipboard
// @access Private
const getItems = async (req, res, next) => {
    try {
        const items = await ClipboardItem.findByUser(req.user.id);
        res.json(items);
    } catch (err) {
        next(err);
    }
};

// @desc   Create a new clipboard item
// @route  POST /api/clipboard
// @access Private
const createItem = async (req, res, next) => {
    const content = (req.body.content || '').trim();

    if (!content) {
        return res.status(400).json({ message: 'Content cannot be empty' });
    }
    if (content.length > 10000) {
        return res.status(400).json({ message: 'Content too long (max 10,000 characters)' });
    }

    try {
        const item = await ClipboardItem.create({ userId: req.user.id, content });
        res.status(201).json(item);
    } catch (err) {
        next(err);
    }
};

// @desc   Delete a clipboard item
// @route  DELETE /api/clipboard/:id
// @access Private
const deleteItem = async (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
            return res.status(400).json({ message: 'Invalid item ID' });
        }

        const item = await ClipboardItem.findById(id);
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }
        if (item.user_id !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await ClipboardItem.deleteById(id);
        res.json({ message: 'Item deleted' });
    } catch (err) {
        next(err);
    }
};

module.exports = { getItems, createItem, deleteItem };
