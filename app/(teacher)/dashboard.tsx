import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { useData } from '@/context/DataContext';
import { COLORS, SPACING, SIZES } from '@/config/theme';

export default function TeacherDashboard() {
  const { theme } = useTheme();
  const { classes, subjects, getStudentsByClass } = useData();
  const router = useRouter();

  // In a real app, we would filter by the logged-in Teacher's ID.
  // For this simulation, we show ALL subjects grouped by class.
  const mySchedule = useMemo(() => {
    return subjects.map(subject => {
      const parentClass = classes.find(c => c.id === subject.classId);
      const students = getStudentsByClass(subject.classId);
      return {
        ...subject,
        className: parentClass?.name || 'Unknown Class',
        academicYear: parentClass?.academicYear,
        studentCount: students.length
      };
    });
  }, [classes, subjects, getStudentsByClass]);

  const renderSubjectCard = ({ item }: any) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
      onPress={() => router.push(`/(teacher)/grading/${item.classId}/${item.id}`)}
    >
      <View style={[styles.iconBox, { backgroundColor: theme.inputBg }]}>
        <Text style={[styles.iconText, { color: theme.primary }]}>
            {item.name.substring(0, 2).toUpperCase()}
        </Text>
      </View>
      
      <View style={styles.cardInfo}>
        <Text style={[styles.subjectName, { color: theme.text }]}>{item.name}</Text>
        <Text style={[styles.className, { color: theme.subText }]}>
          {item.className} • {item.academicYear}
        </Text>
        
        <View style={styles.metaRow}>
          <View style={styles.badge}>
            <Ionicons name="people-outline" size={14} color={theme.primary} />
            <Text style={[styles.badgeText, { color: theme.primary }]}>
              {item.studentCount} Students
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: theme.success + '20' }]}>
             <Text style={[styles.badgeText, { color: theme.success }]}>Active</Text>
          </View>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={24} color={theme.subText} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.welcome, { color: theme.subText }]}>Good Morning,</Text>
          <Text style={[styles.title, { color: theme.text }]}>Teacher Portal</Text>
        </View>
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
          <Text style={{ color: '#FFF', fontWeight: 'bold' }}>DR</Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Assigned Subjects</Text>

      <FlatList
        data={mySchedule}
        keyExtractor={item => item.id}
        renderItem={renderSubjectCard}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
             <Ionicons name="library-outline" size={64} color={theme.subText} />
             <Text style={[styles.emptyText, { color: theme.subText }]}>
               No subjects assigned yet. Please ask the Administrator to assign subjects to classes.
             </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    padding: SPACING.m,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.s,
  },
  welcome: { fontSize: SIZES.body },
  title: { fontSize: SIZES.h1, fontWeight: 'bold' },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: SIZES.h3,
    fontWeight: '600',
    marginLeft: SPACING.m,
    marginBottom: SPACING.s,
  },
  list: { padding: SPACING.m },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.m,
    marginBottom: SPACING.m,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.m,
  },
  iconText: { fontSize: 18, fontWeight: 'bold' },
  cardInfo: { flex: 1 },
  subjectName: { fontSize: SIZES.h3, fontWeight: '600' },
  className: { fontSize: SIZES.small, marginTop: 2 },
  metaRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: { fontSize: 12, fontWeight: '600' },
  emptyState: { alignItems: 'center', marginTop: 50, padding: 20 },
  emptyText: { textAlign: 'center', marginTop: 10 },
});