import { flushThemeUpdates } from '@/utils/preferences';
import { mergeHistory } from '@/utils/history';
import * as SecureStore from '@/utils/persistence';
import { createContext, useContext, useEffect, useState } from "react";
import { getUserData, saveUserData, clearUserData } from "@/utils/storage";
import React from "react";
import axios from "@/utils/api";
type AuthContextType = {
    isAuthenticated: boolean;
    user: {
        _id: string;
        name: string;
        email: string;
    } | null;
    Signup: (fullName: string, email: string, password: string) => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
};
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export const AuthProvider = ({ children }: {
    children: React.ReactNode;
}) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState<{
        _id: string;
        name: string;
        email: string;
    } | null>(null);
    useEffect(() => {
        (async () => {
            const data = await getUserData();
            try {
                if (await SecureStore.getItemAsync('authToken'))
                    await axios.get('/activity');
            }
            catch {
                await SecureStore.deleteItemAsync('authToken');
                await clearUserData();
                return;
            }
            if (data._id && data.name && data.email && await SecureStore.getItemAsync('authToken')) {
                setUser({ _id: data._id, name: data.name, email: data.email });
                setIsAuthenticated(true);
            }
        })();
    }, []);
    const login = async (email: string, password: string) => {
        // 👉 Replace with your real API URL
        const res = await axios.post("/user/login", {
            email,
            password,
        });
        await SecureStore.setItemAsync('authToken', res.data.token);
        await mergeHistory().catch(() => { });
        const data = res.data.user;
        if (data.fullName) {
            await saveUserData(data._id, data.fullName, data.email);
            setUser({ _id: data._id, name: data.fullName || data.name, email: data.email });
            setIsAuthenticated(true);
        }
        else {
            throw new Error(data.message || "Login failed");
        }
    };
    const Signup = async (fullName: string, email: string, password: string) => {
        // 👉 Replace with your real API URL
        const res = await axios.post("/user/signup", {
            fullName,
            email,
            password,
        });
        await SecureStore.setItemAsync('authToken', res.data.token);
        await mergeHistory().catch(() => { });
        const data = res.data.user;
        if (data.fullName) {
            await saveUserData(data._id, data.fullName, data.email);
            setUser({ _id: data._id, name: data.fullName || data.name, email: data.email });
            setIsAuthenticated(true);
        }
        else {
            throw new Error(data.message || "Login failed");
        }
    };
    const logout = async () => { await flushThemeUpdates();
        const device=await SecureStore.getItemAsync('deviceToken');if(device){await axios.delete('/notifications/devices',{data:{token:device}}).catch(()=>{});await SecureStore.deleteItemAsync('deviceToken');}
        await SecureStore.deleteItemAsync('authToken');
        await clearUserData();
        setUser(null);
        setIsAuthenticated(false);
    };
    return (<AuthContext.Provider value={{ isAuthenticated, user, Signup, login, logout }}>
      {children}
    </AuthContext.Provider>);
};
export const useAuth = () => useContext(AuthContext)!;
