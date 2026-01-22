import { SIZES, SPACING } from "@/config/theme";
import { useData } from "@/context/DataContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

// Enhanced Stat Card with Gradient Background
const StatCard = ({ title, value, icon, gradientColors, onPress }: any) => (
  <TouchableOpacity
    style={styles.statCard}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.statGradient}
    >
      <View style={styles.statIconContainer}>
        <Ionicons name={icon} size={28} color="#FFF" />
      </View>
      <View style={styles.statTextContainer}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <View style={styles.statArrow}>
        <Ionicons
          name="arrow-forward"
          size={18}
          color="rgba(255,255,255,0.7)"
        />
      </View>
    </LinearGradient>
  </TouchableOpacity>
);

// Enhanced Action Card
const ActionCard = ({ icon, label, color, onPress }: any) => (
  <TouchableOpacity
    style={[styles.actionCard, { backgroundColor: color + "15" }]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={[styles.actionIconBox, { backgroundColor: color + "25" }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <Text style={[styles.actionLabel, { color }]}>{label}</Text>
  </TouchableOpacity>
);

export default function AdminDashboard() {
  const { theme, isDark } = useTheme();
  const { classes, students, subjects, grades } = useData();
  const router = useRouter();

  // Calculated Stats
  const totalClasses = classes.length;
  const totalStudents = students.length;
  const totalSubjects = subjects.length;

  const realPassRate = useMemo(() => {
    if (grades.length === 0) return 0;

    const passingGrades = grades.filter((g) => {
      const avg = (g.caScore + g.examScore) / 2;
      return avg >= 10;
    });

    return Math.round((passingGrades.length / grades.length) * 100);
  }, [grades]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Enhanced Header with Gradient */}
        <LinearGradient
          colors={isDark ? ["#4F46E5", "#7C3AED"] : ["#6366F1", "#8B5CF6"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>Good Morning ☀️</Text>
              <Text style={styles.username}>Administrator</Text>
              <Text style={styles.subtitle}>
                Here&apos;s what&apos;s happening today
              </Text>
            </View>
            <TouchableOpacity style={styles.profileBtn}>
              <LinearGradient
                colors={["rgba(255,255,255,0.3)", "rgba(255,255,255,0.1)"]}
                style={styles.profileGradient}
              >
                <Ionicons name="person" size={24} color="#FFF" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Stats Grid with Gradients */}
        <View style={styles.statsSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Overview
          </Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Classes"
              value={totalClasses}
              icon="school"
              gradientColors={["#6366F1", "#8B5CF6"]}
              theme={theme}
              // FIX: Absolute Path
              onPress={() => router.push("/admin/classes")}
            />
            <StatCard
              title="Students"
              value={totalStudents}
              icon="people"
              gradientColors={["#EC4899", "#F43F5E"]}
              theme={theme}
              // FIX: Go to classes to manage students
              onPress={() => router.push("/admin/classes")}
            />
            <StatCard
              title="Subjects"
              value={totalSubjects}
              icon="book"
              gradientColors={["#10B981", "#14B8A6"]}
              theme={theme}
              // FIX: Go to classes to manage subjects
              onPress={() => router.push("/admin/classes")}
            />
            <StatCard
              title="Pass Rate"
              value={`${realPassRate}%`}
              icon="trending-up"
              gradientColors={["#F59E0B", "#F97316"]}
              theme={theme}
              onPress={() => {}}
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Quick Actions
          </Text>
          <View style={styles.actionsGrid}>
            <ActionCard
              icon="add-circle"
              label="Add Class"
              color="#6366F1"
              // FIX: Absolute Path
              onPress={() => router.push("/admin/classes")}
            />
            <ActionCard
              icon="person-add"
              label="Add Student"
              color="#EC4899"
              // FIX: Absolute Path
              onPress={() => router.push("/admin/classes")}
            />
            <ActionCard
              icon="book"
              label="Add Subject"
              color="#10B981"
              // FIX: Absolute Path
              onPress={() => router.push("/admin/classes")}
            />
            <ActionCard
              icon="megaphone"
              label="Announce"
              color="#F59E0B"
              onPress={() => {}}
            />
            <ActionCard
              icon="calendar"
              label="Schedule"
              color="#8B5CF6"
              onPress={() => {}}
            />
            <ActionCard
              icon="stats-chart"
              label="Reports"
              color="#14B8A6"
              onPress={() => {}}
            />
          </View>
        </View>

        {/* Recent Activity Card */}
        <View style={styles.activitySection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Recent Activity
          </Text>
          <View style={[styles.activityCard, { backgroundColor: theme.card }]}>
            <View style={styles.activityIcon}>
              <Ionicons
                name="time-outline"
                size={48}
                color={theme.primary}
                opacity={0.3}
              />
            </View>
            <Text style={[styles.activityTitle, { color: theme.text }]}>
              No Recent Activity
            </Text>
            <Text style={[styles.activityText, { color: theme.subText }]}>
              Start by adding classes and students to see activity here
            </Text>
          </View>
        </View>

        {/* Bottom Spacing */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },

  // Enhanced Header
  headerGradient: {
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingBottom: SPACING.xl,
    marginBottom: SPACING.l,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: SPACING.l,
    paddingTop: SPACING.m,
  },
  greeting: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    marginBottom: 4,
  },
  username: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
  },
  profileBtn: {
    borderRadius: 50,
    overflow: "hidden",
  },
  profileGradient: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },

  // Stats Section
  statsSection: {
    paddingHorizontal: SPACING.l,
    marginTop: -20, // Pull up into header
  },
  sectionTitle: {
    fontSize: SIZES.h3,
    fontWeight: "700",
    marginBottom: SPACING.m,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.m,
    justifyContent: "space-between",
  },
  statCard: {
    width: (width - SPACING.l * 2 - SPACING.m) / 2,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  statGradient: {
    padding: SPACING.m,
    minHeight: 110,
  },
  statIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.s,
  },
  statTextContainer: {
    flex: 1,
  },
  statValue: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 2,
  },
  statTitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "600",
  },
  statArrow: {
    position: "absolute",
    bottom: SPACING.m,
    right: SPACING.m,
  },

  // Actions Section
  actionsSection: {
    paddingHorizontal: SPACING.l,
    marginTop: SPACING.l,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.m,
  },
  actionCard: {
    width: (width - SPACING.l * 2 - SPACING.m * 2) / 3,
    aspectRatio: 1,
    borderRadius: 16,
    padding: SPACING.m,
    justifyContent: "center",
    alignItems: "center",
  },
  actionIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.s,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },

  // Activity Section
  activitySection: {
    paddingHorizontal: SPACING.l,
    marginTop: SPACING.l,
  },
  activityCard: {
    borderRadius: 16,
    padding: SPACING.xl,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
    borderStyle: "dashed",
  },
  activityIcon: {
    marginBottom: SPACING.m,
  },
  activityTitle: {
    fontSize: SIZES.h3,
    fontWeight: "600",
    marginBottom: SPACING.s,
  },
  activityText: {
    fontSize: SIZES.body,
    textAlign: "center",
    lineHeight: 22,
  },
});
