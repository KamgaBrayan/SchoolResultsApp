import { DUMMY_USERS, MockUser } from "@/constants/users";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

type AuthContextType = {
  user: MockUser | null;
  isLoading: boolean;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<MockUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Au chargement de l'app, on regarde si quelqu'un est déjà connecté
  useEffect(() => {
    const loadSession = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("user_session");
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (e) {
        console.error("Failed to load session");
      } finally {
        setIsLoading(false);
      }
    };
    loadSession();
  }, []);

  // 2. Fonction de Connexion (Simulation)
  const signIn = async (email: string, password: string) => {
    setIsLoading(true);

    // Simulation d'un petit délai réseau pour faire "vrai" (500ms)
    await new Promise((resolve) => setTimeout(resolve, 500));

    const foundUser = DUMMY_USERS.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (foundUser) {
      setUser(foundUser);
      await AsyncStorage.setItem("user_session", JSON.stringify(foundUser));
      setIsLoading(false);
      return { error: null };
    } else {
      setIsLoading(false);
      return { error: "Email ou mot de passe incorrect." };
    }
  };

  // 3. Fonction de Déconnexion
  const signOut = async () => {
    setUser(null);
    await AsyncStorage.removeItem("user_session");
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
