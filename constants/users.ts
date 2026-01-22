import { UserRole } from "./types";

export interface MockUser {
  id: string;
  email: string;
  password: string; // En clair pour la simulation
  name: string;
  role: UserRole;
}

export const DUMMY_USERS: MockUser[] = [
  {
    id: "u1",
    email: "admin@school.com",
    password: "123",
    name: "Admin Principal",
    role: "ADMIN",
  },
  {
    id: "u2",
    email: "teacher@school.com",
    password: "123",
    name: "Dr. Fotsing",
    role: "TEACHER",
  },
  {
    id: "u3",
    email: "student@school.com",
    password: "123",
    name: "CHI Benedicta",
    role: "STUDENT",
  },
];
