import { subscribe } from '@/utils/events';
import { usePalette, tokens } from '@/context/Personalization';
import CartControls from '@/components/CartControls';
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet, ActivityIndicator, } from "@/components/Primitives";
import { useRouter } from "expo-router";
import { ShoppingBag, Minus, Plus, Trash2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import axios from "@/utils/api";
const bagItems = [
    {
        id: 1,
        name: "White Cotton T-Shirt",
        brand: "H&M",
        size: "L",
        price: 799,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&auto=format&fit=crop",
    },
    {
        id: 2,
        name: "Blue Denim Jacket",
        brand: "Levis",
        size: "M",
        price: 2999,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=500&auto=format&fit=crop",
    },
];
export default function Bag() {
    const palette = usePalette();
    const styles = makeStyles(palette);
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const { user } = useAuth();
    const account = React.useRef(user?._id);
    account.current = user?._id;
    const [storedItems, setbag] = useState<any>(null);
    const [loadedOwner, setLoadedOwner] = useState<string>();
    const bag = loadedOwner === user?._id ? storedItems : null;
    useEffect(() => {
        // Simulate loading time
        fetchproduct();
        return subscribe(fetchproduct);
    }, [user?._id]);
    const fetchproduct = async () => {
        const owner = user?._id;
        if (user) {
            try {
                setIsLoading(true);
                const bag = await axios.get(`/bag/${user._id}`);
                if (account.current === owner) {
                    setbag(bag.data);
                    setLoadedOwner(owner);
                }
            }
            catch (error) {
                console.log(error);
                setIsLoading(false);
            }
            finally {
                setIsLoading(false);
            }
        }
    };
    if (!user) {
        return (<View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Shopping Bag</Text>
        </View>
        <View style={styles.emptyState}>
          <ShoppingBag size={tokens.icons.illustration} color={palette.accent}/>
          <Text style={styles.emptyTitle}>Please login to view your bag</Text>
          <TouchableOpacity style={styles.loginButton} onPress={() => router.push("/login")}>
            <Text style={styles.loginButtonText}>LOGIN</Text>
          </TouchableOpacity>
        </View>
      </View>);
    }
    if (isLoading) {
        return (<View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={palette.accent}/>
      </View>);
    }
    const total = bag?.reduce((sum: any, item: any) => sum + (item.saved ? 0 : (item.productId?.price || 0) * item.quantity), 0);
    const handledelete = async (itemid: any) => {
        try {
            await axios.delete(`/bag/${itemid}`);
            fetchproduct();
        }
        catch (error) {
            console.log(error);
        }
    };
    return (<View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shopping Bag</Text>
      </View>

      <ScrollView style={styles.content}>
        {bag?.map((item: any) => (<View key={item._id} style={styles.bagItem}>
            <Image source={{ uri: item.productId?.images?.[0] }} style={styles.itemImage}/>
            <View style={styles.itemInfo}>
              <Text style={styles.brandName}>{item.productId?.brand}</Text>
              <Text style={styles.itemName}>{item.productId?.name || "Product unavailable"}</Text>
              <Text style={styles.itemSize}>Size: {item.size}</Text>
              <Text style={styles.itemPrice}>₹{item.productId?.price || 0}</Text>

              <CartControls item={item} refresh={fetchproduct}/>
              <View style={styles.quantityContainer}>
                <TouchableOpacity style={styles.quantityButton}>
                  <Minus size={tokens.icons.medium} color={palette.accent}/>
                </TouchableOpacity>
                <Text style={styles.quantity}>{item.quantity}</Text>
                <TouchableOpacity style={styles.quantityButton}>
                  <Plus size={tokens.icons.medium} color={palette.accent}/>
                </TouchableOpacity>
                <TouchableOpacity style={styles.removeButton} onPress={() => handledelete(item._id)}>
                  <Trash2 size={tokens.icons.medium} color={palette.accent}/>
                </TouchableOpacity>
              </View>
            </View>
          </View>))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalAmount}>₹{total}</Text>
        </View>
        <TouchableOpacity style={styles.checkoutButton} onPress={() => router.push("/checkout")}>
          <Text style={styles.checkoutButtonText}>PLACE ORDER</Text>
        </TouchableOpacity>
      </View>
    </View>);
}
const makeStyles = (palette: typeof tokens.light) => StyleSheet.create({
    loaderContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: palette.background,
    },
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
    emptyState: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    emptyTitle: {
        fontSize: tokens.typography.subtitle,
        color: palette.text,
        marginTop: 20,
        marginBottom: 20,
    },
    loginButton: {
        backgroundColor: palette.accent,
        paddingHorizontal: 40,
        paddingVertical: 15,
        borderRadius: 10,
    },
    loginButtonText: {
        color: palette.onAccent,
        fontSize: tokens.typography.body,
        fontWeight: "bold",
    },
    bagItem: {
        flexDirection: "row",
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
    itemImage: {
        width: 100,
        height: 120,
    },
    itemInfo: {
        flex: 1,
        padding: 15,
    },
    brandName: {
        fontSize: tokens.typography.small,
        color: palette.muted,
        marginBottom: 5,
    },
    itemName: {
        fontSize: tokens.typography.body,
        color: palette.text,
        marginBottom: 5,
    },
    itemSize: {
        fontSize: tokens.typography.small,
        color: palette.muted,
        marginBottom: 5,
    },
    itemPrice: {
        fontSize: tokens.typography.body,
        fontWeight: "bold",
        color: palette.text,
        marginBottom: 10,
    },
    quantityContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    quantityButton: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: palette.surface,
        justifyContent: "center",
        alignItems: "center",
    },
    quantity: {
        marginHorizontal: 15,
        fontSize: tokens.typography.body,
    },
    removeButton: {
        marginLeft: "auto",
    },
    footer: {
        padding: 15,
        backgroundColor: palette.background,
        borderTopWidth: 1,
        borderTopColor: palette.border,
    },
    totalContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 15,
    },
    totalLabel: {
        fontSize: tokens.typography.body,
        color: palette.text,
    },
    totalAmount: {
        fontSize: tokens.typography.subtitle,
        fontWeight: "bold",
        color: palette.text,
    },
    checkoutButton: {
        backgroundColor: palette.accent,
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
    },
    checkoutButtonText: {
        color: palette.onAccent,
        fontSize: tokens.typography.body,
        fontWeight: "bold",
    },
});
