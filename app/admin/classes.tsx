import { SIZES, SPACING } from "@/config/theme";
import { ClassGroup } from "@/constants/types";
import { useData } from "@/context/DataContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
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

// Gradient colors for class cards
const GRADIENT_SETS: [string, string, ...string[]][] = [
  ["#6366F1", "#8B5CF6"],
  ["#EC4899", "#F43F5E"],
  ["#10B981", "#14B8A6"],
  ["#F59E0B", "#F97316"],
  ["#8B5CF6", "#D946EF"],
  ["#14B8A6", "#06B6D4"],
];

export default function ClassesScreen() {
  const { theme, isDark } = useTheme();
  const { classes, addClass, deleteClass, getStudentsByClass } = useData();
  const router = useRouter();

  // State for Modal
  const [isModalVisible, setModalVisible] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [academicYear, setAcademicYear] = useState("2024-2025");
  const [fadeAnim] = useState(new Animated.Value(0));

  // Handle Adding Class
  const handleAddClass = async () => {
    if (!newClassName.trim()) {
      Alert.alert("Error", "Class name is required");
      return;
    }
    await addClass(newClassName, academicYear);
    setNewClassName("");
    closeModal();
  };

  // Confirm Delete
  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      "Delete Class",
      `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteClass(id),
        },
      ]
    );
  };

  // Modal animations
  const openModal = () => {
    setModalVisible(true);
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
      setModalVisible(false);
      setNewClassName("");
    });
  };

  // Render Individual Class Card
  const renderClassItem = ({
    item,
    index,
  }: {
    item: ClassGroup;
    index: number;
  }) => {
    const studentCount = getStudentsByClass(item.id).length;
    const gradientColors = GRADIENT_SETS[index % GRADIENT_SETS.length];

    return (
      <TouchableOpacity
        style={styles.cardWrapper}
        // FIX: Absolute path to avoid nesting errors
        onPress={() => router.push(`/admin/class/${item.id}`)}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cardGradient}
        >
          {/* Decorative circles */}
          <View style={styles.decorCircle1} />
          <View style={styles.decorCircle2} />

          <View style={styles.cardContent}>
            {/* Class Icon/Initial */}
            <View style={styles.classIconBox}>
              <Text style={styles.classInitials}>
                {item.name.substring(0, 2).toUpperCase()}
              </Text>
            </View>

            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardSubtitle}>{item.academicYear}</Text>

              <View style={styles.statsRow}>
                <View style={styles.statBadge}>
                  <Ionicons name="people" size={14} color="#FFF" />
                  <Text style={styles.statText}>
                    {studentCount} Student{studentCount !== 1 ? "s" : ""}
                  </Text>
                </View>
                <View style={styles.statBadge}>
                  <Ionicons name="book" size={14} color="#FFF" />
                  <Text style={styles.statText}>Active</Text>
                </View>
              </View>
            </View>

            {/* Arrow indicator */}
            <View style={styles.arrowBox}>
              <Ionicons
                name="chevron-forward"
                size={24}
                color="rgba(255,255,255,0.7)"
              />
            </View>
          </View>

          {/* Delete Button */}
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              handleDelete(item.id, item.name);
            }}
            style={styles.deleteBtn}
          >
            <Ionicons name="trash-outline" size={18} color="#FFF" />
          </TouchableOpacity>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={["top"]}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <View>
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            Classes
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.subText }]}>
            {classes.length} Active {classes.length !== 1 ? "Classes" : "Class"}
          </Text>
        </View>

        {/* Search icon placeholder */}
        <TouchableOpacity
          style={[styles.searchBtn, { backgroundColor: theme.card }]}
        >
          <Ionicons name="search" size={20} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={classes}
        keyExtractor={(item) => item.id}
        renderItem={renderClassItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIcon, { backgroundColor: theme.card }]}>
              <Ionicons name="school-outline" size={48} color={theme.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              No Classes Yet
            </Text>
            <Text style={[styles.emptyText, { color: theme.subText }]}>
              Start by adding your first class using the button below
            </Text>
          </View>
        }
      />

      {/* Floating Action Button (FAB) */}
      <TouchableOpacity
        style={styles.fab}
        onPress={openModal}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={["#6366F1", "#8B5CF6"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabGradient}
        >
          <Ionicons name="add" size={28} color="#FFF" />
          <Text style={styles.fabText}>New Class</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Add Class Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={closeModal}
      >
        <Animated.View
          style={[
            styles.modalOverlay,
            {
              opacity: fadeAnim,
            },
          ]}
        >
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
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <View>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>
                    Create New Class
                  </Text>
                  <Text
                    style={[styles.modalSubtitle, { color: theme.subText }]}
                  >
                    Add a new class to your system
                  </Text>
                </View>
                <TouchableOpacity onPress={closeModal} style={styles.closeBtn}>
                  <Ionicons
                    name="close-circle"
                    size={28}
                    color={theme.subText}
                  />
                </TouchableOpacity>
              </View>

              {/* Form */}
              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    <Ionicons name="school" size={14} color={theme.primary} />{" "}
                    Class Name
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
                    placeholder="e.g. Form 5 Science"
                    placeholderTextColor={theme.subText}
                    value={newClassName}
                    onChangeText={setNewClassName}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    <Ionicons name="calendar" size={14} color={theme.primary} />{" "}
                    Academic Year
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
                    placeholder="e.g. 2024-2025"
                    placeholderTextColor={theme.subText}
                    value={academicYear}
                    onChangeText={setAcademicYear}
                  />
                </View>

                {/* Action Buttons */}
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
                    onPress={handleAddClass}
                    style={styles.saveButton}
                  >
                    <LinearGradient
                      colors={["#6366F1", "#8B5CF6"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.saveGradient}
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color="#FFF"
                      />
                      <Text style={styles.saveText}>Create Class</Text>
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
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.l,
    paddingVertical: SPACING.m,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
  },
  headerSubtitle: {
    fontSize: SIZES.body,
    marginTop: 4,
  },
  searchBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  listContent: {
    padding: SPACING.l,
    paddingBottom: 120,
  },

  // Class Card
  cardWrapper: {
    marginBottom: SPACING.l,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  cardGradient: {
    padding: SPACING.l,
    minHeight: 140,
    position: "relative",
    overflow: "hidden",
  },
  decorCircle1: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.1)",
    top: -30,
    right: -30,
  },
  decorCircle2: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.1)",
    bottom: -20,
    left: -20,
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  classIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.m,
  },
  classInitials: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFF",
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    marginBottom: SPACING.s,
  },
  statsRow: {
    flexDirection: "row",
    gap: SPACING.s,
  },
  statBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statText: {
    fontSize: 11,
    color: "#FFF",
    fontWeight: "600",
  },
  arrowBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteBtn: {
    position: "absolute",
    top: SPACING.m,
    right: SPACING.m,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },

  // Empty State
  emptyContainer: {
    alignItems: "center",
    paddingTop: 80,
    paddingHorizontal: SPACING.xl,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.l,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: SPACING.s,
  },
  emptyText: {
    fontSize: SIZES.body,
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
    zIndex: 100, // Important for clickability over lists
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
    fontSize: 16,
    fontWeight: "bold",
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
    marginBottom: 100,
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
  closeBtn: {
    padding: 4,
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
