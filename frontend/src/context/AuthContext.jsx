import { createContext, useContext, useState } from "react";
import api, { setAuthToken } from "../services/api";

const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const login = async (email, password) => {
        setLoading(true);
        try {
            const response = await api.post("/auth/login", {
                email,
                password,
            });
            setAuthToken(response.data.token);
            setUser(response.data.user);
            return response.data;
        } finally {
            setLoading(false);
        }
    };

    const register = async (name, email, password) => {
        setLoading(true);
        try {
            const response = await api.post("/auth/register", {
                name,
                email,
                password,
            });
            setAuthToken(response.data.token);
            setUser(response.data.user);
            return response.data;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        setAuthToken(null);
        setUser(null);
        
    };
    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
};
export const useAuth = () => useContext(AuthContext);
