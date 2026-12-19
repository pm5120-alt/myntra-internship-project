import { usePalette, tokens } from '@/context/Personalization';
import { useAuth } from "@/context/AuthContext";
import axios from "@/utils/api";
import { useRouter } from "expo-router";
import { CreditCard, MapPin, Truck } from "lucide-react-native";
import React from "react";
import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, } from "@/components/Primitives";
export default function Checkout() {
    const palette = usePalette();
    const styles = makeStyles(palette);
    const [address, setAddress] = useState({ name: '', line1: '', line2: '', city: '', state: '', postal: '', country: '' });
    const [error, setError] = useState('');
    const [total, setTotal] = useState(0);
    const [requestKey] = useState(() => `${Date.now()}-${Math.random().toString(36).slice(2)}`);
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { user, isLoading } = useAuth();
    React.useEffect(() => { if (user)
        axios.get('/bag/' + user._id).then(r => setTotal(r.data.filter((i: any) => !i.saved).reduce((n: number, i: any) => n + i.quotedPrice * i.quantity, 0))).catch(() => setError('Unable to load your bag')); }, [user?._id]);
    const handleplaceorder = async () => {
        if (isLoading) return;
        if (!user) {
            router.push("/login");
            return;
        }
        if (!address.name.trim() || !address.line1.trim() || !address.city.trim() || !address.postal.trim() || !address.country.trim()) {
            setError('Complete the shipping address');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const check = await axios.get('/bag/validate');
            if (check.data.some((i: any) => !i.available || i.priceChanged)) {
                setError('Bag stock or prices changed. Review your bag before checkout.');
                return;
            }
            await axios.post(`/order/create/${user._id}`, {
                shippingAddress: Object.values(address).filter(Boolean).join(", "),
                paymentMethod: "COD",
            }, { headers: { "Idempotency-Key": requestKey } });
            router.push("/orders");
        }
        catch (error) {
            setError((error as any).response?.data?.message || "Checkout failed");
        }
        finally {
            setLoading(false);
        }
    };
    return (<View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Checkout</Text>
      </View>
      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MapPin size={tokens.icons.regular} color={palette.accent}/>
            <Text style={styles.sectionTitle}>Shipping Address</Text>
          </View>
          <View style={styles.form}>
            <TextInput style={styles.input} placeholder="Full Name" value={address.name} onChangeText={value => setAddress(a => ({ ...a, name: value }))}/>
            <TextInput style={styles.input} placeholder="Address Line 1" value={address.line1} onChangeText={value => setAddress(a => ({ ...a, line1: value }))}/>
            <TextInput style={styles.input} placeholder="Address Line 2" value={address.line2} onChangeText={value => setAddress(a => ({ ...a, line2: value }))}/>
            <View style={styles.row}>
              <TextInput style={[styles.input, styles.halfInput]} placeholder="City" value={address.city} onChangeText={value => setAddress(a => ({ ...a, city: value }))}/>
              <TextInput style={[styles.input, styles.halfInput]} placeholder="State" value={address.state} onChangeText={value => setAddress(a => ({ ...a, state: value }))}/>
            </View>
            <View style={styles.row}>
              <TextInput style={[styles.input, styles.halfInput]} placeholder="Postal Code" value={address.postal} onChangeText={value => setAddress(a => ({ ...a, postal: value }))}/>
              <TextInput style={[styles.input, styles.halfInput]} placeholder="Country" value={address.country} onChangeText={value => setAddress(a => ({ ...a, country: value }))}/>
            </View>
          </View>
        </View>
        {/* Payment Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <CreditCard size={tokens.icons.regular} color={palette.accent}/>
            <Text style={styles.sectionTitle}>Payment Method</Text>
          </View>
          <Text style={styles.summaryLabel}>Cash on delivery. No real payment is collected in this offline submission.</Text>
        </View>
        {/* Order Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Truck size={tokens.icons.regular} color={palette.accent}/>
            <Text style={styles.sectionTitle}>Order Summary</Text>
          </View>
          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₹{total.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.summaryValue}>₹0</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax</Text>
              <Text style={styles.summaryValue}>₹0</Text>
            </View>
            <View style={[styles.summaryRow, styles.total]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        {!!error && <Text accessibilityRole="alert" style={{ color: palette.text }}>{error}</Text>}
        <TouchableOpacity style={styles.placeOrderButton} disabled={loading || isLoading} accessibilityRole="button" accessibilityState={{disabled:loading || isLoading}} onPress={handleplaceorder}>
          <Text style={styles.placeOrderButtonText}>{loading ? "PLACING ORDER…" : "PLACE ORDER"}</Text>
        </TouchableOpacity>
      </View>
    </View>);
}
const makeStyles = (palette: typeof tokens.light) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.background,
    },
    header: {
        padding: 15,
        paddingTop: 50,
        backgroundColor: palette.background,
        borderBottomWidth: 1,
        borderBottomColor: palette.border,
    },
    headerTitle: {
        fontSize: tokens.typography.heading,
        fontWeight: "bold",
        color: palette.text,
    },
    content: {
        flex: 1,
        padding: 15,
    },
    section: {
        marginBottom: 20,
        backgroundColor: palette.background,
        borderRadius: 10,
        padding: 15,
        shadowColor: palette.shadow,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: tokens.shadows.opacity,
        shadowRadius: tokens.shadows.radius,
        elevation: tokens.shadows.elevation,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: tokens.typography.subtitle,
        fontWeight: "bold",
        color: palette.text,
        marginLeft: 10,
    },
    form: {
        gap: 10,
    },
    input: {
        backgroundColor: palette.surface,
        padding: 15,
        borderRadius: 10,
        fontSize: tokens.typography.body,
        marginBottom: 10,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    halfInput: {
        width: "48%",
    },
    summary: {
        gap: 10,
    },
    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 5,
    },
    summaryLabel: {
        fontSize: tokens.typography.body,
        color: palette.muted,
    },
    summaryValue: {
        fontSize: tokens.typography.body,
        color: palette.text,
    },
    total: {
        borderTopWidth: 1,
        borderTopColor: palette.border,
        marginTop: 10,
        paddingTop: 10,
    },
    totalLabel: {
        fontSize: tokens.typography.subtitle,
        fontWeight: "bold",
        color: palette.text,
    },
    totalValue: {
        fontSize: tokens.typography.subtitle,
        fontWeight: "bold",
        color: palette.accent,
    },
    footer: {
        padding: 15,
        backgroundColor: palette.background,
        borderTopWidth: 1,
        borderTopColor: palette.border,
    },
    placeOrderButton: {
        backgroundColor: palette.accent,
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
    },
    placeOrderButtonText: {
        color: palette.onAccent,
        fontSize: tokens.typography.body,
        fontWeight: "bold",
    },
});
