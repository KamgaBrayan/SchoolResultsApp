import React, { createContext, useState, useContext, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { COLORS } from '../config/theme';

// 1. Define the shape of our Context Object
type ThemeType = typeof COLORS.light;

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
  theme: ThemeType;
}

// 2. Create Context with undefined initial value
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// 3. Define Props for the Provider
interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [isDark, setIsDark] = useState(systemScheme === 'dark');

  // Toggle function
  const toggleTheme = () => setIsDark((prev) => !prev);

  // Get current theme colors
  const theme = isDark ? COLORS.dark : COLORS.light;

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// 4. Custom Hook for easy usage
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};