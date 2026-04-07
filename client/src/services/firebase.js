// Firebase Configuration for SecureExam
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBIGl6WezreR0r9KxPLNDRhDeA4C_he2Zs",
  authDomain: "exam-5b966.firebaseapp.com",
  projectId: "exam-5b966",
  storageBucket: "exam-5b966.firebasestorage.app",
  messagingSenderId: "549523473163",
  appId: "1:549523473163:web:bca060d14099fd64ea180e",
  measurementId: "G-4HHF1JGX5G"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
