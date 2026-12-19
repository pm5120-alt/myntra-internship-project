import { usePalette, tokens } from '@/context/Personalization';
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ActivityIndicator, } from "@/components/Primitives";
import { useRouter } from "expo-router";
import React from "react";
import { Eye, EyeOff } from "lucide-react-native";
import { useAuth } from "@/context/AuthContext";
export default function Login() {
    const palette = usePalette();
    const styles = makeStyles(palette);
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [isloading, setisloading] = useState(false);
    const handleLogin = async () => {
        try {
            setisloading(true);
            await login(email, password);
            router.replace("/(tabs)");
        }
        catch (error) {
            console.error(error);
        }
        finally {
            setisloading(false);
        }
    };
    return (<View style={styles.container}>
      <Image source={{
            uri: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop",
        }} style={styles.backgroundImage}/>
      <View style={styles.formContainer}>
        <Text style={styles.title}>Welcome to Myntra</Text>
        <Text style={styles.subtitle}>Login to continue shopping</Text>
        <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"/>
        <View style={styles.passwordContainer}>
          <TextInput style={styles.passwordInput} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry={!showPassword}/>
          <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? (<EyeOff size={tokens.icons.medium} color={palette.accent}/>) : (<Eye size={tokens.icons.medium} color={palette.accent}/>)}
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={isloading}>
          {isloading ? (<ActivityIndicator color={palette.accent}/>) : (<Text style={styles.buttonText}>LOGIN</Text>)}
        </TouchableOpacity>

        <TouchableOpacity style={styles.signupLink} onPress={() => router.push("/signup")}>
          <Text style={styles.signupText}>Don't have an account? Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>);
}
const makeStyles = (palette: typeof tokens.light) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.background,
    },
    backgroundImage: {
        width: "100%",
        height: "50%",
        position: "absolute",
        top: 0,
    },
    formContainer: {
        flex: 1,
        justifyContent: "center",
        padding: 20,
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        marginTop: "60%",
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        marginBottom: 10,
        color: palette.text,
    },
    subtitle: {
        fontSize: tokens.typography.body,
        color: palette.muted,
        marginBottom: 30,
    },
    input: {
        backgroundColor: palette.surface,
        padding: 15,
        borderRadius: 10,
        marginBottom: 15,
        fontSize: tokens.typography.body,
    },
    passwordContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: palette.surface,
        borderRadius: 10,
        marginBottom: 15,
    },
    passwordInput: {
        flex: 1,
        padding: 15,
        fontSize: tokens.typography.body,
    },
    eyeIcon: {
        padding: 15,
    },
    button: {
        backgroundColor: palette.accent,
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 10,
    },
    buttonText: {
        color: palette.onAccent,
        fontSize: tokens.typography.body,
        fontWeight: "bold",
    },
    signupLink: {
        marginTop: 20,
        alignItems: "center",
    },
    signupText: {
        color: palette.accent,
        fontSize: tokens.typography.body,
    },
});
