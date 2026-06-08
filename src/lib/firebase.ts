import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyD7mbTy8P0DAYRooDTV0lZLo-SiqLFsIpc",
  authDomain: "smartgrade5-dc7f9.firebaseapp.com",
  projectId: "smartgrade5-dc7f9",
  storageBucket: "smartgrade5-dc7f9.firebasestorage.app",
  messagingSenderId: "1085815414487",
  appId: "1:1085815414487:web:30e4e728f39eeca79b9a92",
  measurementId: "G-EHPCRTKQK8"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google", error);
    throw error;
  }
};

export const logoutFromFirebase = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out", error);
    throw error;
  }
};
