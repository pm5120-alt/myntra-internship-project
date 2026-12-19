import { usePalette, tokens } from '@/context/Personalization';
import ShoppingActivity from '@/components/ShoppingActivity';
import { ScrollView, View, Text, Image, TouchableOpacity, StyleSheet, ActivityIndicator, } from "@/components/Primitives";
import { useRouter } from "expo-router";
import { Search, ChevronRight } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import axios from "@/utils/api";
// const categories = [
//   {
//     id: 1,
//     name: "Men",
//     image:
//       "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=500&auto=format&fit=crop",
//   },
//   {
//     id: 2,
//     name: "Women",
//     image:
//       "https://images.unsplash.com/photo-1618244972963-dbad0c4abf18?w=500&auto=format&fit=crop",
//   },
//   {
//     id: 3,
//     name: "Kids",
//     image:
//       "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=500&auto=format&fit=crop",
//   },
//   {
//     id: 4,
//     name: "Beauty",
//     image:
//       "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&auto=format&fit=crop",
//   },
// ];
// const products = [
//   {
//     id: 1,
//     name: "Casual White T-Shirt",
//     brand: "Roadster",
//     price: "₹499",
//     discount: "60% OFF",
//     image:
//       "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&auto=format&fit=crop",
//   },
//   {
//     id: 2,
//     name: "Denim Jacket",
//     brand: "Levis",
//     price: "₹2499",
//     discount: "40% OFF",
//     image:
//       "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=500&auto=format&fit=crop",
//   },
//   {
//     id: 3,
//     name: "Summer Dress",
//     brand: "ONLY",
//     price: "₹1299",
//     discount: "50% OFF",
//     image:
//       "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&auto=format&fit=crop",
//   },
//   {
//     id: 4,
//     name: "Classic Sneakers",
//     brand: "Nike",
//     price: "₹3499",
//     discount: "30% OFF",
//     image:
//       "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop",
//   },
// ];
const deals = [
    {
        id: 1,
        title: "Under ₹599",
        image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&auto=format&fit=crop",
    },
    {
        id: 2,
        title: "40-70% Off",
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&auto=format&fit=crop",
    },
];
export default function Home() {
    const palette = usePalette();
    const styles = makeStyles(palette);
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [product, setproduct] = useState<any>(null);
    const [categories, setcategories] = useState<any>(null);
    const { user } = useAuth();
    const handleProductPress = (productId: number) => {
        if (!user) {
            router.push("/login");
        }
        else {
            router.push(`/product/${productId}`);
        }
    };
    useEffect(() => {
        const fetchproduct = async () => {
            try {
                setIsLoading(true);
                const cat = await axios.get("/category");
                const product = await axios.get("/product");
                setcategories(cat.data);
                setproduct(product.data);
            }
            catch (error) {
                console.log(error);
                setIsLoading(false);
            }
            finally {
                setIsLoading(false);
            }
        };
        fetchproduct();
    }, []);
    return (<ScrollView style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.logo}>MYNTRA</Text>
        <TouchableOpacity style={styles.searchButton}>
          <Search size={tokens.icons.regular} color={palette.accent}/>
        </TouchableOpacity>
      </View>

      <Image source={{
            uri: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&auto=format&fit=crop",
        }} style={styles.banner}/>

      <ShoppingActivity />
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>SHOP BY CATEGORY</Text>
          <TouchableOpacity style={styles.viewAll}>
            <Text style={styles.viewAllText}>View All</Text>
            <ChevronRight size={tokens.icons.medium} color={palette.accent}/>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
          {isLoading ? (<ActivityIndicator size="large" color={palette.accent} style={styles.loader}/>) : !categories || categories.length === 0 ? (<Text style={styles.emptyText}>No categories available</Text>) : (categories.map((category: any) => (<TouchableOpacity key={category._id} style={styles.categoryCard}>
                <Image source={{ uri: category.image }} accessibilityLabel={category.name + " fashion"} style={styles.categoryImage}/>
                <Text style={styles.categoryName}>{category.name}</Text>
              </TouchableOpacity>)))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>DEALS OF THE DAY</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dealsScroll}>
          {deals.map((deal) => (<TouchableOpacity key={deal.id} style={styles.dealCard}>
              <Image source={{ uri: deal.image }} style={styles.dealImage}/>
              <View style={styles.dealOverlay}>
                <Text style={styles.dealTitle}>{deal.title}</Text>
              </View>
            </TouchableOpacity>))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>TRENDING NOW</Text>
        </View>
        <View style={styles.productsGrid}>
          {isLoading ? (<ActivityIndicator size="large" color={palette.accent} style={styles.loader}/>) : !product || product.length === 0 ? (<Text style={styles.emptyText}>No Product available</Text>) : (<View style={styles.productsGrid}>
              {product.map((product: any) => (<TouchableOpacity key={product._id} style={styles.productCard} onPress={() => handleProductPress(product._id)}>
                  <Image source={{ uri: product.images[0] }} style={styles.productImage}/>
                  <View style={styles.productInfo}>
                    <Text style={styles.brandName}>{product.brand}</Text>
                    <Text style={styles.productName}>{product.name}</Text>
                    <View style={styles.priceRow}>
                      <Text style={styles.productPrice}>{product.price}</Text>
                      <Text style={styles.discount}>{product.discount}</Text>
                    </View>
                  </View>
                </TouchableOpacity>))}
            </View>)}
        </View>
      </View>
    </ScrollView>);
}
const makeStyles = (palette: typeof tokens.light) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.background,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 15,
        paddingTop: 50,
        backgroundColor: palette.background,
        borderBottomWidth: 1,
        borderBottomColor: palette.border,
    },
    emptyText: {
        textAlign: "center",
        marginTop: 20,
        fontSize: tokens.typography.body,
        color: palette.muted,
    },
    logo: {
        fontSize: tokens.typography.heading,
        fontWeight: "bold",
        color: palette.text,
    },
    searchButton: {
        padding: 8,
    },
    banner: {
        width: "100%",
        height: 200,
        resizeMode: "cover",
    },
    section: {
        padding: 15,
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: tokens.typography.subtitle,
        fontWeight: "bold",
        color: palette.text,
    },
    viewAll: {
        flexDirection: "row",
        alignItems: "center",
    },
    viewAllText: {
        color: palette.accent,
        marginRight: 5,
    },
    categoriesScroll: {
        marginHorizontal: -15,
    },
    categoryCard: {
        width: 100,
        marginHorizontal: 8,
    },
    categoryImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    categoryName: {
        textAlign: "center",
        marginTop: 8,
        fontSize: tokens.typography.small,
        color: palette.text,
    },
    dealsScroll: {
        marginHorizontal: -15,
    },
    dealCard: {
        width: 280,
        height: 150,
        marginHorizontal: 8,
        borderRadius: 10,
        overflow: "hidden",
    },
    dealImage: {
        width: "100%",
        height: "100%",
    },
    dealOverlay: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "rgba(0,0,0,0.4)",
        padding: 15,
    },
    dealTitle: {
        color: palette.onAccent,
        fontSize: tokens.typography.subtitle,
        fontWeight: "bold",
    },
    productsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginHorizontal: -8,
    },
    productCard: {
        width: "48%",
        marginHorizontal: "1%",
        marginBottom: 15,
        backgroundColor: palette.background,
        borderRadius: 10,
        shadowColor: palette.shadow,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: tokens.shadows.opacity,
        shadowRadius: tokens.shadows.radius,
        elevation: tokens.shadows.elevation,
    },
    productImage: {
        width: "100%",
        height: 200,
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
    },
    productInfo: {
        padding: 10,
    },
    brandName: {
        fontSize: tokens.typography.small,
        color: palette.muted,
        marginBottom: 2,
    },
    productName: {
        fontSize: tokens.typography.body,
        marginBottom: 5,
    },
    priceRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    productPrice: {
        fontSize: tokens.typography.body,
        fontWeight: "bold",
        color: palette.text,
        marginRight: 8,
    },
    discount: {
        fontSize: tokens.typography.small,
        color: palette.accent,
        fontWeight: "500",
    },
    loader: {
        marginTop: 50,
    },
});
