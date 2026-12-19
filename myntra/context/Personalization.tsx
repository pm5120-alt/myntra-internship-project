import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useColorScheme as useSystem } from 'react-native';
import * as SecureStore from '@/utils/persistence';
import api from '@/utils/api';
import { useAuth } from './AuthContext';
import { subscribe } from '@/utils/events';
import { saveTheme } from '@/utils/preferences';
export const tokens = { spacing: { tiny: 4, small: 8, medium: 16, large: 24 }, radius: 8, fontSize: 16, iconSize: 24, icons: { small: 16, medium: 20, regular: 24, empty: 40, illustration: 64 }, typography: { caption: 12, small: 14, body: 16, subtitle: 18, title: 20, heading: 24 }, borders: { thin: 1 }, shadows: { opacity: 0.1, radius: 3.84, elevation: 5 }, light: { onAccent: '#ffffff', background: '#ffffff', surface: '#f4f4f6', text: '#202124', muted: '#565960', accent: '#bb1643', border: '#767680', shadow: '#202124' }, dark: { onAccent: '#141414', background: '#141414', surface: '#252529', text: '#f5f5f5', muted: '#c0c0c8', accent: '#ff8faa', border: '#999999', shadow: '#000000' } };
const palettes: Record<string, typeof tokens.light> = { light: tokens.light, dark: tokens.dark };
const C = createContext({ mode: 'system', scheme: 'light', setMode: async (m: string) => { } });
export function Personalization({ children }: { children: React.ReactNode }) {
    const system = useSystem();
    const { user } = useAuth();
    const [mode, set] = useState('system');
    const revision = useRef(0);
    const writing = useRef<{key: string; revision: number} | null>(null);
    const key = 'theme.' + (user?._id || 'anonymous');
    useEffect(() => {
        let active = true;
        ++revision.current;
        set('system');
        async function refresh() {
            if (writing.current?.key === key) return;
            const started = revision.current;
            let value: string | null;
            try { value = user ? (await api.get('/activity')).data.theme : await SecureStore.getItemAsync(key); }
            catch { value = await SecureStore.getItemAsync(key); }
            if (active && started === revision.current && writing.current?.key !== key) set(value || 'system');
        }
        refresh();
        const off = subscribe(refresh);
        return () => { active = false; off(); };
    }, [key]);
    async function setMode(m: string) {
        if (!['system', 'light', 'dark'].includes(m)) return;
        const started = ++revision.current;
        writing.current = {key, revision: started};
        set(m);
        try { await saveTheme(m, user?._id); }
        finally { if (writing.current?.revision === started) writing.current = null; }
    }
    return <C.Provider value={{ mode, scheme: mode === 'system' ? (system || 'light') : mode, setMode }}>{children}</C.Provider>;
}
export const usePersonalization = () => useContext(C);
export function usePalette() { const { scheme } = usePersonalization(); return palettes[scheme] || tokens.light; }
