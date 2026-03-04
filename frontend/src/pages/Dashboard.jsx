import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import ClipboardCard from '../components/ClipboardCard';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [items, setItems] = useState([]);
    const [content, setContent] = useState('');
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saveError, setSaveError] = useState('');

    const fetchItems = useCallback(async () => {
        try {
            const { data } = await api.get('/clipboard');
            setItems(data);
        } catch (err) {
            console.error('Failed to fetch items:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchItems();
    }, [fetchItems]);

    const handleSave = async () => {
        if (!content.trim()) {
            setSaveError('Please enter some text before saving.');
            return;
        }
        setSaveError('');
        setSaving(true);
        try {
            const { data } = await api.post('/clipboard', { content });
            setItems([data, ...items]);
            setContent('');
        } catch (err) {
            setSaveError(err.response?.data?.message || 'Failed to save. Try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/clipboard/${id}`);
            setItems(items.filter((item) => item.id !== id));
        } catch (err) {
            console.error('Failed to delete item:', err);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="dashboard">
            {/* Header */}
            <header className="dashboard-header">
                <div className="header-brand">
                    <span className="logo-icon">📋</span>
                    <span className="brand-name">Cloud Clipboard</span>
                </div>
                <div className="header-user">
                    <span className="user-name">👤 {user?.name}</span>
                    <button id="logout-btn" className="btn btn-ghost" onClick={handleLogout}>
                        Sign Out
                    </button>
                </div>
            </header>

            <main className="dashboard-main">
                {/* Save Panel */}
                <section className="save-panel" aria-label="New clipboard entry">
                    <h2 className="section-title">New Entry</h2>
                    <textarea
                        id="clipboard-textarea"
                        className="clipboard-textarea"
                        placeholder="Paste or type your text here…"
                        value={content}
                        onChange={(e) => {
                            setContent(e.target.value);
                            if (saveError) setSaveError('');
                        }}
                        rows={6}
                    />
                    {saveError && <p className="field-error">{saveError}</p>}
                    <button
                        id="save-btn"
                        className="btn btn-primary save-btn"
                        onClick={handleSave}
                        disabled={saving}
                    >
                        {saving ? 'Saving…' : '💾 Save to Cloud'}
                    </button>
                </section>

                {/* Items List */}
                <section className="items-section" aria-label="Saved clipboard items">
                    <h2 className="section-title">
                        Saved Items{' '}
                        <span className="count-badge">{items.length}</span>
                    </h2>
                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner" />
                            <p>Loading your clipboard…</p>
                        </div>
                    ) : items.length === 0 ? (
                        <div className="empty-state">
                            <p>✨ No saved items yet. Start by pasting some text above!</p>
                        </div>
                    ) : (
                        <div className="items-grid">
                            {items.map((item) => (
                                <ClipboardCard key={item.id} item={item} onDelete={handleDelete} />
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
};

export default Dashboard;
