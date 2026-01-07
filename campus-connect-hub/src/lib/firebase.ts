import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBtMh2Bl2fMyU9QvcbTroeY45-qrsbG5kA",
  authDomain: "campusconnect-abd59.firebaseapp.com",
  projectId: "campusconnect-abd59",
  storageBucket: "campusconnect-abd59.firebasestorage.app",
  messagingSenderId: "723624988466",
  appId: "1:723624988466:web:5da125e70555e36299912b",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

/**
 * IMPORTANT:
 * This bucket MUST match the one where you set CORS
 */
export const storage = getStorage(
  app,
  "gs://campusconnect-abd59.firebasestorage.app"
);