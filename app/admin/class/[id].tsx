import { SPACING } from "@/config/theme";
import { Student, Subject } from "@/constants/types";
import { useData } from "@/context/DataContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ... [GARDER LES COMPOSANTS Avatar et SubjectIcon] ...
const Avatar = ({ name, color }: { name: string; color: string }) => (
  <LinearGradient colors={[color, color + "CC"]} style={styles.avatar}>
    <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
  </LinearGradient>
);

const SubjectIcon = ({
  coefficient,
  color,
}: {
  coefficient: number;
  color: string;
}) => (
  <View style={[styles.subjectIcon, { backgroundColor: color + "20" }]}>
    <Text style={[styles.coeffText, { color }]}>×{coefficient}</Text>
  </View>
);

export default function ClassDetails() {
  const { id } = useLocalSearchParams() as { id: string };
  const { theme, isDark } = useTheme();
  const {
    classes,
    getStudentsByClass,
    addStudent,
    deleteStudent,
    getSubjectsByClass,
    addSubject,
    deleteSubject,
  } = useData();

  const currentClass = classes.find((c) => c.id === id);
  const students = getStudentsByClass(id);
  const subjects = getSubjectsByClass(id);

  const [activeTab, setActiveTab] = useState<"students" | "subjects">(
    "students"
  );

  // Modals State
  const [isStudentModalOpen, setStudentModalOpen] = useState(false);
  const [isSubjectModalOpen, setSubjectModalOpen] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  // Form State
  const [studentName, setStudentName] = useState("");
  const [matricule, setMatricule] = useState("");

  const [subjectName, setSubjectName] = useState("");
  const [coefficient, setCoefficient] = useState("2");

  if (!currentClass) {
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
        <Text style={{ color: theme.text }}>Class not found.</Text>
      </View>
    );
  }

  // --- Handlers (garder comme avant) ---
  const handleAddStudent = async () => {
    if (!studentName || !matricule) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    await addStudent({
      fullName: studentName,
      matricule,
      classId: id,
    });
    setStudentName("");
    setMatricule("");
    closeModal();
  };

  const handleAddSubject = async () => {
    if (!subjectName || !coefficient) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    await addSubject({
      name: subjectName,
      coefficient: parseInt(coefficient),
      classId: id,
    });
    setSubjectName("");
    setCoefficient("2");
    closeModal();
  };

  const handleDeleteStudent = (studentId: string, name: string) => {
    Alert.alert("Confirm Delete", `Remove ${name}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteStudent(studentId),
      },
    ]);
  };

  const handleDeleteSubject = (subjectId: string, name: string) => {
    Alert.alert("Confirm Delete", `Remove ${name}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteSubject(subjectId),
      },
    ]);
  };

  // Modal animations
  const openModal = (type: "student" | "subject") => {
    if (type === "student") {
      setStudentModalOpen(true);
    } else {
      setSubjectModalOpen(true);
    }
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setStudentModalOpen(false);
      setSubjectModalOpen(false);
      setStudentName("");
      setMatricule("");
      setSubjectName("");
      setCoefficient("2");
    });
  };

  const avatarColors = [
    "#6366F1",
    "#EC4899",
    "#10B981",
    "#F59E0B",
    "#8B5CF6",
    "#14B8A6",
  ];

  // --- Render Items ---
  const renderStudent = ({ item, index }: { item: Student; index: number }) => (
    <View style={[styles.itemCard, { backgroundColor: theme.card }]}>
      <View style={styles.itemRow}>
        <Avatar
          name={item.fullName}
          color={avatarColors[index % avatarColors.length]}
        />
        <View style={styles.itemInfo}>
          <Text style={[styles.itemTitle, { color: theme.text }]}>
            {item.fullName}
          </Text>
          <View style={styles.matriculeBadge}>
            <Ionicons name="card-outline" size={12} color={theme.primary} />
            <Text style={[styles.itemSubtitle, { color: theme.subText }]}>
              {item.matricule}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => handleDeleteStudent(item.id, item.fullName)}
          style={[
            styles.deleteIconBtn,
            { backgroundColor: theme.error + "15" },
          ]}
        >
          <Ionicons name="trash-outline" size={18} color={theme.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSubject = ({ item, index }: { item: Subject; index: number }) => (
    <View style={[styles.itemCard, { backgroundColor: theme.card }]}>
      <View style={styles.itemRow}>
        <SubjectIcon
          coefficient={item.coefficient}
          color={avatarColors[index % avatarColors.length]}
        />
        <View style={styles.itemInfo}>
          <Text style={[styles.itemTitle, { color: theme.text }]}>
            {item.name}
          </Text>
          <View style={styles.coefficientBadge}>
            <Ionicons name="star" size={12} color={theme.secondary} />
            <Text style={[styles.itemSubtitle, { color: theme.subText }]}>
              Coefficient: {item.coefficient}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => handleDeleteSubject(item.id, item.name)}
          style={[
            styles.deleteIconBtn,
            { backgroundColor: theme.error + "15" },
          ]}
        >
          <Ionicons name="trash-outline" size={18} color={theme.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["bottom"]}
    >
      <Stack.Screen
        options={{
          headerShown: true,
          title: currentClass.name,
          headerStyle: { backgroundColor: theme.card },
          headerTintColor: theme.text,
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: "bold" },
        }}
      />

      {/* Class Info Header */}
      <LinearGradient
        colors={isDark ? ["#1F2937", "#111827"] : ["#F9FAFB", "#F3F4F6"]}
        style={styles.infoHeader}
      >
        <View style={styles.infoRow}>
          <View
            style={[
              styles.infoBadge,
              { backgroundColor: theme.primary + "20" },
            ]}
          >
            <Ionicons name="calendar" size={16} color={theme.primary} />
            <Text style={[styles.infoText, { color: theme.text }]}>
              {currentClass.academicYear}
            </Text>
          </View>
          <View
            style={[
              styles.infoBadge,
              { backgroundColor: theme.success + "20" },
            ]}
          >
            <Ionicons name="people" size={16} color={theme.success} />
            <Text style={[styles.infoText, { color: theme.text }]}>
              {students.length} Students
            </Text>
          </View>
          <View
            style={[
              styles.infoBadge,
              { backgroundColor: theme.secondary + "20" },
            ]}
          >
            <Ionicons name="book" size={16} color={theme.secondary} />
            <Text style={[styles.infoText, { color: theme.text }]}>
              {subjects.length} Subjects
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Enhanced Tabs */}
      <View style={[styles.tabContainer, { backgroundColor: theme.card }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "students" && styles.activeTab]}
          onPress={() => setActiveTab("students")}
        >
          {activeTab === "students" && (
            <LinearGradient
              colors={["#6366F1", "#8B5CF6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.tabGradient}
            />
          )}
          <Ionicons
            name="people"
            size={20}
            color={activeTab === "students" ? "#FFF" : theme.subText}
          />
          <Text
            style={[
              styles.tabText,
              { color: activeTab === "students" ? "#FFF" : theme.subText },
            ]}
          >
            Students ({students.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "subjects" && styles.activeTab]}
          onPress={() => setActiveTab("subjects")}
        >
          {activeTab === "subjects" && (
            <LinearGradient
              colors={["#6366F1", "#8B5CF6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.tabGradient}
            />
          )}
          <Ionicons
            name="book"
            size={20}
            color={activeTab === "subjects" ? "#FFF" : theme.subText}
          />
          <Text
            style={[
              styles.tabText,
              { color: activeTab === "subjects" ? "#FFF" : theme.subText },
            ]}
          >
            Subjects ({subjects.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* List Content */}
      <View style={styles.content}>
        {activeTab === "students" ? (
          <FlatList
            data={students}
            keyExtractor={(item) => item.id}
            renderItem={renderStudent}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <View
                  style={[styles.emptyIcon, { backgroundColor: theme.card }]}
                >
                  <Ionicons
                    name="person-add-outline"
                    size={48}
                    color={theme.primary}
                  />
                </View>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                  No students yet
                </Text>
                <Text style={[styles.emptyText, { color: theme.subText }]}>
                  Add students to this class using the button below
                </Text>
              </View>
            }
          />
        ) : (
          <FlatList
            data={subjects}
            keyExtractor={(item) => item.id}
            renderItem={renderSubject}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <View
                  style={[styles.emptyIcon, { backgroundColor: theme.card }]}
                >
                  <Ionicons
                    name="book-outline"
                    size={48}
                    color={theme.primary}
                  />
                </View>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                  No subjects yet
                </Text>
                <Text style={[styles.emptyText, { color: theme.subText }]}>
                  Add subjects to this class using the button below
                </Text>
              </View>
            }
          />
        )}
      </View>

      {/* Enhanced FAB - FIX ZINDEX HERE */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() =>
          openModal(activeTab === "students" ? "student" : "subject")
        }
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={["#6366F1", "#8B5CF6"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabGradient}
        >
          <Ionicons name="add" size={24} color="#FFF" />
          <Text style={styles.fabText}>
            {activeTab === "students" ? "Add Student" : "Add Subject"}
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Student Modal (Code similaire...) */}
      <Modal
        visible={isStudentModalOpen}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalKeyboard}
          >
            <Animated.View
              style={[
                styles.modalContent,
                {
                  backgroundColor: theme.card,
                  transform: [
                    {
                      translateY: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [300, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <View>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>
                    Add New Student
                  </Text>
                  <Text
                    style={[styles.modalSubtitle, { color: theme.subText }]}
                  >
                    Enter student information
                  </Text>
                </View>
                <TouchableOpacity onPress={closeModal}>
                  <Ionicons
                    name="close-circle"
                    size={28}
                    color={theme.subText}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    <Ionicons name="person" size={14} color={theme.primary} />{" "}
                    Full Name
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.inputBg,
                        color: theme.text,
                        borderColor: theme.border,
                      },
                    ]}
                    value={studentName}
                    onChangeText={setStudentName}
                    placeholder="e.g. John Doe"
                    placeholderTextColor={theme.subText}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    <Ionicons name="card" size={14} color={theme.primary} />{" "}
                    Matricule / ID
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.inputBg,
                        color: theme.text,
                        borderColor: theme.border,
                      },
                    ]}
                    value={matricule}
                    onChangeText={setMatricule}
                    placeholder="e.g. 2024-001"
                    placeholderTextColor={theme.subText}
                  />
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    onPress={closeModal}
                    style={[
                      styles.cancelButton,
                      { backgroundColor: theme.inputBg },
                    ]}
                  >
                    <Text style={[styles.cancelText, { color: theme.text }]}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleAddStudent}
                    style={styles.saveButton}
                  >
                    <LinearGradient
                      colors={["#6366F1", "#8B5CF6"]}
                      style={styles.saveGradient}
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color="#FFF"
                      />
                      <Text style={styles.saveText}>Save Student</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </Animated.View>
          </KeyboardAvoidingView>
        </Animated.View>
      </Modal>

      {/* Subject Modal */}
      <Modal
        visible={isSubjectModalOpen}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalKeyboard}
          >
            <Animated.View
              style={[
                styles.modalContent,
                {
                  backgroundColor: theme.card,
                  transform: [
                    {
                      translateY: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [300, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <View>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>
                    Add New Subject
                  </Text>
                  <Text
                    style={[styles.modalSubtitle, { color: theme.subText }]}
                  >
                    Enter subject details
                  </Text>
                </View>
                <TouchableOpacity onPress={closeModal}>
                  <Ionicons
                    name="close-circle"
                    size={28}
                    color={theme.subText}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    <Ionicons name="book" size={14} color={theme.primary} />{" "}
                    Subject Name
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.inputBg,
                        color: theme.text,
                        borderColor: theme.border,
                      },
                    ]}
                    value={subjectName}
                    onChangeText={setSubjectName}
                    placeholder="e.g. Mathematics"
                    placeholderTextColor={theme.subText}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    <Ionicons name="star" size={14} color={theme.primary} />{" "}
                    Coefficient
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.inputBg,
                        color: theme.text,
                        borderColor: theme.border,
                      },
                    ]}
                    value={coefficient}
                    onChangeText={setCoefficient}
                    keyboardType="numeric"
                    placeholder="e.g. 4"
                    placeholderTextColor={theme.subText}
                  />
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    onPress={closeModal}
                    style={[
                      styles.cancelButton,
                      { backgroundColor: theme.inputBg },
                    ]}
                  >
                    <Text style={[styles.cancelText, { color: theme.text }]}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleAddSubject}
                    style={styles.saveButton}
                  >
                    <LinearGradient
                      colors={["#6366F1", "#8B5CF6"]}
                      style={styles.saveGradient}
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color="#FFF"
                      />
                      <Text style={styles.saveText}>Save Subject</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </Animated.View>
          </KeyboardAvoidingView>
        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Info Header
  infoHeader: {
    paddingHorizontal: SPACING.l,
    paddingVertical: SPACING.m,
  },
  infoRow: {
    flexDirection: "row",
    gap: SPACING.s,
    flexWrap: "wrap",
  },
  infoBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  infoText: {
    fontSize: 13,
    fontWeight: "600",
  },

  // Enhanced Tabs
  tabContainer: {
    flexDirection: "row",
    padding: SPACING.s,
    gap: SPACING.s,
    marginHorizontal: SPACING.l,
    borderRadius: 12,
    marginBottom: SPACING.m,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: SPACING.m,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 10,
    overflow: "hidden",
  },
  activeTab: {
    position: "relative",
  },
  tabGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  tabText: {
    fontWeight: "600",
    fontSize: 14,
  },

  content: { flex: 1 },
  list: {
    padding: SPACING.l,
    paddingBottom: 100,
  },

  // Item Cards
  itemCard: {
    padding: SPACING.m,
    borderRadius: 16,
    marginBottom: SPACING.m,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.m,
  },
  avatarText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 20,
  },
  subjectIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.m,
  },
  coeffText: {
    fontWeight: "bold",
    fontSize: 16,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 4,
  },
  itemSubtitle: {
    fontSize: 13,
  },
  matriculeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  coefficientBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  deleteIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: SPACING.xl,
  },
  emptyIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.l,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: SPACING.s,
  },
  emptyText: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },

  // FAB - FIX: ADD ZINDEX
  fab: {
    position: "absolute",
    bottom: SPACING.xl,
    right: SPACING.l,
    borderRadius: 30,
    overflow: "hidden",
    shadowColor: "#6366F1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 100, // IMPORTANT FIX
  },
  fabGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 24,
    gap: SPACING.s,
  },
  fabText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "bold",
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
    paddingBottom: SPACING.xl * 2,
  },
  modalKeyboard: {
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: SPACING.xl,
    paddingBottom: SPACING.xl * 2,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: SPACING.l,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  modalSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  form: {
    gap: SPACING.l,
  },
  inputGroup: {
    gap: SPACING.s,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
  },
  input: {
    height: 54,
    borderRadius: 14,
    paddingHorizontal: SPACING.m,
    fontSize: 16,
    borderWidth: 1,
  },
  modalActions: {
    flexDirection: "row",
    gap: SPACING.m,
    marginTop: SPACING.m,
  },
  cancelButton: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelText: {
    fontSize: 16,
    fontWeight: "600",
  },
  saveButton: {
    flex: 1,
    borderRadius: 14,
    overflow: "hidden",
  },
  saveGradient: {
    flexDirection: "row",
    height: 54,
    justifyContent: "center",
    alignItems: "center",
    gap: SPACING.s,
  },
  saveText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
