import React from 'react';
import { Tabs } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

export default function TeacherLayout() {
  const { theme } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.subText,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'My Subjects',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
      
      {/* --- CORRECTION ICI : On cache la page de notation de la barre de menu --- */}
      <Tabs.Screen
        name="grading/[classId]/[subjectId]"
        options={{
          href: null, // Ceci empêche la création du bouton buggé dans le menu
          tabBarStyle: { display: 'none' }, // Optionnel : Cache la barre de menu quand on est sur cette page pour plus d'immersion
        }}
      />
    </Tabs>
  );
}