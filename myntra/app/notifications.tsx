import PushRegistration from '@/components/PushRegistration';
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, Button, Switch, View } from '@/components/Primitives';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { usePalette } from '@/context/Personalization';
import { subscribe } from '@/utils/events';
import api from '@/utils/api';
export default function Notifications() { const palette = usePalette(); const { user } = useAuth(); const router = useRouter(); const [items, setItems] = useState<any[]>([]), [categories, setCategories] = useState<string[]>([]), [disabled, setDisabled] = useState<string[]>([]), [error, setError] = useState(''); useEffect(() => { let active = true; setItems([]); setDisabled([]); async function refresh() { if (!user)
    return; try {
    const [n, c, a] = await Promise.all([api.get('/notifications'), api.get('/notifications/categories'), api.get('/activity')]);
    if (active) {
        setItems(n.data);
        setCategories(c.data);
        setDisabled(a.data.disabled || []);
    }
}
catch {
    if (active)
        setError('Notifications unavailable');
} } refresh(); const off = subscribe(refresh); return () => { active = false; off(); }; }, [user?._id]); async function toggle(c: string) { const next = disabled.includes(c) ? disabled.filter(x => x !== c) : [...disabled, c]; try {
    await api.patch('/activity', { disabled: next });
    setDisabled(next);
}
catch {
    setError('Could not save preference');
} } if (!user)
    return <Text>Log in to view notifications.</Text>; return <ScrollView style={{ flex: 1, backgroundColor: palette.background, padding: 24 }}><Text style={{ color: palette.text, fontSize: 24 }}>Notifications</Text><Text style={{ color: palette.muted }}>In-app inbox. Native push is optional and requires a physical device and your own Expo project configuration.</Text><PushRegistration />{categories.map(c => <View key={c}><Text style={{ color: palette.text }}>{c}</Text><Switch accessibilityLabel={c + ' notifications'} value={!disabled.includes(c)} onValueChange={() => toggle(c)}/></View>)}{!!error && <Text style={{ color: palette.text }}>{error}</Text>}{items.map(n => <View key={n._id}><Text style={{ color: palette.text }}>{n.category} · {n.status} · {n.payload?.message || n.payload?.status || 'Update'}</Text><Button title="View update" onPress={() => router.push(n.payload?.productId ? `/product/${n.payload.productId}` : n.payload?.orderId ? '/orders' : '/(tabs)/bag')}/></View>)}</ScrollView>; }
