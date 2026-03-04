import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    timeout: 10000,
});

// Attach JWT to every request if present
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('cc_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auto-logout on 401 (expired/invalid token)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            const code = error.response.data?.code;
            // Only clear auth and redirect for token-related 401s
            if (code === 'TOKEN_EXPIRED' || code === 'TOKEN_INVALID') {
                localStorage.removeItem('cc_token');
                localStorage.removeItem('cc_user');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
