import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

/* ================= TYPES ================= */

export type UserRole = "student" | "admin";

export interface User {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  college?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
}

/* ================= CONTEXT ================= */

const AuthContext = createContext<AuthContextType | null>(null);

/* ================= PROVIDER ================= */

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const userRef = doc(db, "users", firebaseUser.uid);
        const snap = await getDoc(userRef);

        // ✅ USER EXISTS IN FIRESTORE
        if (snap.exists()) {
          const data = snap.data();

          setUser({
            uid: firebaseUser.uid,
            name: data.name || firebaseUser.displayName || "User",
            email: data.email || firebaseUser.email || "",
            role: (data.role as UserRole) || "student",
            college: data.college || "",
          });
        } else {
          // ✅ FIRST LOGIN (GOOGLE / EMAIL) → CREATE PROFILE
          const newUser: User = {
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || "Student",
            email: firebaseUser.email || "",
            role: "student",
            college: "",
          };

          await setDoc(userRef, newUser);

          setUser(newUser);
        }
      } catch (error) {
        console.error("AuthContext error:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

/* ================= HOOK ================= */

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
};
