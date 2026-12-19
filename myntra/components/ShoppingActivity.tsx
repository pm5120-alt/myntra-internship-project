import { readAnonymous, clearAnonymousHistory } from '@/utils/history';
import React, { useEffect, useState } from 'react';
import { View, Text, Button, ScrollView, TouchableOpacity } from '@/components/Primitives';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { usePalette, tokens } from '@/context/Personalization';
import { subscribe } from '@/utils/events';
import api from '@/utils/api';

export default function ShoppingActivity() {
    const { user } = useAuth();
    const palette = usePalette();
    const router = useRouter();
    const [views, setViews] = useState<any[]>([]);
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const [continued, setContinued] = useState<any[]>([]);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [expanded, setExpanded] = useState<string | null>(null);
    const [selected, setSelected] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);

    useEffect(() => {
        let active = true;
        let latestRequest = 0;
        setViews([]); setSuggestions([]); setContinued([]); setExpanded(null); setSelected({});
        async function refresh() {
            const request = ++latestRequest;
            try {
                let recent, recommendations, continueProducts;
                if (user) {
                    const response = (await api.get('/activity/recommendations')).data;
                    recommendations = response.recommendations;
                    if (Array.isArray(response.recentProducts) && Array.isArray(response.continueProducts)) {
                        recent = response.recentProducts;
                        continueProducts = response.continueProducts;
                    } else {
                        // A client can briefly reach the previous API during a rolling deployment.
                        const [catalog, activity] = await Promise.all([api.get('/product'), api.get('/activity')]);
                        const byId = new Map(catalog.data.map((p: any) => [p._id, p]));
                        const resolve = (items: any[]) => items.map(v => byId.get(v.productId)).filter(Boolean);
                        recent = resolve(activity.data.views.slice(0, 20));
                        continueProducts = resolve(response.continueShopping);
                    }
                } else {
                    const [productsResponse, history] = await Promise.all([api.get('/product'), readAnonymous()]);
                    const products = productsResponse.data;
                    const byId = new Map(products.map((p: any) => [p._id, p]));
                    recent = history.slice(0, 20).map(v => byId.get(v.productId)).filter(Boolean);
                    continueProducts = recent;
                    recommendations = [...products].filter((p: any) => p.variants?.some((v: any) => v.stock > 0)).sort((a: any, b: any) => (b.sales || 0) * 2 + (b.views || 0) - (a.sales || 0) * 2 - (a.views || 0)).slice(0, 20);
                }
                if (active && request === latestRequest) {
                    setViews(recent);
                    setSuggestions(recommendations);
                    setContinued(continueProducts);
                    setError('');
                }
            } catch { if (active && request === latestRequest) setError('Activity unavailable. Retry from this screen.'); }
        }
        refresh();
        const off = subscribe(refresh);
        return () => { active = false; off(); };
    }, [user?._id]);

    async function wish(p: any) {
        if (!user) { router.push('/(auth)/login'); return; }
        try { await api.post('/wishlist', { productId: p._id }); setMessage('Added to wishlist'); }
        catch { setError('Wishlist update failed'); }
    }
    async function quickAdd(p: any, key: string) {
        if (!user) { router.push('/(auth)/login'); return; }
        const variant = p.variants?.find((v: any) => v.sku === selected[key] && v.stock > 0);
        if (!variant || pending) return;
        setPending(true);
        try {
            await api.post('/bag', { productId: p._id, sku: variant.sku, quantity: 1 });
            setMessage(`${p.name} (${variant.size} / ${variant.color}) added to bag`);
            setExpanded(null);
        } catch { setError('Could not add this variant. Check current stock and try again.'); }
        finally { setPending(false); }
    }
    async function clearHistory() {
        try { if (user) await api.delete('/activity/views'); else await clearAnonymousHistory(); setViews([]); setContinued([]); }
        catch { setError('Could not clear history'); }
    }

    return <View style={{ padding: tokens.spacing.medium, backgroundColor: palette.background }}>
        {([['Recently Viewed', views], ['Continue Shopping', continued], ['You May Also Like', suggestions]] as [string, any[]][]).map(([title, items]) => <View key={title} style={{ marginBottom: 20 }}>
            <Text style={{ color: palette.text, fontSize: tokens.typography.title, fontWeight: '600', marginBottom: tokens.typography.caption }}>{title}</Text>
            {title === 'Recently Viewed' && items.length > 0 && <Button title="Clear history" onPress={clearHistory}/>}
            {!items.length && <Text style={{ color: palette.muted }}>Your shopping activity will appear here.</Text>}
            <ScrollView horizontal showsHorizontalScrollIndicator>
                {items.map(p => {
                    const key = `${title}:${p._id}`;
                    const available = (p.variants || []).filter((v: any) => v.stock > 0);
                    return <View key={key} testID={`activity-${title.replace(/\s+/g, '-').toLowerCase()}-${p._id}`} style={{ width: 230, padding: 14, marginRight: 12, borderRadius: 10, backgroundColor: palette.surface, borderWidth: tokens.borders.thin, borderColor: palette.border }}>
                        <TouchableOpacity accessibilityRole="button" onPress={() => router.push(`/product/${p._id}` as any)}>
                            <Text style={{ fontSize: tokens.typography.body, fontWeight: '600', minHeight: 48 }}>{p.name}</Text>
                            <Text style={{ color: palette.accent, marginVertical: 10 }}>₹{p.price}</Text>
                        </TouchableOpacity>
                        <Button title="Choose variant" disabled={available.length === 0} onPress={() => setExpanded(expanded === key ? null : key)}/>
                        {expanded === key && <View>
                            {available.map((v: any) => <Button key={v.sku} title={`${v.size} / ${v.color}${selected[key] === v.sku ? ' · Selected' : ''}`} onPress={() => setSelected(current => ({ ...current, [key]: v.sku }))}/>)}
                            <Button title="Add to bag" disabled={pending || !available.some((v: any) => v.sku === selected[key])} onPress={() => quickAdd(p, key)}/>
                        </View>}
                        <Button title="Wishlist" onPress={() => wish(p)}/>
                    </View>;
                })}
            </ScrollView>
        </View>)}
        {!!message && <Text accessibilityRole="alert">{message}</Text>}
        {!!error && <Text accessibilityRole="alert">{error}</Text>}
    </View>;
}
