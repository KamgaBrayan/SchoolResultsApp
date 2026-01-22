import { ClassGroup, Grade, Student, Subject } from "@/constants/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native"; // Import Alert for feedback

// --- DUMMY DATA CONSTANTS ---
const DUMMY_CLASSES: ClassGroup[] = [
  { id: "c1", name: "Software Eng. L3", academicYear: "2024-2025" },
  { id: "c2", name: "Data Science L2", academicYear: "2024-2025" },
];

const DUMMY_SUBJECTS: Subject[] = [
  { id: "s1", name: "Mathematics", coefficient: 4, classId: "c1" },
  { id: "s2", name: "Physics", coefficient: 3, classId: "c1" },
  { id: "s3", name: "Chemistry", coefficient: 5, classId: "c2" },
];

const DUMMY_STUDENTS: Student[] = [
  {
    id: "st1",
    fullName: "Chi Benedicta",
    matricule: "ICT-2025-001",
    classId: "c1",
  },
  {
    id: "st2",
    fullName: "Fotsing Kuetche",
    matricule: "ICT-2025-002",
    classId: "c1",
  },
  { id: "st3", fullName: "John Doe", matricule: "ICT-2025-003", classId: "c1" },
  {
    id: "st4",
    fullName: "Jane Smith",
    matricule: "ICT-2025-004",
    classId: "c1",
  },
  {
    id: "st5",
    fullName: "Bob Brown",
    matricule: "ICT-2025-006",
    classId: "c2",
  },
];

const DUMMY_GRADES: Grade[] = [
  {
    id: "g1",
    studentId: "st1",
    subjectId: "s1",
    caScore: 16,
    examScore: 14,
    term: "TERM_1",
  },
  {
    id: "g2",
    studentId: "st2",
    subjectId: "s1",
    caScore: 18,
    examScore: 17,
    term: "TERM_1",
  },
];

interface DataContextType {
  classes: ClassGroup[];
  students: Student[];
  subjects: Subject[];
  grades: Grade[];
  isLoading: boolean;

  // Class CRUD
  addClass: (name: string, academicYear: string) => Promise<void>;
  deleteClass: (id: string) => Promise<void>;

  // Student CRUD
  addStudent: (student: Omit<Student, "id">) => Promise<void>;
  updateStudent: (student: Student) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  getStudentsByClass: (classId: string) => Student[];

  // Subject CRUD
  addSubject: (subject: Omit<Subject, "id">) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;
  getSubjectsByClass: (classId: string) => Subject[];

  // Grade Operations
  updateGrade: (grade: Grade) => Promise<void>;

  // --- NEW FUNCTIONS ---
  seedDatabase: () => Promise<void>;
  clearDatabase: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from Storage on startup
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [cls, stu, sub, grd] = await Promise.all([
        AsyncStorage.getItem("classes"),
        AsyncStorage.getItem("students"),
        AsyncStorage.getItem("subjects"),
        AsyncStorage.getItem("grades"),
      ]);

      if (cls) setClasses(JSON.parse(cls));
      if (stu) setStudents(JSON.parse(stu));
      if (sub) setSubjects(JSON.parse(sub));
      if (grd) setGrades(JSON.parse(grd));
    } catch (e) {
      console.error("Failed to load data", e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveData = async (key: string, value: any) => {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  };

  // --- Class CRUD ---
  const addClass = async (name: string, academicYear: string) => {
    const newClass: ClassGroup = {
      id: Date.now().toString(),
      name,
      academicYear,
    };
    const updated = [...classes, newClass];
    setClasses(updated);
    await saveData("classes", updated);
  };

  const deleteClass = async (id: string) => {
    const updated = classes.filter((c) => c.id !== id);
    setClasses(updated);
    await saveData("classes", updated);
  };

  // --- Student CRUD ---
  const addStudent = async (studentData: Omit<Student, "id">) => {
    const newStudent = { ...studentData, id: Date.now().toString() };
    const updated = [...students, newStudent];
    setStudents(updated);
    await saveData("students", updated);
  };

  const updateStudent = async (student: Student) => {
    const updated = students.map((s) => (s.id === student.id ? student : s));
    setStudents(updated);
    await saveData("students", updated);
  };

  const deleteStudent = async (id: string) => {
    const updated = students.filter((s) => s.id !== id);
    setStudents(updated);
    await saveData("students", updated);
  };

  const getStudentsByClass = (classId: string) => {
    return students.filter((s) => s.classId === classId);
  };

  // --- Subject CRUD ---
  const addSubject = async (subjectData: Omit<Subject, "id">) => {
    const newSubject = { ...subjectData, id: Date.now().toString() };
    const updated = [...subjects, newSubject];
    setSubjects(updated);
    await saveData("subjects", updated);
  };

  const deleteSubject = async (id: string) => {
    const updated = subjects.filter((s) => s.id !== id);
    setSubjects(updated);
    await saveData("subjects", updated);
  };

  const getSubjectsByClass = (classId: string) => {
    return subjects.filter((s) => s.classId === classId);
  };

  // --- Grades ---
  const updateGrade = async (grade: Grade) => {
    const exists = grades.find(
      (g) =>
        g.id === grade.id ||
        (g.studentId === grade.studentId &&
          g.subjectId === grade.subjectId &&
          g.term === grade.term)
    );

    let updated;
    if (exists) {
      updated = grades.map((g) =>
        g.studentId === grade.studentId &&
        g.subjectId === grade.subjectId &&
        g.term === grade.term
          ? grade
          : g
      );
    } else {
      updated = [...grades, { ...grade, id: Date.now().toString() }];
    }
    setGrades(updated);
    await saveData("grades", updated);
  };

  // --- SEED & CLEAR FUNCTIONS ---

  const seedDatabase = async () => {
    setIsLoading(true);
    try {
      // Update State
      setClasses(DUMMY_CLASSES);
      setStudents(DUMMY_STUDENTS);
      setSubjects(DUMMY_SUBJECTS);
      setGrades(DUMMY_GRADES);

      // Save to Storage
      await Promise.all([
        saveData("classes", DUMMY_CLASSES),
        saveData("students", DUMMY_STUDENTS),
        saveData("subjects", DUMMY_SUBJECTS),
        saveData("grades", DUMMY_GRADES),
      ]);

      Alert.alert("Success", "Dummy data injected successfully!");
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Failed to inject data");
    } finally {
      setIsLoading(false);
    }
  };

  const clearDatabase = async () => {
    setIsLoading(true);
    try {
      // Clear State
      setClasses([]);
      setStudents([]);
      setSubjects([]);
      setGrades([]);

      // Clear Storage
      await AsyncStorage.clear();
      Alert.alert("Cleared", "All data has been wiped.");
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Failed to clear data");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DataContext.Provider
      value={{
        classes,
        students,
        subjects,
        grades,
        isLoading,
        addClass,
        deleteClass,
        addStudent,
        updateStudent,
        deleteStudent,
        getStudentsByClass,
        addSubject,
        deleteSubject,
        getSubjectsByClass,
        updateGrade,
        seedDatabase, // Exposed
        clearDatabase, // Exposed
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within a DataProvider");
  return context;
};
