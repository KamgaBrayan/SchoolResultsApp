import { SIZES, SPACING } from "@/config/theme";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Profile() {
  const { theme } = useTheme();
  // Get user and sign out function
  const { signOut, user } = useAuth();
  // Get simulation tools
  const { seedDatabase, clearDatabase } = useData();

  // --- Handlers ---

  const handleSeed = () => {
    Alert.alert(
      "Generate Data",
      "This will overwrite existing data with simulation data (Classes, Students, Subjects). Continue?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Generate", onPress: () => seedDatabase() },
      ]
    );
  };

  const handleClear = () => {
    Alert.alert(
      "Reset App",
      "This will permanently delete ALL classes, students, and grades. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete All",
          style: "destructive",
          onPress: clearDatabase,
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert("Sign Out", "Do you want to return to the login screen?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: signOut, // Call context to destroy session
      },
    ]);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Header */}
        <View style={styles.header}>
          <View
            style={[styles.avatarContainer, { borderColor: theme.primary }]}
          >
            <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
              <Text style={styles.avatarText}>
                {user?.name ? user.name.charAt(0) : "T"}
              </Text>
            </View>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: theme.success,
                  borderColor: theme.background,
                },
              ]}
            />
          </View>
          <Text style={[styles.name, { color: theme.text }]}>
            {user?.name || "Teacher"}
          </Text>
          <Text style={[styles.role, { color: theme.subText }]}>
            {user?.email}
          </Text>
        </View>

        <View style={styles.divider} />

        {/* Simulation Tools Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Simulation Tools
          </Text>
          <Text style={[styles.sectionDesc, { color: theme.subText }]}>
            Use these tools to quickly populate the app for the demonstration.
          </Text>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.primary }]}
            onPress={handleSeed}
            activeOpacity={0.8}
          >
            <Ionicons name="construct" size={20} color="#FFF" />
            <Text style={styles.btnText}>Inject Demo Data</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.btn,
              {
                backgroundColor: theme.card,
                borderWidth: 1,
                borderColor: theme.error,
                marginTop: 10,
              },
            ]}
            onPress={handleClear}
            activeOpacity={0.8}
          >
            <Ionicons name="trash-outline" size={20} color={theme.error} />
            <Text style={[styles.btnText, { color: theme.error }]}>
              Wipe All Data
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.divider, { marginVertical: SPACING.l }]} />

        {/* Account / Sign Out Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            My Account
          </Text>
          <TouchableOpacity
            style={[styles.logoutBtn, { backgroundColor: theme.error + "15" }]} // Light red background
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={24} color={theme.error} />
            <Text style={[styles.logoutText, { color: theme.error }]}>
              Sign Out
            </Text>
          </TouchableOpacity>
        </View>

        {/* Version Info */}
        <View style={styles.footer}>
          <Text style={{ color: theme.subText, fontSize: 12 }}>
            SchoolResultsApp v1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: SPACING.l, paddingBottom: 50 },

  header: { alignItems: "center", marginVertical: SPACING.l },
  avatarContainer: { position: "relative", marginBottom: SPACING.m },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
  },
  avatarText: { fontSize: 40, fontWeight: "bold", color: "#FFF" },
  badge: {
    position: "absolute",
    bottom: 5,
    right: 5,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
  },
  name: { fontSize: SIZES.h2, fontWeight: "bold", marginBottom: 4 },
  role: { fontSize: SIZES.body },

  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    width: "100%",
    marginVertical: SPACING.l,
  },

  section: { marginTop: SPACING.s },
  sectionTitle: { fontSize: SIZES.h3, fontWeight: "bold", marginBottom: 8 },
  sectionDesc: { marginBottom: SPACING.l, lineHeight: 20 },

  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: SIZES.radius,
    gap: 10,
    elevation: 2,
  },
  btnText: { color: "#FFF", fontWeight: "bold", fontSize: 16 },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: SIZES.radius,
    gap: 10,
    borderWidth: 1,
    borderColor: "transparent",
  },
  logoutText: { fontWeight: "bold", fontSize: 16 },

  footer: { marginTop: SPACING.xl, alignItems: "center", gap: 4 },
});
