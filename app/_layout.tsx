import { COLORS } from "@/config/theme";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { DataProvider } from "@/context/DataContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from "@react-navigation/native";
import { Slot, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

const ProtectedLayout = () => {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";

    // CORRECTION ICI : On force le type en string[] pour éviter l'erreur TypeScript
    const isAtRoot = (segments as string[]).length === 0;

    if (!user && !inAuthGroup) {
      // 1. Pas connecté -> Login
      router.replace("/(auth)/login");
    } else if (user) {
      // 2. Connecté ? -> Dashboard
      if (inAuthGroup || isAtRoot) {
        if (user.role === "ADMIN") router.replace("/admin/dashboard");
        else if (user.role === "TEACHER")
          router.replace("/(teacher)/dashboard");
        else if (user.role === "STUDENT")
          router.replace("/(student)/dashboard");
      }
    }
  }, [user, isLoading, segments]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.light.primary} />
      </View>
    );
  }

  return <Slot />;
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <DataProvider>
        <ThemeProvider>
          <NavigationThemeProvider
            value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
          >
            <ProtectedLayout />
            <StatusBar style="auto" />
          </NavigationThemeProvider>
        </ThemeProvider>
      </DataProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
  },
});
