import { SIZES, SPACING } from "@/config/theme";
import { useAuth } from "@/context/AuthContext"; // On importe le AuthContext
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function StudentProfile() {
  const { theme } = useTheme();
  const { signOut, user } = useAuth(); // Récupération de la fonction de déconnexion

  const handleLogout = () => {
    Alert.alert("Déconnexion", "Voulez-vous vraiment vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Se déconnecter", style: "destructive", onPress: signOut },
    ]);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
          <Text style={styles.avatarText}>{user?.name?.charAt(0) || "S"}</Text>
        </View>
        <Text style={[styles.name, { color: theme.text }]}>
          {user?.name || "Étudiant"}
        </Text>
        <Text style={[styles.email, { color: theme.subText }]}>
          {user?.email}
        </Text>
        <View style={[styles.badge, { backgroundColor: theme.inputBg }]}>
          <Text style={{ color: theme.primary, fontWeight: "bold" }}>
            Student
          </Text>
        </View>
      </View>

      <View style={styles.actionSection}>
        <TouchableOpacity
          style={[styles.logoutBtn, { backgroundColor: theme.error }]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={24} color="#FFF" />
          <Text style={styles.logoutText}>Disconnect</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: SPACING.l },
  header: { alignItems: "center", marginVertical: SPACING.xl * 2 },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.m,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    elevation: 5,
  },
  avatarText: { fontSize: 40, fontWeight: "bold", color: "#FFF" },
  name: { fontSize: SIZES.h2, fontWeight: "bold", marginBottom: 4 },
  email: { fontSize: SIZES.body, marginBottom: SPACING.m },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },

  actionSection: { marginTop: "auto", marginBottom: SPACING.l },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: SIZES.radius,
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    elevation: 2,
  },
  logoutText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
});
