import { subscribe } from '@/utils/events';
import { usePalette, tokens } from '@/context/Personalization';
import { useAuth } from "@/context/AuthContext";
import axios from "@/utils/api";
import { useRouter } from "expo-router";
import { Heart, Trash2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, ActivityIndicator, } from "@/components/Primitives";
// const wishlistItems = [
//   {
//     id: 1,
//     name: "Premium Cotton T-Shirt",
//     brand: "H&M",
//     price: "₹799",
//     discount: "40% OFF",
//     image:
//       "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&auto=format&fit=crop",
//   },
//   {
//     id: 2,
//     name: "Slim Fit Denim Jacket",
//     brand: "Levis",
//     price: "₹2999",
//     discount: "30% OFF",
//     image:
//       "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=500&auto=format&fit=crop",
//   },
// ];
export default function Wishlist() {
    const palette = usePalette();
    const styles = makeStyles(palette);
    const router = useRouter();
    const { user } = useAuth();
    const account = React.useRef(user?._id);
    account.current = user?._id;
    const [storedItems, setwishlist] = useState<any>(null);
    const [loadedOwner, setLoadedOwner] = useState<string>();
    const wishlist = loadedOwner === user?._id ? storedItems : null;
    const [isLoading, setIsLoading] = useState(false);
    useEffect(() => {
        fetchproduct();
        return subscribe(fetchproduct);
    }, [user?._id]);
    const fetchproduct = async () => {
        const owner = user?._id;
        if (user) {
            try {
                setIsLoading(true);
                const bag = await axios.get(`/wishlist/${user._id}`);
                if (account.current === owner) {
                    setwishlist(bag.data);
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
    const handledelete = async (itemid: any) => {
        try {
            await axios.delete(`/wishlist/${itemid}`);
            fetchproduct();
        }
        catch (error) {
            console.log(error);
        }
    };
    if (!user) {
        return (<View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Wishlist</Text>
        </View>
        <View style={styles.emptyState}>
          <Heart size={tokens.icons.illustration} color={palette.accent}/>
          <Text style={styles.emptyTitle}>
            Please login to view your wishlist
          </Text>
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
    return (<View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Wishlist</Text>
      </View>

      <ScrollView style={styles.content}>
        {wishlist?.map((item: any) => (<View key={item._id} style={styles.wishlistItem}>
            <Image source={{ uri: item.productId?.images?.[0] }} style={styles.itemImage}/>
            <View style={styles.itemInfo}>
              <Text style={styles.brandName}>{item.productId?.brand}</Text>
              <Text style={styles.itemName}>{item.productId?.name || "Product unavailable"}</Text>
              <View style={styles.priceContainer}>
                <Text style={styles.price}>{item.productId?.price || 0}</Text>
                <Text style={styles.discount}>{item.productId.discount}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.removeButton} onPress={() => handledelete(item._id)}>
              <Trash2 size={tokens.icons.regular} color={palette.accent}/>
            </TouchableOpacity>
          </View>))}
      </ScrollView>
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
    wishlistItem: {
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
        marginBottom: 10,
    },
    priceContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    price: {
        fontSize: tokens.typography.body,
        fontWeight: "bold",
        color: palette.text,
        marginRight: 10,
    },
    discount: {
        fontSize: tokens.typography.small,
        color: palette.accent,
    },
    removeButton: {
        padding: 15,
        justifyContent: "center",
    },
});
