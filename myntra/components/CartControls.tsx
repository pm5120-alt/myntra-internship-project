import React from 'react';
import { View, Button, Text } from '@/components/Primitives';
import api from '@/utils/api';
export default function CartControls({ item, refresh }: {
    item: any;
    refresh: () => void;
}) { const [error, setError] = React.useState(''); async function update(change: any) { try {
    await api.patch('/bag/' + item._id, { ...change, version: item.version });
    setError('');
    refresh();
}
catch {
    setError('Cart changed or update failed. Refresh and try again.');
    refresh();
} } return <View><Text>{item.saved ? 'Saved for Later' : 'In cart'} — {item.size} {item.color} {item.sku}</Text><Button title={item.saved ? 'Restore to cart' : 'Save for Later'} onPress={() => update({ saved: !item.saved })}/><Text>{!item.productId?.variants?.some((v: any) => v.sku === item.sku && v.stock >= item.quantity) ? "Stock unavailable for this quantity" : ""}</Text>{item.quotedPrice !== item.productId?.price && <Button title={"Accept current price ₹" + item.productId?.price} onPress={() => update({ acceptPrice: true })}/>}<Button title="Increase quantity" onPress={() => update({ quantity: item.quantity + 1 })}/><Button title="Decrease quantity" disabled={item.quantity <= 1} onPress={() => update({ quantity: item.quantity - 1 })}/>{!!error && <Text>{error}</Text>}</View>; }
