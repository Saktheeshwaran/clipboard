const { pool } = require('../db');

const ClipboardItem = {
    async findByUser(userId) {
        const { rows } = await pool.query(
            'SELECT * FROM clipboard_items WHERE user_id = $1 ORDER BY created_at DESC',
            [userId]
        );
        return rows;
    },

    async create({ userId, content }) {
        const { rows } = await pool.query(
            'INSERT INTO clipboard_items (user_id, content) VALUES ($1, $2) RETURNING *',
            [userId, content]
        );
        return rows[0];
    },

    async findById(id) {
        const { rows } = await pool.query(
            'SELECT * FROM clipboard_items WHERE id = $1',
            [id]
        );
        return rows[0] || null;
    },

    async deleteById(id) {
        await pool.query('DELETE FROM clipboard_items WHERE id = $1', [id]);
    },
};

module.exports = ClipboardItem;
