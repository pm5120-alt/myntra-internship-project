import React, { useEffect, useState } from 'react';
import { View, Button, Text, TextInput } from '@/components/Primitives';
import { usePersonalization, usePalette } from '@/context/Personalization';
import { useAuth } from '@/context/AuthContext';
import api from '@/utils/api';
export default function ThemeSettings() { const { mode, setMode } = usePersonalization(); const p = usePalette(); const { user } = useAuth(); const [favorites, setFavorites] = useState(''), [error, setError] = useState(''); useEffect(() => { let active = true; setFavorites(''); if (user)
    api.get('/activity').then(r => { if (active)
        setFavorites((r.data.favorites || []).join(', ')); }).catch(() => { }); return () => { active = false; }; }, [user?._id]); return <View><Text style={{ color: p.text }}>Theme: {mode}</Text>{['system', 'light', 'dark'].map(m => <Button key={m} title={m} onPress={() => setMode(m).catch(() => setError('Preference sync failed'))}/>)}<Text style={{ color: p.text }}>Favorite categories (comma-separated catalog categories)</Text><TextInput style={{ color: p.text }} value={favorites} onChangeText={setFavorites} accessibilityLabel="Favorite categories"/><Button title="Save favorite categories" onPress={() => api.patch('/activity', { favorites: favorites.split(',').map(s => s.trim()).filter(Boolean) }).catch(() => setError('Favorites could not be saved'))}/>{!!error && <Text style={{ color: p.text }}>{error}</Text>}</View>; }
