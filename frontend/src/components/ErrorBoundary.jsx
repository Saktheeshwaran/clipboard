import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, info) {
        console.error('[ErrorBoundary]', error, info.componentStack);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    justifyContent: 'center', height: '100vh', gap: '1rem',
                    fontFamily: 'sans-serif', background: '#0f172a', color: '#f1f5f9'
                }}>
                    <span style={{ fontSize: '3rem' }}>⚠️</span>
                    <h1 style={{ margin: 0 }}>Something went wrong</h1>
                    <p style={{ color: '#94a3b8' }}>Please refresh the page to continue.</p>
                    <button
                        onClick={() => window.location.reload()}
                        style={{
                            padding: '0.6rem 1.4rem', borderRadius: '8px',
                            background: '#6366f1', color: '#fff', border: 'none',
                            cursor: 'pointer', fontSize: '1rem'
                        }}
                    >
                        Refresh
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
