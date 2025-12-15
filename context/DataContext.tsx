import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ClassGroup, Student, Subject, Grade, User } from '@/constants/types';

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
  addStudent: (student: Omit<Student, 'id'>) => Promise<void>;
  updateStudent: (student: Student) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  getStudentsByClass: (classId: string) => Student[];

  // Subject CRUD
  addSubject: (subject: Omit<Subject, 'id'>) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;
  getSubjectsByClass: (classId: string) => Subject[];

  // Grade Operations
  updateGrade: (grade: Grade) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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
        AsyncStorage.getItem('classes'),
        AsyncStorage.getItem('students'),
        AsyncStorage.getItem('subjects'),
        AsyncStorage.getItem('grades'),
      ]);

      if (cls) setClasses(JSON.parse(cls));
      if (stu) setStudents(JSON.parse(stu));
      if (sub) setSubjects(JSON.parse(sub));
      if (grd) setGrades(JSON.parse(grd));
      
      // OPTIONAL: If empty, seed dummy data here?
      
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
    const newClass: ClassGroup = { id: Date.now().toString(), name, academicYear };
    const updated = [...classes, newClass];
    setClasses(updated);
    await saveData('classes', updated);
  };

  const deleteClass = async (id: string) => {
    const updated = classes.filter(c => c.id !== id);
    setClasses(updated);
    await saveData('classes', updated);
    // Note: In a real app, we should cascade delete students/subjects here
  };

  // --- Student CRUD ---
  const addStudent = async (studentData: Omit<Student, 'id'>) => {
    const newStudent = { ...studentData, id: Date.now().toString() };
    const updated = [...students, newStudent];
    setStudents(updated);
    await saveData('students', updated);
  };

  const updateStudent = async (student: Student) => {
    const updated = students.map(s => s.id === student.id ? student : s);
    setStudents(updated);
    await saveData('students', updated);
  };

  const deleteStudent = async (id: string) => {
    const updated = students.filter(s => s.id !== id);
    setStudents(updated);
    await saveData('students', updated);
  };

  const getStudentsByClass = (classId: string) => {
    return students.filter(s => s.classId === classId);
  };

  // --- Subject CRUD ---
  const addSubject = async (subjectData: Omit<Subject, 'id'>) => {
    const newSubject = { ...subjectData, id: Date.now().toString() };
    const updated = [...subjects, newSubject];
    setSubjects(updated);
    await saveData('subjects', updated);
  };

  const deleteSubject = async (id: string) => {
    const updated = subjects.filter(s => s.id !== id);
    setSubjects(updated);
    await saveData('subjects', updated);
  };

  const getSubjectsByClass = (classId: string) => {
    return subjects.filter(s => s.classId === classId);
  };

  // --- Grades ---
  const updateGrade = async (grade: Grade) => {
    // Check if grade exists
    const exists = grades.find(g => g.id === grade.id || (g.studentId === grade.studentId && g.subjectId === grade.subjectId && g.term === grade.term));
    
    let updated;
    if (exists) {
      updated = grades.map(g => (g.studentId === grade.studentId && g.subjectId === grade.subjectId && g.term === grade.term) ? grade : g);
    } else {
      updated = [...grades, { ...grade, id: Date.now().toString() }];
    }
    setGrades(updated);
    await saveData('grades', updated);
  };

  return (
    <DataContext.Provider value={{
      classes, students, subjects, grades, isLoading,
      addClass, deleteClass,
      addStudent, updateStudent, deleteStudent, getStudentsByClass,
      addSubject, deleteSubject, getSubjectsByClass,
      updateGrade
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
};