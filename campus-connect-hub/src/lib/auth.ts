import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  UserCredential,
} from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "./firebase";

/* =========================
   TYPES
========================= */
export type UserRole = "student" | "admin";

export interface UserProfile {
  name: string;
  college: string;
  role: UserRole;
}

/* =========================
   GOOGLE PROVIDER
========================= */
const googleProvider = new GoogleAuthProvider();

/* =========================
   EMAIL SIGNUP
========================= */
export const signupWithEmail = async (
  email: string,
  password: string,
  profile: UserProfile
): Promise<UserCredential> => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);

  // ✅ Save user profile in Firestore
  await setDoc(doc(db, "users", cred.user.uid), {
    uid: cred.user.uid,
    name: profile.name,
    email,
    college: profile.college,
    role: profile.role,
    createdAt: serverTimestamp(),
  });

  return cred;
};

/* =========================
   EMAIL LOGIN
========================= */
export const loginWithEmail = async (
  email: string,
  password: string
): Promise<UserCredential> => {
  return await signInWithEmailAndPassword(auth, email, password);
};

/* =========================
   GOOGLE LOGIN
========================= */
export const loginWithGoogle = async (): Promise<UserCredential> => {
  const cred = await signInWithPopup(auth, googleProvider);

  const userRef = doc(db, "users", cred.user.uid);
  const snap = await getDoc(userRef);

  // ✅ Create Firestore profile if first-time Google login
  if (!snap.exists()) {
    await setDoc(userRef, {
      uid: cred.user.uid,
      name: cred.user.displayName || "Student",
      email: cred.user.email || "",
      college: "Not Provided",
      role: "student",
      createdAt: serverTimestamp(),
    });
  }

  return cred;
};

/* =========================
   LOGOUT
========================= */
export const logout = async (): Promise<void> => {
  await signOut(auth);
};
