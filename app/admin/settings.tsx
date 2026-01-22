import { SIZES, SPACING } from "@/config/theme";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function AdminSettings() {
  const { theme } = useTheme();
  const { signOut } = useAuth();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Parameters</Text>

      <TouchableOpacity
        style={[
          styles.item,
          { backgroundColor: theme.card, borderBottomColor: theme.border },
        ]}
        onPress={() => signOut()} // Déconnexion directe pour l'exemple
      >
        <Ionicons name="log-out-outline" size={24} color={theme.error} />
        <Text style={[styles.itemText, { color: theme.error }]}>
          Disconnect
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: SPACING.m },
  title: {
    fontSize: SIZES.h1,
    fontWeight: "bold",
    marginBottom: SPACING.l,
    marginTop: SPACING.xl,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: SPACING.m,
    borderRadius: SIZES.radius,
    borderBottomWidth: 1,
  },
  itemText: { fontSize: 16, fontWeight: "600" },
});
