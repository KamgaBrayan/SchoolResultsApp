import { SIZES, SPACING } from "@/config/theme";
import { useData } from "@/context/DataContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function StudentDashboard() {
  const { theme } = useTheme();
  const { students, classes, subjects, grades } = useData();

  // --- SIMULATION: LOG IN AS FIRST STUDENT ---
  const currentUser = students[0];
  // -------------------------------------------

  // FIX: Hook is now called unconditionally at the top level
  const stats = useMemo(() => {
    // Guard clause inside the hook
    if (!currentUser) {
      return { gpa: "0.00", passedSubjects: 0, totalSubjects: 0 };
    }

    const studentGrades = grades.filter((g) => g.studentId === currentUser.id);
    const totalSubjects = subjects.filter(
      (s) => s.classId === currentUser.classId
    ).length;

    let totalPoints = 0;
    let totalCoeff = 0;
    let passedSubjects = 0;

    studentGrades.forEach((g) => {
      // Find subject to get coeff
      const sub = subjects.find((s) => s.id === g.subjectId);
      if (sub) {
        const avg = (g.caScore + g.examScore) / 2;
        totalPoints += avg * sub.coefficient;
        totalCoeff += sub.coefficient;
        if (avg >= 10) passedSubjects++;
      }
    });

    const gpa = totalCoeff > 0 ? (totalPoints / totalCoeff).toFixed(2) : "0.00";

    return { gpa, passedSubjects, totalSubjects };
  }, [currentUser, grades, subjects]);

  // FIX: Conditional Return is now AFTER all hooks
  if (!currentUser) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          styles.center,
          { backgroundColor: theme.background },
        ]}
      >
        <Ionicons name="alert-circle-outline" size={48} color={theme.subText} />
        <Text style={{ color: theme.text, marginTop: 10 }}>
          No student data found.
        </Text>
        <Text
          style={{ color: theme.subText, textAlign: "center", marginTop: 5 }}
        >
          Please add a student via the Admin Panel first.
        </Text>
      </SafeAreaView>
    );
  }

  const currentClass = classes.find((c) => c.id === currentUser.classId);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Welcome Banner */}
        <View style={[styles.banner, { backgroundColor: theme.primary }]}>
          <View>
            <Text style={styles.bannerLabel}>Welcome back,</Text>
            <Text style={styles.bannerTitle}>{currentUser.fullName}</Text>
            <Text style={styles.bannerSubtitle}>
              {currentClass?.name || "Unknown Class"} •{" "}
              {currentClass?.academicYear || "2024-2025"}
            </Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {currentUser.fullName.charAt(0)}
            </Text>
          </View>
        </View>

        {/* GPA Card */}
        <View style={[styles.gpaCard, { backgroundColor: theme.primary }]}>
          <View>
            <Text style={styles.gpaLabel}>Term Average</Text>
            <Text style={styles.gpaValue}>
              {stats.gpa}
              <Text style={{ fontSize: 20 }}>/20</Text>
            </Text>
          </View>
          <View style={styles.gpaIcon}>
            <Ionicons name="ribbon" size={48} color="rgba(255,255,255,0.3)" />
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={[styles.statItem, { backgroundColor: theme.card }]}>
            <Text style={[styles.statVal, { color: theme.text }]}>1st</Text>
            <Text style={[styles.statLab, { color: theme.subText }]}>Rank</Text>
          </View>
          <View style={[styles.statItem, { backgroundColor: theme.card }]}>
            <Text style={[styles.statVal, { color: theme.success }]}>
              {stats.passedSubjects}
            </Text>
            <Text style={[styles.statLab, { color: theme.subText }]}>
              Passed
            </Text>
          </View>
          <View style={[styles.statItem, { backgroundColor: theme.card }]}>
            <Text style={[styles.statVal, { color: theme.text }]}>
              {stats.totalSubjects}
            </Text>
            <Text style={[styles.statLab, { color: theme.subText }]}>
              Subjects
            </Text>
          </View>
          <View style={[styles.statItem, { backgroundColor: theme.card }]}>
            <Text style={[styles.statVal, { color: theme.secondary }]}>
              98%
            </Text>
            <Text style={[styles.statLab, { color: theme.subText }]}>
              Attend.
            </Text>
          </View>
        </View>

        {/* Notification */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Latest Updates
        </Text>
        <View
          style={[
            styles.noticeCard,
            { backgroundColor: theme.card, borderLeftColor: theme.secondary },
          ]}
        >
          <Text style={[styles.noticeTitle, { color: theme.text }]}>
            Term 1 Results Released
          </Text>
          <Text style={[styles.noticeBody, { color: theme.subText }]}>
            The administration has published the results for the first term.
            Check your report card tab.
          </Text>
          <Text style={[styles.noticeDate, { color: theme.subText }]}>
            2 hours ago
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { justifyContent: "center", alignItems: "center", padding: 20 },
  scroll: { padding: SPACING.m },
  banner: {
    padding: SPACING.l,
    borderRadius: SIZES.radius,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.l,
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  bannerLabel: { color: "rgba(255,255,255,0.8)", fontSize: SIZES.small },
  bannerTitle: { color: "#FFF", fontSize: SIZES.h2, fontWeight: "bold" },
  bannerSubtitle: { color: "rgba(255,255,255,0.9)", marginTop: 4 },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { color: "#FFF", fontSize: 24, fontWeight: "bold" },

  gpaCard: {
    padding: SPACING.l,
    borderRadius: SIZES.radius,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.l,
    elevation: 4,
  },
  gpaLabel: {
    color: "rgba(255,255,255,0.8)",
    fontSize: SIZES.body,
    fontWeight: "600",
  },
  gpaValue: { color: "#FFF", fontSize: 42, fontWeight: "bold" },
  gpaIcon: { transform: [{ rotate: "15deg" }] },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: SPACING.m,
    marginBottom: SPACING.l,
  },
  statItem: {
    flex: 1,
    padding: SPACING.m,
    borderRadius: SIZES.radius,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
  },
  statVal: { fontSize: SIZES.h2, fontWeight: "bold" },
  statLab: { fontSize: SIZES.small },

  sectionTitle: {
    fontSize: SIZES.h3,
    fontWeight: "bold",
    marginBottom: SPACING.m,
  },
  noticeCard: {
    padding: SPACING.m,
    borderRadius: 8,
    borderLeftWidth: 4,
    elevation: 1,
  },
  noticeTitle: { fontWeight: "bold", marginBottom: 4 },
  noticeBody: { fontSize: 14, lineHeight: 20 },
  noticeDate: { fontSize: 12, marginTop: 8, textAlign: "right" },
});
