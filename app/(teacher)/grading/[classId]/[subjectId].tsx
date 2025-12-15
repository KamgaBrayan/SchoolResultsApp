import { SIZES, SPACING } from "@/config/theme";
import { useData } from "@/context/DataContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function GradingScreen() {
  const { classId, subjectId } = useLocalSearchParams() as {
    classId: string;
    subjectId: string;
  };
  const { theme } = useTheme();
  const router = useRouter();

  const { classes, subjects, getStudentsByClass, grades, updateGrade } =
    useData();

  // Data Loading
  const currentClass = classes.find((c) => c.id === classId);
  const currentSubject = subjects.find((s) => s.id === subjectId);
  const students = getStudentsByClass(classId);

  // Local State Buffer for Grades (To avoid context spamming)
  // Format: { [studentId]: { ca: string, exam: string } }
  const [gradeBuffer, setGradeBuffer] = useState<
    Record<string, { ca: string; exam: string }>
  >({});
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Initialize buffer with existing grades
  useEffect(() => {
    const buffer: any = {};
    students.forEach((student) => {
      // Find existing grade for this student/subject/term
      const existing = grades.find(
        (g) =>
          g.studentId === student.id &&
          g.subjectId === subjectId &&
          g.term === "TERM_1" // Assuming Term 1 for now
      );

      buffer[student.id] = {
        ca: existing ? existing.caScore.toString() : "",
        exam: existing ? existing.examScore.toString() : "",
      };
    });
    setGradeBuffer(buffer);
  }, [students, grades, subjectId]);

  // Input Handler
  const handleInputChange = (
    studentId: string,
    field: "ca" | "exam",
    value: string
  ) => {
    // Validate Numeric
    if (value !== "" && !/^\d*\.?\d*$/.test(value)) return;

    // Validate Max Score (e.g., 20)
    const num = parseFloat(value);
    if (num > 20) {
      // Could show toast here
      return;
    }

    setGradeBuffer((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value,
      },
    }));
    setHasUnsavedChanges(true);
  };

  // Save All Function
  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      const promises = students.map((student) => {
        const entry = gradeBuffer[student.id];
        // Only save if data exists
        if (entry && (entry.ca !== "" || entry.exam !== "")) {
          return updateGrade({
            id: `${student.id}_${subjectId}_TERM_1`, // Simple ID gen
            studentId: student.id,
            subjectId: subjectId,
            term: "TERM_1",
            caScore: parseFloat(entry.ca) || 0,
            examScore: parseFloat(entry.exam) || 0,
          });
        }
        return Promise.resolve();
      });

      await Promise.all(promises);
      setHasUnsavedChanges(false);
      Alert.alert("Success", "All grades have been saved successfully.");
    } catch (error) {
      Alert.alert("Error", "Failed to save grades.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!currentClass || !currentSubject) return null;

  // Stats
  const filledCount = Object.values(gradeBuffer).filter(
    (g) => g?.ca !== "" && g?.exam !== ""
  ).length;
  const progress =
    students.length > 0 ? (filledCount / students.length) * 100 : 0;

  const renderStudentRow = ({ item, index }: { item: any; index: number }) => {
    const data = gradeBuffer[item.id] || { ca: "", exam: "" };

    // Calculate Total (Simple Sum / 40 or Average / 20)
    // Let's assume Average / 20
    const ca = parseFloat(data.ca) || 0;
    const exam = parseFloat(data.exam) || 0;
    const total = (ca + exam) / 2; // Average
    const isPass = total >= 10;

    return (
      <View
        style={[
          styles.row,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        {/* Student Info */}
        <View style={styles.studentInfo}>
          <Text style={[styles.rowNumber, { color: theme.subText }]}>
            {index + 1}.
          </Text>
          <View>
            <Text
              style={[styles.studentName, { color: theme.text }]}
              numberOfLines={1}
            >
              {item.fullName}
            </Text>
            <Text style={[styles.matricule, { color: theme.subText }]}>
              {item.matricule}
            </Text>
          </View>
        </View>

        {/* Inputs */}
        <View style={styles.inputContainer}>
          <View style={styles.fieldWrapper}>
            <Text style={[styles.fieldLabel, { color: theme.subText }]}>
              CA /20
            </Text>
            <TextInput
              style={[
                styles.input,
                { color: theme.text, backgroundColor: theme.inputBg },
              ]}
              keyboardType="numeric"
              maxLength={4}
              value={data.ca}
              onChangeText={(text) => handleInputChange(item.id, "ca", text)}
              placeholder="--"
              placeholderTextColor={theme.subText}
            />
          </View>

          <View style={styles.fieldWrapper}>
            <Text style={[styles.fieldLabel, { color: theme.subText }]}>
              Exam /20
            </Text>
            <TextInput
              style={[
                styles.input,
                { color: theme.text, backgroundColor: theme.inputBg },
              ]}
              keyboardType="numeric"
              maxLength={4}
              value={data.exam}
              onChangeText={(text) => handleInputChange(item.id, "exam", text)}
              placeholder="--"
              placeholderTextColor={theme.subText}
            />
          </View>

          {/* Result Preview */}
          <View style={styles.resultWrapper}>
            <Text style={[styles.fieldLabel, { color: theme.subText }]}>
              AVG
            </Text>
            <View
              style={[
                styles.scoreBadge,
                {
                  backgroundColor: isPass
                    ? theme.success + "20"
                    : theme.error + "20",
                },
              ]}
            >
              <Text
                style={[
                  styles.scoreText,
                  { color: isPass ? theme.success : theme.error },
                ]}
              >
                {data.ca === "" && data.exam === "" ? "-" : total.toFixed(1)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["bottom"]}
    >
      {/* Navbar Customization */}
      <Stack.Screen
        options={{
          title: "Grading",
          headerBackTitle: "Schedule",
          headerRight: () => (
            <TouchableOpacity onPress={handleSaveAll} disabled={isSaving}>
              {isSaving ? (
                <ActivityIndicator color={theme.primary} />
              ) : (
                <Text
                  style={{
                    color: hasUnsavedChanges ? theme.primary : theme.subText,
                    fontWeight: "bold",
                  }}
                >
                  Save
                </Text>
              )}
            </TouchableOpacity>
          ),
        }}
      />

      {/* Header Info */}
      <View style={[styles.header, { backgroundColor: theme.card }]}>
        <View>
          <Text style={[styles.subjectTitle, { color: theme.text }]}>
            {currentSubject.name}
          </Text>
          <Text style={[styles.classSubtitle, { color: theme.subText }]}>
            {currentClass.name} • Coeff {currentSubject.coefficient}
          </Text>
        </View>
        <View style={styles.progressContainer}>
          <Text style={[styles.progressText, { color: theme.primary }]}>
            {Math.round(progress)}%
          </Text>
          <Text style={[styles.progressLabel, { color: theme.subText }]}>
            Graded
          </Text>
        </View>
      </View>

      {/* Main Form List */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={100}
        style={{ flex: 1 }}
      >
        <FlatList
          data={students}
          keyExtractor={(item) => item.id}
          renderItem={renderStudentRow}
          contentContainerStyle={styles.list}
          ListFooterComponent={
            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.publishBtn, { backgroundColor: theme.primary }]}
              >
                <Ionicons name="cloud-upload-outline" size={20} color="#FFF" />
                <Text style={styles.publishText}>Publish Results</Text>
              </TouchableOpacity>
              <Text
                style={{
                  color: theme.subText,
                  marginTop: 10,
                  textAlign: "center",
                }}
              >
                Publishing will make results visible to students.
              </Text>
            </View>
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    padding: SPACING.m,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  subjectTitle: { fontSize: SIZES.h3, fontWeight: "bold" },
  classSubtitle: { fontSize: SIZES.small, marginTop: 4 },
  progressContainer: { alignItems: "center" },
  progressText: { fontSize: SIZES.h2, fontWeight: "bold" },
  progressLabel: { fontSize: 10, textTransform: "uppercase" },

  list: { padding: SPACING.m },

  row: {
    padding: SPACING.m,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.m,
    borderWidth: 1,
  },
  rowNumber: { width: 25, fontSize: 14, fontWeight: "600" },
  studentInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.m,
  },
  studentName: { fontSize: SIZES.body, fontWeight: "700" },
  matricule: { fontSize: SIZES.small, marginTop: 2 },

  inputContainer: {
    flexDirection: "row",
    gap: SPACING.m,
    alignItems: "flex-end",
  },
  fieldWrapper: { flex: 1 },
  resultWrapper: { width: 60, alignItems: "center" },
  fieldLabel: {
    fontSize: 10,
    fontWeight: "bold",
    marginBottom: 4,
    textAlign: "center",
  },
  input: {
    height: 45,
    borderRadius: 8,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
  },
  scoreBadge: {
    width: 50,
    height: 45,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  scoreText: {
    fontWeight: "bold",
    fontSize: 16,
  },
  footer: {
    marginTop: SPACING.l,
    marginBottom: SPACING.xl,
    alignItems: "center",
  },
  publishBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 50,
    gap: 8,
    elevation: 3,
  },
  publishText: { color: "#FFF", fontWeight: "bold" },
});
