
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyByOI2rtR95kdOhdhxv_aJ1UGZr9SxCzOE",
  authDomain: "velora-restaurant-984fc.firebaseapp.com",
  projectId: "velora-restaurant-984fc",
  storageBucket: "velora-restaurant-984fc.firebasestorage.app",
  messagingSenderId: "196497454299",
  appId: "1:196497454299:web:4d432d9a79564d1f2ac8fe",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;
