import { readAnonymous, clearAnonymousHistory } from '@/utils/history';
import React, { useEffect, useState } from 'react';
import { View, Text, Button, ScrollView, TouchableOpacity } from '@/components/Primitives';
import { useRouter } from 'expo-router';
import * as SecureStore from '@/utils/persistence';
import { useAuth } from '@/context/AuthContext';
import { usePalette } from '@/context/Personalization';
import { subscribe } from '@/utils/events';
import api from '@/utils/api';
export default function ShoppingActivity() { const { user } = useAuth(); const palette = usePalette(); const router = useRouter(); const [views, setViews] = useState<any[]>([]); const [suggestions, setSuggestions] = useState<any[]>([]); const [continued, setContinued] = useState<any[]>([]); const [error, setError] = useState(''); useEffect(() => { let active = true; setViews([]); setSuggestions([]); setContinued([]); async function refresh() { try {
    const products = (await api.get('/product')).data;
    const a = user ? (await api.get('/activity')).data : { views: await readAnonymous() };
    const r = user ? (await api.get('/activity/recommendations')).data : { recommendations: [...products].filter((p: any) => p.variants?.some((v: any) => v.stock > 0)).sort((a: any, b: any) => (b.sales || 0) * 2 + (b.views || 0) - (a.sales || 0) * 2 - (a.views || 0)).slice(0, 20), continueShopping: a.views };
    const resolve = (items: any[]) => items.map(v => products.find((p: any) => p._id === v.productId)).filter(Boolean);
    if (active) {
        setViews(resolve(a.views.slice(0, 20)));
        setSuggestions(r.recommendations);
        setContinued(resolve(r.continueShopping));
        setError('');
    }
}
catch {
    if (active)
        setError('Activity unavailable. Retry from this screen.');
} } refresh(); const off = subscribe(refresh); return () => { active = false; off(); }; }, [user?._id]); async function wish(p: any) { if (!user) {
    router.push('/(auth)/login');
    return;
} try {
    await api.post('/wishlist', { productId: p._id });
}
catch {
    setError('Wishlist update failed');
} } async function clearHistory(){try{if(user) await api.delete('/activity/views');else await clearAnonymousHistory();setViews([]);setContinued([]);}catch{setError('Could not clear history');}} return <View style={{padding:16,backgroundColor:palette.background}}>{[['Recently Viewed',views],['Continue Shopping',continued],['You May Also Like',suggestions]].map(([title,items]:any)=><View key={title} style={{marginBottom:20}}><Text style={{color:palette.text,fontSize:20,fontWeight:'600',marginBottom:12}}>{title}</Text>{title==='Recently Viewed'&&items.length>0&&<Button title="Clear history" onPress={clearHistory}/>} {!items.length&&<Text style={{color:palette.muted}}>Your shopping activity will appear here.</Text>}<ScrollView horizontal showsHorizontalScrollIndicator>{items.map((p:any)=><View key={p._id} style={{width:230,padding:14,marginRight:12,borderRadius:10,backgroundColor:palette.surface,borderWidth:1,borderColor:palette.border}}><TouchableOpacity accessibilityRole="button" onPress={()=>router.push(`/product/${p._id}` as any)}><Text style={{fontSize:16,fontWeight:'600',minHeight:48}}>{p.name}</Text><Text style={{color:palette.accent,marginVertical:10}}>₹{p.price}</Text></TouchableOpacity><Button title="Choose variant" onPress={()=>router.push(`/product/${p._id}` as any)}/><Button title="Wishlist" onPress={()=>wish(p)}/></View>)}</ScrollView></View>)}{!!error&&<Text accessibilityRole="alert">{error}</Text>}</View>;}
