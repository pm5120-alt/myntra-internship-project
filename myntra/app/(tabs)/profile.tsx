import { Button } from '@/components/Primitives';
import { usePalette, tokens } from '@/context/Personalization';
import ThemeSettings from '@/components/ThemeSettings';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, } from "@/components/Primitives";
import { useRouter } from "expo-router";
import { User, Package, Heart, CreditCard, MapPin, Settings, LogOut, ChevronRight, } from "lucide-react-native";
import React from "react";
import { useAuth } from "@/context/AuthContext";
const menuItems = [
    { icon: Package, label: "Orders", route: "/orders" },
    { icon: Heart, label: "Wishlist", route: "/wishlist" },
    { icon: CreditCard, label: "Payment Methods", route: "/payments" },
    { icon: MapPin, label: "Addresses", route: "/addresses" },
    { icon: Settings, label: "Settings", route: "/settings" },
];
export default function Profile() {
    const palette = usePalette();
    const styles = makeStyles(palette);
    const router = useRouter();
    const { user, logout } = useAuth();
    const handleLogout = async () => {
        await logout();
        router.replace("/");
    };
    if (!user) {
        return (<View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>
        <View style={styles.emptyState}>
          <User size={tokens.icons.illustration} color={palette.accent}/>
          <Text style={styles.emptyTitle}>
            Please login to view your profile
          </Text>
          <TouchableOpacity style={styles.loginButton} onPress={() => router.push("/login")}>
            <Text style={styles.loginButtonText}>LOGIN</Text>
          </TouchableOpacity>
        </View>
      </View>);
    }
    return (<View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView style={styles.content}>
    <ThemeSettings />
    <Button title="Notifications & preferences" onPress={() => router.push("/notifications")}/>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <User size={tokens.icons.empty} color={palette.accent}/>
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
          </View>
        </View>

        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (<TouchableOpacity key={index} style={styles.menuItem} onPress={() => router.push(item.route as any)}>
              <View style={styles.menuItemLeft}>
                <item.icon size={tokens.icons.regular} color={palette.accent}/>
                <Text style={styles.menuItemLabel}>{item.label}</Text>
              </View>
              <ChevronRight size={tokens.icons.regular} color={palette.accent}/>
            </TouchableOpacity>))}
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={tokens.icons.regular} color={palette.accent}/>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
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
    userInfo: {
        flexDirection: "row",
        alignItems: "center",
        padding: 20,
        backgroundColor: palette.background,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: palette.accent,
        justifyContent: "center",
        alignItems: "center",
    },
    userDetails: {
        marginLeft: 15,
    },
    userName: {
        fontSize: tokens.typography.title,
        fontWeight: "bold",
        color: palette.text,
        marginBottom: 5,
    },
    userEmail: {
        fontSize: tokens.typography.small,
        color: palette.muted,
    },
    menuSection: {
        marginTop: 20,
    },
    menuItem: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 15,
        backgroundColor: palette.background,
        borderBottomWidth: 1,
        borderBottomColor: palette.border,
    },
    menuItemLeft: {
        flexDirection: "row",
        alignItems: "center",
    },
    menuItemLabel: {
        fontSize: tokens.typography.body,
        color: palette.text,
        marginLeft: 15,
    },
    logoutButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        padding: 15,
        marginTop: 20,
        marginHorizontal: 15,
        borderRadius: 10,
        backgroundColor: palette.background,
        borderWidth: tokens.borders.thin,
        borderColor: palette.border,
    },
    logoutText: {
        marginLeft: 10,
        fontSize: tokens.typography.body,
        color: palette.accent,
        fontWeight: "bold",
    },
});
