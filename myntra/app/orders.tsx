import * as FileSystem from 'expo-file-system';
import * as storage from '@/utils/persistence';
import { Button, TextInput } from '@/components/Primitives';
import { subscribe } from '@/utils/events';
import { usePalette, tokens } from '@/context/Personalization';
import { useEffect, useState } from "react";
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, ActivityIndicator, } from "@/components/Primitives";
import { useRouter } from "expo-router";
import { Package, ChevronRight, MapPin, Truck, Clock, Calendar, CreditCard, } from "lucide-react-native";
import React from "react";
import axios from "@/utils/api";
import { useAuth } from "@/context/AuthContext";
export default function Orders() {
    const palette = usePalette();
    const styles = makeStyles(palette);
    const router = useRouter();
    const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();
    const account = React.useRef(user?._id);
    account.current = user?._id;
    const [orders, setorder] = useState<any>(null);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [status, setStatus] = useState('');
    const [payment, setPayment] = useState('');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [sort, setSort] = useState('newest');
    const [error, setError] = useState('');
    async function refresh() { const owner = user?._id; if (!user) {
        setIsLoading(false);
        return;
    } try {
        const r = await axios.get('/order/user/' + user._id, { params: { page, status, paymentMethod: payment, from: from || undefined, to: to || undefined, sort } });
        if (account.current !== owner)
            return;
        setorder(r.data.items);
        setPages(r.data.pages);
        setError('');
    }
    catch (e) {
        setError((e as any).response?.data?.message || 'Unable to load orders');
    }
    finally {
        setIsLoading(false);
    } }
    useEffect(() => { setorder(null); refresh(); return subscribe(refresh); }, [user?._id, page, status, payment, from, to, sort]);
    async function action(id: string, action: string) { try {
        await axios.post('/order/' + id + '/' + action);
        await refresh();
    }
    catch (e) {
        setError((e as any).response?.data?.message || 'Action failed');
    } }
    async function invoice(id: string) { try {
        if (typeof document !== 'undefined') {
            const r = await axios.get('/order/' + id + '/invoice', { responseType: 'blob' });
            const url = URL.createObjectURL(r.data);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'invoice-' + id + '.pdf';
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }
        else {
            const token = await storage.getItemAsync('authToken');
            const result = await FileSystem.downloadAsync(axios.defaults.baseURL + '/order/' + id + '/invoice', FileSystem.documentDirectory + 'invoice-' + id + '.pdf', { headers: { Authorization: 'Bearer ' + token } });
            if (result.status !== 200)
                throw Error('Download failed');
            setError('Invoice saved to ' + result.uri);
        }
    }
    catch {
        setError('Invoice download failed');
    } }
    if (isLoading) {
        return (<View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={palette.accent}/>
        </View>);
    }
    const toggleOrderDetails = (orderId: string) => {
        setExpandedOrder(expandedOrder === orderId ? null : orderId);
    };
    if (!orders) {
        return (<View style={styles.container}>
        <Text>{error || (!user ? "Log in to view orders" : "No orders yet")}</Text>
      </View>);
    }
    return (<View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>

      <ScrollView style={styles.content}>
        {!!error && <Text accessibilityRole="alert" style={{ color: palette.text }}>{error}</Text>}
        <TextInput style={{ color: palette.text }} accessibilityLabel="Order status filter" placeholder="Status (e.g. Delivered)" value={status} onChangeText={v => { setPage(1); setStatus(v); }}/>
        <TextInput style={{ color: palette.text }} accessibilityLabel="Payment method filter" placeholder="Payment method (e.g. COD)" value={payment} onChangeText={v => { setPage(1); setPayment(v); }}/>
        <TextInput style={{ color: palette.text }} placeholder="From YYYY-MM-DD" value={from} onChangeText={v => { setPage(1); setFrom(v); }}/><TextInput style={{ color: palette.text }} placeholder="To YYYY-MM-DD" value={to} onChangeText={v => { setPage(1); setTo(v); }}/>
        {['newest', 'oldest', 'total'].map(v => <Button key={v} title={'Sort ' + v} onPress={() => setSort(v)}/>)}
        <Button title="Previous page" disabled={page <= 1} onPress={() => setPage(page - 1)}/><Text style={{ color: palette.text }}>Page {page} / {pages || 1}</Text><Button title="Next page" disabled={page >= pages} onPress={() => setPage(page + 1)}/>

        {orders.map((order: any) => (<View key={order._id} style={styles.orderCard}>
            <TouchableOpacity style={styles.orderHeader} onPress={() => toggleOrderDetails(order._id)}>
              <View>
                <Text style={styles.orderId}>Order #{order._id}</Text>
                <Text style={styles.orderDate}>{order.date}</Text>
              </View>
              <View style={styles.statusContainer}>
                <Package size={tokens.icons.small} color={palette.accent}/>
                <Text style={styles.orderStatus}>{order.status}</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.itemsContainer}>
              {order.items.map((item: any) => (<View key={item._id} style={styles.orderItem}>
                  <Image source={{ uri: item.images?.[0] }} style={styles.itemImage}/>
                  <View style={styles.itemInfo}>
                    <Text style={styles.brandName}>{item.brand}</Text>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemPrice}>₹{item.price} × {item.quantity} · {item.size} {item.color} · {item.sku}</Text>
                  </View>
                </View>))}
            </View>

            {expandedOrder === order._id && (<View style={styles.orderDetails}>
                <View style={styles.detailSection}>
                  <View style={styles.detailHeader}>
                    <MapPin size={tokens.icons.medium} color={palette.accent}/>
                    <Text style={styles.detailTitle}>Shipping Address</Text>
                  </View>
                  <Text style={styles.detailText}>{order.shippingAddress}</Text>
                </View>

                <View style={styles.detailSection}>
                  <View style={styles.detailHeader}>
                    <CreditCard size={tokens.icons.medium} color={palette.accent}/>
                    <Text style={styles.detailTitle}>Payment Method</Text>
                  </View>
                  <Text style={styles.detailText}>{order.paymentMethod}</Text>
                </View>

                <View style={styles.detailSection}>
                  <View style={styles.detailHeader}>
                    <Truck size={tokens.icons.medium} color={palette.accent}/>
                    <Text style={styles.detailTitle}>Tracking Information</Text>
                  </View>
                  <View style={styles.trackingInfo}>
                    <Text style={styles.trackingNumber}>
                      Tracking Number: {order.tracking.number}
                    </Text>
                    <Text style={styles.trackingCarrier}>
                      Carrier: {order.tracking.carrier}
                    </Text>
                  </View>

                  <View style={styles.timeline}>
                    {order.tracking.timeline.map((event: any, index: any) => (<View key={index} style={styles.timelineEvent}>
                        <View style={styles.timelinePoint}/>
                        <View style={styles.timelineContent}>
                          <Text style={styles.timelineStatus}>
                            {event.status}
                          </Text>
                          <Text style={styles.timelineLocation}>
                            {event.location}
                          </Text>
                          <Text style={styles.timelineTimestamp}>
                            {event.timestamp}
                          </Text>
                        </View>
                        {index !== order.tracking.timeline.length - 1 && (<View style={styles.timelineLine}/>)}
                      </View>))}
                  </View>
                </View>
              </View>)}

            <Text style={{ color: palette.text }}>Invoice: {order.invoice} · Payment: {order.paymentStatus}</Text>
            <Button title="Download invoice" onPress={() => invoice(order._id)}/><Button title="Reorder" onPress={() => action(order._id, 'reorder')}/>
            {order.status === 'Processing' && <Button title="Cancel order" onPress={() => action(order._id, 'cancel')}/>}
            {order.status === 'Delivered' && <Button title="Request return" onPress={() => action(order._id, 'return')}/>}
            <View style={styles.orderFooter}>
              <View style={styles.totalContainer}>
                <Text style={styles.totalLabel}>Order Total</Text>
                <Text style={styles.totalAmount}>₹{order.total}</Text>
              </View>
              <TouchableOpacity style={styles.detailsButton} onPress={() => toggleOrderDetails(order._id)}>
                <Text style={styles.detailsButtonText}>
                  {expandedOrder === order._id ? "Hide Details" : "View Details"}
                </Text>
                <ChevronRight size={tokens.icons.medium} color={palette.accent}/>
              </TouchableOpacity>
            </View>
          </View>))}
      </ScrollView>
    </View>);
}
const makeStyles = (palette: typeof tokens.light) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.background,
    },
    loaderContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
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
    orderCard: {
        backgroundColor: palette.background,
        borderRadius: 10,
        marginBottom: 15,
        shadowColor: palette.shadow,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: tokens.shadows.opacity,
        shadowRadius: tokens.shadows.radius,
        elevation: tokens.shadows.elevation,
        overflow: "hidden",
    },
    orderHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: palette.border,
    },
    orderId: {
        fontSize: tokens.typography.body,
        fontWeight: "bold",
        color: palette.text,
    },
    orderDate: {
        fontSize: tokens.typography.small,
        color: palette.muted,
        marginTop: 2,
    },
    statusContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: palette.surface,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 15,
    },
    orderStatus: {
        fontSize: tokens.typography.small,
        color: palette.text,
        marginLeft: 5,
    },
    itemsContainer: {
        padding: 15,
    },
    orderItem: {
        flexDirection: "row",
        marginBottom: 15,
    },
    itemImage: {
        width: 80,
        height: 100,
        borderRadius: 5,
    },
    itemInfo: {
        flex: 1,
        marginLeft: 15,
    },
    brandName: {
        fontSize: tokens.typography.small,
        color: palette.muted,
        marginBottom: 2,
    },
    itemName: {
        fontSize: tokens.typography.body,
        color: palette.text,
        marginBottom: 2,
    },
    itemSize: {
        fontSize: tokens.typography.small,
        color: palette.muted,
        marginBottom: 2,
    },
    itemPrice: {
        fontSize: tokens.typography.body,
        fontWeight: "bold",
        color: palette.text,
    },
    orderDetails: {
        padding: 15,
        borderTopWidth: 1,
        borderTopColor: palette.border,
    },
    detailSection: {
        marginBottom: 20,
    },
    detailHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    detailTitle: {
        fontSize: tokens.typography.body,
        fontWeight: "bold",
        color: palette.text,
        marginLeft: 10,
    },
    detailText: {
        fontSize: tokens.typography.small,
        color: palette.muted,
        lineHeight: 20,
    },
    trackingInfo: {
        marginBottom: 15,
    },
    trackingNumber: {
        fontSize: tokens.typography.small,
        color: palette.muted,
        marginBottom: 5,
    },
    trackingCarrier: {
        fontSize: tokens.typography.small,
        color: palette.muted,
    },
    timeline: {
        marginTop: 15,
    },
    timelineEvent: {
        flexDirection: "row",
        marginBottom: 20,
        position: "relative",
    },
    timelinePoint: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: palette.accent,
        marginTop: 5,
    },
    timelineLine: {
        position: "absolute",
        left: 5,
        top: 17,
        width: 2,
        height: "100%",
        backgroundColor: palette.surface,
    },
    timelineContent: {
        marginLeft: 15,
        flex: 1,
    },
    timelineStatus: {
        fontSize: tokens.typography.small,
        fontWeight: "bold",
        color: palette.text,
        marginBottom: 2,
    },
    timelineLocation: {
        fontSize: tokens.typography.small,
        color: palette.muted,
        marginBottom: 2,
    },
    timelineTimestamp: {
        fontSize: tokens.typography.caption,
        color: palette.muted,
    },
    orderFooter: {
        padding: 15,
        borderTopWidth: 1,
        borderTopColor: palette.border,
    },
    totalContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    totalLabel: {
        fontSize: tokens.typography.body,
        color: palette.muted,
    },
    totalAmount: {
        fontSize: tokens.typography.subtitle,
        fontWeight: "bold",
        color: palette.text,
    },
    detailsButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 10,
    },
    detailsButtonText: {
        fontSize: tokens.typography.body,
        color: palette.accent,
        marginRight: 5,
    },
});
