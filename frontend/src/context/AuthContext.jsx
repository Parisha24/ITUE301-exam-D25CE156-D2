import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [auth, setAuth] = useState({
        customer: null,
        token: "",
        role: ""
    });

    function login(data) {
        setAuth(data);
    }

    function logout() {
        setAuth({
            customer: null,
            token: "",
            role: ""
        });
    }

    return (
        <AuthContext.Provider value={{ ...auth, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}