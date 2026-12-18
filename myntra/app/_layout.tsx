import LiveSync from '@/components/LiveSync';
import { Personalization } from '@/context/Personalization';
import { DarkTheme, DefaultTheme, ThemeProvider, } from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { AuthProvider } from "@/context/AuthContext";
// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();
export default function RootLayout() { return <AuthProvider><Personalization><RootContent /></Personalization></AuthProvider>; }
function RootContent() {
    const colorScheme = useColorScheme();
    const [loaded] = useFonts({
        SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    });
    useEffect(() => {
        if (loaded) {
            SplashScreen.hideAsync();
        }
    }, [loaded]);
    if (!loaded) {
        return null;
    }
    return (<ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <>
        <LiveSync />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)"/>
          <Stack.Screen name="(auth)"/>
          {/* <Stack.Screen name="(auth)" /> */}
        </Stack>
        <StatusBar style="auto"/>
      </>
    </ThemeProvider>);
}
