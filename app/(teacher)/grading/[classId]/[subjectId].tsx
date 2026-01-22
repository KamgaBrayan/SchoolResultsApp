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
  // Récupération des paramètres de l'URL
  const { classId, subjectId } = useLocalSearchParams() as {
    classId: string;
    subjectId: string;
  };

  const { theme } = useTheme();
  const router = useRouter();

  const { classes, subjects, getStudentsByClass, grades, updateGrade } =
    useData();

  // Chargement des données relationnelles
  const currentClass = classes.find((c) => c.id === classId);
  const currentSubject = subjects.find((s) => s.id === subjectId);
  const students = getStudentsByClass(classId);

  // État local pour stocker les notes en cours de saisie (Buffer)
  // Structure: { [studentId]: { ca: string, exam: string } }
  const [gradeBuffer, setGradeBuffer] = useState<
    Record<string, { ca: string; exam: string }>
  >({});

  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Initialisation du buffer avec les notes existantes de la BDD
  useEffect(() => {
    const buffer: any = {};
    students.forEach((student) => {
      const existing = grades.find(
        (g) =>
          g.studentId === student.id &&
          g.subjectId === subjectId &&
          g.term === "TERM_1"
      );

      buffer[student.id] = {
        ca: existing ? existing.caScore.toString() : "",
        exam: existing ? existing.examScore.toString() : "",
      };
    });
    setGradeBuffer(buffer);
  }, [students, grades, subjectId]);

  // --- FONCTIONNALITÉ : REMPLISSAGE MAGIQUE (SIMULATION) ---
  const simulateGrading = () => {
    if (students.length === 0) {
      Alert.alert("Info", "Aucun étudiant dans cette classe.");
      return;
    }

    Alert.alert(
      "Simulation de Notation",
      "Voulez-vous remplir automatiquement des notes réalistes pour tous les étudiants ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Remplir Auto",
          onPress: () => {
            const newBuffer: any = {};
            students.forEach((student) => {
              // Génère des notes aléatoires (biais vers la réussite entre 8 et 19)
              const randomCA = (Math.random() * 11 + 8).toFixed(1);
              const randomExam = (Math.random() * 11 + 8).toFixed(1);

              // Plafond à 20
              const finalCA = Math.min(parseFloat(randomCA), 20).toString();
              const finalExam = Math.min(parseFloat(randomExam), 20).toString();

              newBuffer[student.id] = {
                ca: finalCA,
                exam: finalExam,
              };
            });
            setGradeBuffer(newBuffer);
            setHasUnsavedChanges(true);
          },
        },
      ]
    );
  };

  // Gestionnaire de saisie (Input)
  const handleInputChange = (
    studentId: string,
    field: "ca" | "exam",
    value: string
  ) => {
    // Validation : Chiffres et point uniquement
    // Regex autorise: "1", "12", "12.", "12.5"
    if (value !== "" && !/^\d*\.?\d{0,2}$/.test(value)) return;

    // Validation : Max 20
    const num = parseFloat(value);
    if (num > 20) {
      // Optionnel : Feedback visuel ou vibration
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

  // Sauvegarde des notes
  const handleSaveAll = async (showConfirm = true) => {
    setIsSaving(true);
    try {
      const promises = students.map((student) => {
        const entry = gradeBuffer[student.id];
        // On ne sauvegarde que si au moins une note est présente
        if (entry && (entry.ca !== "" || entry.exam !== "")) {
          return updateGrade({
            id: `${student.id}_${subjectId}_TERM_1`, // ID Composite unique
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

      if (showConfirm) {
        Alert.alert("Succès", "Toutes les notes ont été sauvegardées.");
      }
      return true;
    } catch (error) {
      Alert.alert("Erreur", "Échec de la sauvegarde des notes.");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // --- FONCTIONNALITÉ : PUBLIER LES RÉSULTATS ---
  const handlePublish = async () => {
    // D'abord on sauvegarde
    const saved = await handleSaveAll(false);

    if (saved) {
      Alert.alert(
        "Bulletins Générés",
        "Les notes ont été publiées. Les étudiants peuvent maintenant voir leur bulletin pour cette matière.",
        [{ text: "OK", onPress: () => router.back() }]
      );
    }
  };

  // Vérifications de sécurité avant rendu
  if (!currentClass || !currentSubject)
    return (
      <SafeAreaView
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <Text>Données introuvables.</Text>
      </SafeAreaView>
    );

  // Calcul du % de remplissage pour la barre de progression
  const filledCount = Object.values(gradeBuffer).filter(
    (g) => g?.ca !== "" && g?.exam !== ""
  ).length;
  const progress =
    students.length > 0 ? (filledCount / students.length) * 100 : 0;

  // Rendu d'une ligne étudiant
  const renderStudentRow = ({ item, index }: { item: any; index: number }) => {
    const data = gradeBuffer[item.id] || { ca: "", exam: "" };

    const ca = parseFloat(data.ca) || 0;
    const exam = parseFloat(data.exam) || 0;

    // Calcul de la moyenne en temps réel (CA + Exam) / 2
    // Logique à adapter selon votre système scolaire (ex: 30% CA, 70% Exam)
    const total = (ca + exam) / 2;
    const isPass = total >= 10;
    const isIncomplete = data.ca === "" || data.exam === "";

    return (
      <View
        style={[
          styles.row,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        {/* Info Étudiant */}
        <View style={styles.studentInfo}>
          <Text style={[styles.rowNumber, { color: theme.subText }]}>
            {index + 1}.
          </Text>
          <View style={{ flex: 1 }}>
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

        {/* Champs de Saisie */}
        <View style={styles.inputContainer}>
          <View style={styles.fieldWrapper}>
            <Text style={[styles.fieldLabel, { color: theme.subText }]}>
              CC /20
            </Text>
            <TextInput
              style={[
                styles.input,
                { color: theme.text, backgroundColor: theme.inputBg },
              ]}
              keyboardType="numeric"
              returnKeyType="next"
              maxLength={5} // Permet "15.5"
              value={data.ca}
              onChangeText={(text) => handleInputChange(item.id, "ca", text)}
              placeholder="-"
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
              maxLength={5}
              value={data.exam}
              onChangeText={(text) => handleInputChange(item.id, "exam", text)}
              placeholder="-"
              placeholderTextColor={theme.subText}
            />
          </View>

          {/* Badge Moyenne */}
          <View style={styles.resultWrapper}>
            <Text style={[styles.fieldLabel, { color: theme.subText }]}>
              MOY
            </Text>
            <View
              style={[
                styles.scoreBadge,
                {
                  backgroundColor: isIncomplete
                    ? theme.inputBg
                    : isPass
                    ? theme.success + "20"
                    : theme.error + "20",
                },
              ]}
            >
              <Text
                style={[
                  styles.scoreText,
                  {
                    color: isIncomplete
                      ? theme.subText
                      : isPass
                      ? theme.success
                      : theme.error,
                  },
                ]}
              >
                {isIncomplete ? "-" : total.toFixed(1)}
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
      {/* Configuration Header */}
      <Stack.Screen
        options={{
          title: "Saisie des notes",
          headerBackTitle: "Retour",
          headerRight: () => (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              {/* Bouton Simulation */}
              <TouchableOpacity
                onPress={simulateGrading}
                disabled={isSaving}
                style={styles.iconBtn}
              >
                <Ionicons name="flash" size={20} color={theme.secondary} />
              </TouchableOpacity>

              {/* Bouton Sauvegarde */}
              <TouchableOpacity
                onPress={() => handleSaveAll(true)}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator size="small" color={theme.primary} />
                ) : (
                  <Text
                    style={{
                      color: hasUnsavedChanges ? theme.primary : theme.subText,
                      fontWeight: "bold",
                      fontSize: 16,
                    }}
                  >
                    Sauver
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      {/* Résumé du Cours */}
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
            Complété
          </Text>
        </View>
      </View>

      {/* Liste des Étudiants */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
        style={{ flex: 1 }}
      >
        <FlatList
          data={students}
          keyExtractor={(item) => item.id}
          renderItem={renderStudentRow}
          contentContainerStyle={styles.list}
          // Header de liste pour éviter que le premier item soit collé
          ListHeaderComponent={<View style={{ height: 10 }} />}
          // Footer avec le bouton Publier
          ListFooterComponent={
            <View style={styles.footer}>
              <TouchableOpacity
                style={[
                  styles.publishBtn,
                  {
                    backgroundColor: theme.primary,
                    opacity: hasUnsavedChanges ? 0.5 : 1,
                  },
                ]}
                onPress={handlePublish}
                disabled={hasUnsavedChanges || isSaving}
              >
                <Ionicons name="cloud-upload-outline" size={20} color="#FFF" />
                <Text style={styles.publishText}>
                  {hasUnsavedChanges
                    ? "Sauvegardez avant de publier"
                    : "Générer & Publier"}
                </Text>
              </TouchableOpacity>
              <Text
                style={{
                  color: theme.subText,
                  marginTop: 10,
                  textAlign: "center",
                  fontSize: 12,
                }}
              >
                La publication rendra les notes visibles sur le bulletin des
                étudiants.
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

  iconBtn: { padding: 4 },

  list: { paddingHorizontal: SPACING.m },

  row: {
    padding: SPACING.m,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.m,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowNumber: { width: 25, fontSize: 14, fontWeight: "600" },
  studentInfo: {
    flex: 1, // Prend la place restante à gauche
    flexDirection: "row",
    alignItems: "center",
    marginRight: 10,
  },
  studentName: { fontSize: SIZES.body, fontWeight: "700" },
  matricule: { fontSize: SIZES.small, marginTop: 2 },

  inputContainer: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  fieldWrapper: { width: 60 },
  resultWrapper: { width: 50, alignItems: "center" },

  fieldLabel: {
    fontSize: 10,
    fontWeight: "bold",
    marginBottom: 4,
    textAlign: "center",
  },
  input: {
    height: 40,
    borderRadius: 8,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
  },
  scoreBadge: {
    width: 50,
    height: 40,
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
    marginBottom: SPACING.xl * 2, // Espace extra pour le scroll
    alignItems: "center",
  },
  publishBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 50,
    gap: 8,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
  },
  publishText: { color: "#FFF", fontWeight: "bold" },
});
