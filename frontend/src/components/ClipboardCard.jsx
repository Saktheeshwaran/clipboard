import React, { useState } from 'react';

const ClipboardCard = ({ item, onDelete }) => {
    const [copied, setCopied] = useState(false);

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(item.content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // fallback
            const el = document.createElement('textarea');
            el.value = item.content;
            document.body.appendChild(el);
            el.select();
            document.execCommand('copy');
            document.body.removeChild(el);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <article className="clipboard-card">
            <pre className="card-content">{item.content}</pre>
            <div className="card-footer">
                <span className="card-timestamp">🕐 {formatDate(item.created_at)}</span>
                <div className="card-actions">
                    <button
                        id={`copy-btn-${item.id}`}
                        className={`btn btn-sm ${copied ? 'btn-success' : 'btn-secondary'}`}
                        onClick={handleCopy}
                        aria-label="Copy to clipboard"
                    >
                        {copied ? '✓ Copied!' : '📋 Copy'}
                    </button>
                    <button
                        id={`delete-btn-${item.id}`}
                        className="btn btn-sm btn-danger"
                        onClick={() => onDelete(item.id)}
                        aria-label="Delete item"
                    >
                        🗑 Delete
                    </button>
                </div>
            </div>
        </article>
    );
};

export default ClipboardCard;
