import { usePalette, tokens } from '@/context/Personalization';
import { StyleSheet, Image, Platform, View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, } from "@/components/Primitives";
import { Collapsible } from "@/components/Collapsible";
import { ExternalLink } from "@/components/ExternalLink";
import ParallaxScrollView from "@/components/ParallaxScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { IconSymbol } from "@/components/ui/IconSymbol";
import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Search, X } from "lucide-react-native";
import axios from "@/utils/api";
// const categories = [
//   {
//     id: 1,
//     name: "Men",
//     subcategories: [
//       "T-Shirts",
//       "Shirts",
//       "Jeans",
//       "Trousers",
//       "Suits",
//       "Activewear",
//     ],
//     image:
//       "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=500&auto=format&fit=crop",
//     products: [
//       {
//         id: 1,
//         name: "Casual White T-Shirt",
//         brand: "Roadster",
//         price: 499,
//         discount: "60% OFF",
//         image:
//           "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&auto=format&fit=crop",
//       },
//       {
//         id: 2,
//         name: "Denim Jacket",
//         brand: "Levis",
//         price: 2499,
//         discount: "40% OFF",
//         image:
//           "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=500&auto=format&fit=crop",
//       },
//     ],
//   },
//   {
//     id: 2,
//     name: "Women",
//     subcategories: [
//       "Dresses",
//       "Tops",
//       "Ethnic Wear",
//       "Western Wear",
//       "Activewear",
//     ],
//     image:
//       "https://images.unsplash.com/photo-1618244972963-dbad0c4abf18?w=500&auto=format&fit=crop",
//     products: [
//       {
//         id: 3,
//         name: "Summer Dress",
//         brand: "ONLY",
//         price: 1299,
//         discount: "50% OFF",
//         image:
//           "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&auto=format&fit=crop",
//       },
//     ],
//   },
//   {
//     id: 3,
//     name: "Kids",
//     subcategories: [
//       "Boys Clothing",
//       "Girls Clothing",
//       "Infants",
//       "Toys",
//       "School Essentials",
//     ],
//     image:
//       "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=500&auto=format&fit=crop",
//     products: [],
//   },
//   {
//     id: 4,
//     name: "Beauty",
//     subcategories: [
//       "Makeup",
//       "Skincare",
//       "Haircare",
//       "Fragrances",
//       "Personal Care",
//     ],
//     image:
//       "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&auto=format&fit=crop",
//     products: [],
//   },
//   {
//     id: 5,
//     name: "Accessories",
//     subcategories: ["Watches", "Bags", "Jewellery", "Sunglasses", "Belts"],
//     image:
//       "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop",
//     products: [],
//   },
// ];
export default function TabTwoScreen() {
    const palette = usePalette();
    const styles = makeStyles(palette);
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [categories, setcategories] = useState<any>(null);
    useEffect(() => {
        const fetchproduct = async () => {
            try {
                setIsLoading(true);
                const cat = await axios.get("/category");
                setcategories(cat.data);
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
    if (isLoading) {
        return (<View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={palette.accent}/>
      </View>);
    }
    if (!categories) {
        return (<View style={styles.container}>
        <Text>Categories not found</Text>
      </View>);
    }
    const handleSearch = (query: string) => {
        setSearchQuery(query);
        setSelectedCategory(null);
        setSelectedSubcategory(null);
    };
    const clearSearch = () => {
        setSearchQuery("");
        setSelectedCategory(null);
        setSelectedSubcategory(null);
    };
    const handleCategorySelect = (categoryId: string) => {
        setSelectedCategory(categoryId);
        setSelectedSubcategory(null);
        setSearchQuery("");
    };
    const handleSubcategorySelect = (subcategoryId: string) => {
        setSelectedSubcategory(subcategoryId);
        setSearchQuery("");
    };
    const filtercategories = categories?.filter((category: any) => category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        category.subcategory.some((subcategory: any) => subcategory.toLowerCase().includes(searchQuery.toLowerCase())) ||
        category.productId.some((product: any) => product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.brand.toLowerCase().includes(searchQuery.toLowerCase())));
    const selectedcategorydata = selectedCategory
        ? categories?.find((cat: any) => cat._id === selectedCategory)
        : null;
    const renderProducts = (products: any) => {
        return products?.map((product: any) => (<TouchableOpacity key={product._id} style={styles.productCard} onPress={() => router.push(`/product/${product._id}`)}>
        <Image source={{ uri: product.images[0] }} style={styles.productImage}/>
        <View style={styles.productInfo}>
          <Text style={styles.brandName}>{product.brand}</Text>
          <Text style={styles.productName}>{product.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{product.price}</Text>
            <Text style={styles.discount}>{product.discount}</Text>
          </View>
        </View>
      </TouchableOpacity>));
    };
    return (<View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Categories</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search size={tokens.icons.medium} color={palette.accent} style={styles.searchIcon}/>
          <TextInput style={styles.searchInput} placeholder="Search for products, brands and more" value={searchQuery} onChangeText={handleSearch}/>
          {searchQuery !== "" && (<TouchableOpacity onPress={clearSearch}>
              <X size={tokens.icons.medium} color={palette.accent}/>
            </TouchableOpacity>)}
        </View>
      </View>
      <ScrollView style={styles.content}>
        {!selectedCategory && (<View style={styles.categoriesGrid}>
            {filtercategories?.map((category: any) => (<TouchableOpacity key={category._id} style={styles.categoryCard} onPress={() => handleCategorySelect(category._id)}>
                <Image source={{ uri: category.image }} style={styles.categoryImage}/>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.subcategories}>
                      {category?.subcategory?.map((sub: any, index: any) => (<TouchableOpacity key={index} style={styles.subcategoryTag} onPress={() => handleSubcategorySelect(sub)}>
                          <Text style={styles.subcategoryText}>{sub}</Text>
                        </TouchableOpacity>))}
                    </View>
                  </ScrollView>
                </View>
              </TouchableOpacity>))}
          </View>)}

        {selectedcategorydata && (<View style={styles.categoryDetail}>
            <View style={styles.categoryHeader}>
              <TouchableOpacity style={styles.backButton} onPress={() => setSelectedCategory(null)}>
                <Text style={styles.backButtonText}>← Back to Categories</Text>
              </TouchableOpacity>
              <Text style={styles.categoryTitle}>
                {selectedcategorydata.name}
              </Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subcategoriesScroll}>
              {selectedcategorydata.subcategory.map((sub: any, index: any) => (<TouchableOpacity key={index} style={[
                    styles.subcategoryButton,
                    selectedSubcategory === sub && styles.selectedSubcategory,
                ]} onPress={() => handleSubcategorySelect(sub)}>
                    <Text style={[
                    styles.subcategoryButtonText,
                    selectedSubcategory === sub &&
                        styles.selectedSubcategoryText,
                ]}>
                      {sub}
                    </Text>
                  </TouchableOpacity>))}
            </ScrollView>
            <View style={styles.productsGrid}>
              {renderProducts(selectedcategorydata?.productId)}
            </View>
          </View>)}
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
    searchContainer: {
        padding: 15,
        backgroundColor: palette.background,
        borderBottomWidth: 1,
        borderBottomColor: palette.border,
    },
    searchInputContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: palette.surface,
        borderRadius: 10,
        padding: 10,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: tokens.typography.body,
        color: palette.text,
    },
    content: {
        flex: 1,
    },
    categoriesGrid: {
        padding: 15,
    },
    categoryCard: {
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
    categoryImage: {
        width: "100%",
        height: 150,
    },
    categoryInfo: {
        padding: 15,
    },
    categoryName: {
        fontSize: tokens.typography.subtitle,
        fontWeight: "bold",
        color: palette.text,
        marginBottom: 10,
    },
    subcategories: {
        flexDirection: "row",
        flexWrap: "wrap",
    },
    subcategoryTag: {
        backgroundColor: palette.surface,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
        marginRight: 8,
        marginBottom: 8,
    },
    subcategoryText: {
        fontSize: tokens.typography.small,
        color: palette.muted,
    },
    categoryDetail: {
        flex: 1,
        padding: 15,
    },
    categoryHeader: {
        marginBottom: 15,
    },
    backButton: {
        marginBottom: 10,
    },
    backButtonText: {
        color: palette.accent,
        fontSize: tokens.typography.body,
    },
    categoryTitle: {
        fontSize: tokens.typography.heading,
        fontWeight: "bold",
        color: palette.text,
    },
    subcategoriesScroll: {
        marginBottom: 15,
    },
    subcategoryButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: palette.surface,
        marginRight: 10,
    },
    selectedSubcategory: {
        backgroundColor: palette.accent,
    },
    subcategoryButtonText: {
        fontSize: tokens.typography.small,
        color: palette.text,
    },
    selectedSubcategoryText: {
        color: palette.onAccent,
    },
    productsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    productCard: {
        width: "48%",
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
    productImage: {
        width: "100%",
        height: 200,
        resizeMode: "cover",
    },
    productInfo: {
        padding: 10,
    },
    brandName: {
        fontSize: tokens.typography.small,
        color: palette.muted,
        marginBottom: 4,
    },
    productName: {
        fontSize: tokens.typography.body,
        color: palette.text,
        marginBottom: 8,
    },
    priceRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    price: {
        fontSize: tokens.typography.body,
        fontWeight: "bold",
        color: palette.text,
        marginRight: 8,
    },
    discount: {
        fontSize: tokens.typography.small,
        color: palette.accent,
    },
});
