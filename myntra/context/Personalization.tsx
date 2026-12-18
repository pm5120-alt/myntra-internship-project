import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme as useSystem } from 'react-native';
import * as SecureStore from '@/utils/persistence';
import api from '@/utils/api';
import { useAuth } from './AuthContext';
import { subscribe } from '@/utils/events';
export const tokens = { spacing: { small: 8, medium: 16, large: 24 }, radius: 8, fontSize: 16, iconSize: 24, light: { onAccent: '#ffffff', background: '#ffffff', surface: '#f4f4f6', text: '#202124', muted: '#565960', accent: '#bb1643', border: '#767680' }, dark: { onAccent: '#141414', background: '#141414', surface: '#252529', text: '#f5f5f5', muted: '#c0c0c8', accent: '#ff8faa', border: '#999999' } };
const C = createContext({ mode: 'system', scheme: 'light', setMode: async (m: string) => { } });
export function Personalization({ children }: {
    children: React.ReactNode;
}) { const system = useSystem(); const { user } = useAuth(); const [mode, set] = useState('system'); useEffect(() => { let active = true; set('system'); const key = 'theme.' + (user?._id || 'anonymous'); async function refresh() { try {
    const value = user ? (await api.get('/activity')).data.theme : await SecureStore.getItemAsync(key);
    if (active)
        set(value || 'system');
}
catch {
    const value = await SecureStore.getItemAsync(key);
    if (active)
        set(value || 'system');
} } refresh(); const off = subscribe(refresh); return () => { active = false; off(); }; }, [user?._id]); async function setMode(m: string) { if (!['system', 'light', 'dark'].includes(m))
    return; set(m); await SecureStore.setItemAsync('theme.' + (user?._id || 'anonymous'), m); if (user)
    await api.patch('/activity', { theme: m }); } return <C.Provider value={{ mode, scheme: mode === 'system' ? (system || 'light') : mode, setMode }}>{children}</C.Provider>; }
export const usePersonalization = () => useContext(C);
export function usePalette() { const { scheme } = usePersonalization(); return scheme === 'dark' ? tokens.dark : tokens.light; }
