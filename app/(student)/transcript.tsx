import { SIZES, SPACING } from "@/config/theme";
import { useData } from "@/context/DataContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Helper to determine Grade Letter
const getGradeLetter = (score: number) => {
  if (score >= 18) return "A+";
  if (score >= 16) return "A";
  if (score >= 14) return "B";
  if (score >= 12) return "C";
  if (score >= 10) return "D";
  return "F";
};

const getDecision = (average: number) => {
  if (average >= 10) return { text: "PASSED", color: "#10B981" };
  return { text: "FAILED", color: "#EF4444" };
};

export default function Transcript() {
  const { theme, isDark } = useTheme();
  const { students, classes, subjects, grades } = useData();

  // 1. Simulate Auth: Get First Student
  const currentUser = students[0];

  // 2. Calculation Engine
  const reportData = useMemo(() => {
    if (!currentUser) return null;

    const mySubjects = subjects.filter(
      (s) => s.classId === currentUser.classId
    );

    let totalPoints = 0;
    let totalCoeffs = 0;
    let subjectRows: any[] = [];

    mySubjects.forEach((subject) => {
      // Find Grade
      const gradeEntry = grades.find(
        (g) =>
          g.studentId === currentUser.id &&
          g.subjectId === subject.id &&
          g.term === "TERM_1"
      );

      const ca = gradeEntry ? gradeEntry.caScore : 0;
      const exam = gradeEntry ? gradeEntry.examScore : 0;

      // Calculation Logic: Average of CA and Exam
      const average = (ca + exam) / 2;
      const weightedScore = average * subject.coefficient;

      totalPoints += weightedScore;
      totalCoeffs += subject.coefficient;

      subjectRows.push({
        id: subject.id,
        name: subject.name,
        teacher: "Dr. Kuetche", // Simulation
        coeff: subject.coefficient,
        ca: ca === 0 && !gradeEntry ? "-" : ca,
        exam: exam === 0 && !gradeEntry ? "-" : exam,
        average: average.toFixed(1),
        weighted: weightedScore.toFixed(1),
        grade: getGradeLetter(average),
        remarks: average >= 10 ? "Competent" : "Needs Work",
      });
    });

    const termAverage =
      totalCoeffs > 0 ? (totalPoints / totalCoeffs).toFixed(2) : "0.00";

    return {
      rows: subjectRows,
      totalPoints: totalPoints.toFixed(1),
      totalCoeffs,
      termAverage,
      decision: getDecision(parseFloat(termAverage as string)),
    };
  }, [currentUser, subjects, grades]);

  if (!currentUser || !reportData) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.background,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <Text style={{ color: theme.subText }}>
          Student record unavailable.
        </Text>
      </View>
    );
  }

  const myClass = classes.find((c) => c.id === currentUser.classId);
  const tableBorderColor = isDark ? "#374151" : "#E5E7EB";
  const tableHeaderColor = isDark ? "#1F2937" : "#F3F4F6";

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* --- REPORT HEADER --- */}
        <View style={[styles.paper, { backgroundColor: theme.card }]}>
          {/* School Info */}
          <View style={styles.headerBlock}>
            <View style={styles.logoPlaceholder}>
              <Text style={{ fontSize: 24 }}>🎓</Text>
            </View>
            <View style={{ flex: 1, alignItems: "center" }}>
              <Text style={[styles.schoolName, { color: theme.text }]}>
                THE ICT UNIVERSITY
              </Text>
              <Text style={[styles.schoolAddress, { color: theme.subText }]}>
                MESSASSI, YAOUNDE, CAMEROON
              </Text>
              <Text style={[styles.reportTitle, { color: theme.primary }]}>
                OFFICIAL TRANSCRIPT
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Bio Data Grid */}
          <View style={styles.bioGrid}>
            <View style={styles.bioCol}>
              <Text style={[styles.bioLabel, { color: theme.subText }]}>
                STUDENT NAME
              </Text>
              <Text style={[styles.bioValue, { color: theme.text }]}>
                {currentUser.fullName}
              </Text>

              <Text
                style={[
                  styles.bioLabel,
                  { color: theme.subText, marginTop: 8 },
                ]}
              >
                MATRICULE
              </Text>
              <Text style={[styles.bioValue, { color: theme.text }]}>
                {currentUser.matricule}
              </Text>
            </View>
            <View style={styles.bioCol}>
              <Text style={[styles.bioLabel, { color: theme.subText }]}>
                CLASS
              </Text>
              <Text style={[styles.bioValue, { color: theme.text }]}>
                {myClass?.name}
              </Text>

              <Text
                style={[
                  styles.bioLabel,
                  { color: theme.subText, marginTop: 8 },
                ]}
              >
                ACADEMIC YEAR
              </Text>
              <Text style={[styles.bioValue, { color: theme.text }]}>
                {myClass?.academicYear}
              </Text>
            </View>
            <View style={styles.bioCol}>
              <Text style={[styles.bioLabel, { color: theme.subText }]}>
                TERM
              </Text>
              <Text style={[styles.bioValue, { color: theme.text }]}>ONE</Text>

              <Text
                style={[
                  styles.bioLabel,
                  { color: theme.subText, marginTop: 8 },
                ]}
              >
                DATE
              </Text>
              <Text style={[styles.bioValue, { color: theme.text }]}>
                15 Dec 2025
              </Text>
            </View>
          </View>

          {/* --- GRADES TABLE --- */}
          <View
            style={[styles.tableContainer, { borderColor: tableBorderColor }]}
          >
            {/* Table Header */}
            <View
              style={[
                styles.tableRow,
                styles.tableHeader,
                {
                  backgroundColor: tableHeaderColor,
                  borderBottomColor: tableBorderColor,
                },
              ]}
            >
              <Text
                style={[styles.th, styles.colSubject, { color: theme.text }]}
              >
                SUBJECT
              </Text>
              <Text
                style={[styles.th, styles.colCenter, { color: theme.text }]}
              >
                COEF
              </Text>
              <Text
                style={[styles.th, styles.colCenter, { color: theme.text }]}
              >
                AVG
              </Text>
              <Text
                style={[styles.th, styles.colCenter, { color: theme.text }]}
              >
                GRD
              </Text>
              <Text style={[styles.th, styles.colRight, { color: theme.text }]}>
                REMARK
              </Text>
            </View>

            {/* Table Body */}
            {reportData.rows.map((row, index) => (
              <View
                key={row.id}
                style={[
                  styles.tableRow,
                  {
                    borderBottomColor: tableBorderColor,
                    backgroundColor:
                      index % 2 === 0
                        ? "transparent"
                        : isDark
                        ? "rgba(255,255,255,0.02)"
                        : "rgba(0,0,0,0.02)",
                  },
                ]}
              >
                <View style={styles.colSubject}>
                  <Text style={[styles.tdBold, { color: theme.text }]}>
                    {row.name}
                  </Text>
                  <Text style={{ fontSize: 10, color: theme.subText }}>
                    {row.teacher}
                  </Text>
                </View>
                <Text
                  style={[styles.td, styles.colCenter, { color: theme.text }]}
                >
                  {row.coeff}
                </Text>
                <Text
                  style={[
                    styles.td,
                    styles.colCenter,
                    { color: theme.text, fontWeight: "bold" },
                  ]}
                >
                  {row.average}
                </Text>
                <Text
                  style={[
                    styles.td,
                    styles.colCenter,
                    { color: row.average >= 10 ? theme.success : theme.error },
                  ]}
                >
                  {row.grade}
                </Text>
                <Text
                  style={[
                    styles.td,
                    styles.colRight,
                    { color: theme.subText, fontSize: 10 },
                  ]}
                >
                  {row.remarks}
                </Text>
              </View>
            ))}
          </View>

          {/* --- SUMMARY SECTION --- */}
          <View
            style={[
              styles.summaryBlock,
              {
                backgroundColor: tableHeaderColor,
                borderColor: tableBorderColor,
              },
            ]}
          >
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.subText }]}>
                Total Coefficients:
              </Text>
              <Text style={[styles.summaryValue, { color: theme.text }]}>
                {reportData.totalCoeffs}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.subText }]}>
                Total Points:
              </Text>
              <Text style={[styles.summaryValue, { color: theme.text }]}>
                {reportData.totalPoints}
              </Text>
            </View>
            <View
              style={[
                styles.divider,
                { backgroundColor: tableBorderColor, marginVertical: 8 },
              ]}
            />
            <View style={styles.summaryRow}>
              <Text style={[styles.finalLabel, { color: theme.text }]}>
                TERM AVERAGE:
              </Text>
              <Text style={[styles.finalValue, { color: theme.primary }]}>
                {reportData.termAverage} / 20
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.finalLabel, { color: theme.text }]}>
                DECISION:
              </Text>
              <Text
                style={[
                  styles.decisionText,
                  { color: reportData.decision.color },
                ]}
              >
                {reportData.decision.text}
              </Text>
            </View>
          </View>

          {/* --- FOOTER --- */}
          <View style={styles.footer}>
            <View style={styles.signatureBox}>
              <Text style={[styles.signLabel, { color: theme.subText }]}>
                The Principal
              </Text>
              <View style={styles.signatureLine} />
              <Text style={{ color: theme.subText, fontSize: 10 }}>
                Dr. Fotsing Kuetche
              </Text>
            </View>

            <View style={[styles.stamp, { borderColor: theme.primary }]}>
              <Text style={[styles.stampText, { color: theme.primary }]}>
                PRINCIPAL
              </Text>
              <Text style={[styles.stampSub, { color: theme.primary }]}>
                SIGNED
              </Text>
            </View>
          </View>
        </View>

        {/* Download Button */}
        <TouchableOpacity
          style={[styles.downloadBtn, { backgroundColor: theme.primary }]}
        >
          <Ionicons name="download-outline" size={24} color="#FFF" />
          <Text style={styles.downloadText}>Download PDF</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: SPACING.m },
  paper: {
    borderRadius: 4,
    padding: SPACING.m,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  headerBlock: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.m,
  },
  logoPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#E0E7FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.m,
  },
  schoolName: {
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 1,
    textAlign: "center",
  },
  schoolAddress: { fontSize: 10, textTransform: "uppercase", marginBottom: 4 },
  reportTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 4,
    textDecorationLine: "underline",
  },

  divider: { height: 1, width: "100%", marginVertical: SPACING.m },

  bioGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: SPACING.l,
  },
  bioCol: { flex: 1 },
  bioLabel: { fontSize: 10, textTransform: "uppercase" },
  bioValue: { fontSize: 12, fontWeight: "bold" },

  // Table
  tableContainer: { borderWidth: 1, borderRadius: 4, overflow: "hidden" },
  tableHeader: { borderBottomWidth: 1 },
  tableRow: { flexDirection: "row", paddingVertical: 10, paddingHorizontal: 8 },

  th: { fontSize: 10, fontWeight: "bold" },
  td: { fontSize: 12 },
  tdBold: { fontSize: 12, fontWeight: "bold" },

  colSubject: { flex: 3 },
  colCenter: { flex: 1, textAlign: "center" },
  colRight: { flex: 1.5, textAlign: "right" },

  // Summary
  summaryBlock: {
    marginTop: SPACING.m,
    padding: SPACING.m,
    borderRadius: 4,
    borderWidth: 1,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  summaryLabel: { fontSize: 12 },
  summaryValue: { fontSize: 12, fontWeight: "bold" },
  finalLabel: { fontSize: 14, fontWeight: "900" },
  finalValue: { fontSize: 16, fontWeight: "900" },
  decisionText: { fontSize: 16, fontWeight: "900", letterSpacing: 1 },

  // Footer
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: SPACING.xl,
    alignItems: "center",
  },
  signatureBox: { alignItems: "center" },
  signLabel: { fontSize: 12, marginBottom: 20 },
  signatureLine: {
    width: 100,
    height: 1,
    backgroundColor: "#ccc",
    marginBottom: 4,
  },

  stamp: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    transform: [{ rotate: "-15deg" }],
  },
  stampText: { fontWeight: "bold", fontSize: 10 },
  stampSub: { fontSize: 8 },

  downloadBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    borderRadius: SIZES.radius,
    gap: 8,
    marginTop: 20,
  },
  downloadText: { color: "#FFF", fontWeight: "bold", fontSize: 16 },
});
