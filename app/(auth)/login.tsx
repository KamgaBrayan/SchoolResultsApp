import { SIZES, SPACING } from "@/config/theme";
import { UserRole } from "@/constants/types";
import { DUMMY_USERS } from "@/constants/users"; // Make sure to create this file as discussed
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen() {
  const { theme } = useTheme();
  const { signIn } = useAuth(); // We don't use signUp for the mock backend demo

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  // --- DEMO FEATURE: AUTO-FILL CREDENTIALS ---
  const fillCredentials = (role: UserRole) => {
    const user = DUMMY_USERS.find((u) => u.role === role);
    if (user) {
      setEmail(user.email);
      setPassword(user.password);
    }
  };

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);

    if (isRegistering) {
      // Simulating registration restriction for the demo
      setTimeout(() => {
        Alert.alert(
          "Demo Mode",
          "Registration is simulated. Please use the existing demo accounts to log in."
        );
        setIsRegistering(false);
        setLoading(false);
      }, 1000);
    } else {
      // Real Mock Login
      const result = await signIn(email, password);

      if (result.error) {
        Alert.alert("Login Failed", result.error);
      }
      // If success, _layout.tsx handles the redirection automatically
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <LinearGradient
        colors={[theme.primary, "#8B5CF6"]}
        style={styles.background}
      >
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Ionicons name="school" size={60} color={theme.primary} />
          </View>
          <Text style={styles.appName}>SchoolApp</Text>
          <Text style={styles.appTagline}>Manage your school with ease</Text>
        </View>

        <View
          style={[styles.formContainer, { backgroundColor: theme.background }]}
        >
          <Text style={[styles.title, { color: theme.text }]}>
            {isRegistering ? "Create an Account" : "Welcome Back!"}
          </Text>
          <Text style={[styles.subtitle, { color: theme.subText }]}>
            {isRegistering
              ? "Enter your details to create an account"
              : "Enter your credentials to log in"}
          </Text>

          {/* Email Input */}
          <View
            style={[styles.inputWrapper, { backgroundColor: theme.inputBg }]}
          >
            <Ionicons name="mail-outline" size={20} color={theme.subText} />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="Email Address"
              placeholderTextColor={theme.subText}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          {/* Password Input */}
          <View
            style={[styles.inputWrapper, { backgroundColor: theme.inputBg }]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={theme.subText}
            />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="Password"
              placeholderTextColor={theme.subText}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          {/* Action Button */}
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.primary }]}
            onPress={handleAuth}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.btnText}>
                {isRegistering ? "Sign Up" : "Log In"}
              </Text>
            )}
          </TouchableOpacity>

          {/* Toggle Login/Register */}
          <TouchableOpacity
            onPress={() => setIsRegistering(!isRegistering)}
            style={styles.footerLink}
          >
            <Text style={{ color: theme.subText }}>
              {isRegistering
                ? "Already have an account? "
                : "Don't have an account? "}
              <Text style={{ color: theme.primary, fontWeight: "bold" }}>
                {isRegistering ? "Log In" : "Sign Up"}
              </Text>
            </Text>
          </TouchableOpacity>

          {/* Role Hint (Clickable for Demo) */}
          <View style={styles.hintBox}>
            <Text style={styles.hintTitle}>💡 Quick Access (Tap to fill):</Text>
            <View style={styles.hintRow}>
              <TouchableOpacity
                onPress={() => fillCredentials("ADMIN")}
                style={styles.hintChip}
              >
                <Text style={styles.hintText}>Admin</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => fillCredentials("TEACHER")}
                style={styles.hintChip}
              >
                <Text style={styles.hintText}>Teacher</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => fillCredentials("STUDENT")}
                style={styles.hintChip}
              >
                <Text style={styles.hintText}>Student</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.hintSub}>Password: 123</Text>
          </View>
        </View>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  background: { flex: 1, justifyContent: "flex-end" },
  logoContainer: {
    position: "absolute",
    top: "5%",
    width: "100%",
    alignItems: "center",
    marginBottom: SPACING.xl,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.m,
    elevation: 10,
  },
  appName: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFF",
    letterSpacing: 1,
  },
  appTagline: { fontSize: 14, color: "rgba(255,255,255,0.8)", marginTop: 5 },

  formContainer: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: SPACING.xl,
    paddingBottom: 50,
    elevation: 20,
  },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 5 },
  subtitle: { fontSize: 14, marginBottom: SPACING.xl },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.m,
    borderRadius: SIZES.radius,
    height: 55,
    marginBottom: SPACING.m,
  },
  input: { flex: 1, marginLeft: 10, height: "100%" },

  btn: {
    height: 55,
    borderRadius: SIZES.radius,
    justifyContent: "center",
    alignItems: "center",
    marginTop: SPACING.m,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  btnText: { color: "#FFF", fontSize: 18, fontWeight: "bold" },

  footerLink: { alignItems: "center", marginTop: SPACING.l },

  hintBox: {
    marginTop: SPACING.m,
    backgroundColor: "rgba(0,0,0,0.04)",
    borderRadius: 12,
    alignItems: "center",
  },
  hintTitle: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 8,
    fontWeight: "600",
  },
  hintRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 6,
  },
  hintChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#E0E7FF",
    borderRadius: 20,
  },
  hintText: {
    fontSize: 12,
    color: "#4F46E5",
    fontWeight: "bold",
    textAlign: "center",
  },
  hintSub: {
    fontSize: 10,
    color: "#9CA3AF",
    fontStyle: "italic",
  },
});
