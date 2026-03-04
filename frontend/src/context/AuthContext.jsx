import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            const stored = localStorage.getItem('cc_user');
            const token = localStorage.getItem('cc_token');
            if (!stored || !token) return null;

            // Decode JWT payload and check expiry (without a library)
            const payload = JSON.parse(atob(token.split('.')[1]));
            if (payload.exp * 1000 < Date.now()) {
                // Token is expired — clear storage
                localStorage.removeItem('cc_token');
                localStorage.removeItem('cc_user');
                return null;
            }

            return JSON.parse(stored);
        } catch {
            // Corrupt storage — clear it
            localStorage.removeItem('cc_token');
            localStorage.removeItem('cc_user');
            return null;
        }
    });

    const saveAuthData = (userData) => {
        localStorage.setItem('cc_token', userData.token);
        localStorage.setItem('cc_user', JSON.stringify(userData));
        setUser(userData);
    };

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        saveAuthData(data);
        return data;
    };

    const register = async (name, email, password) => {
        const { data } = await api.post('/auth/register', { name, email, password });
        saveAuthData(data);
        return data;
    };

    const logout = () => {
        localStorage.removeItem('cc_token');
        localStorage.removeItem('cc_user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
