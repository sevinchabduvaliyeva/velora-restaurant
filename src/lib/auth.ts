
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";

import { auth } from "../firebase";

export async function registerAdmin(email: string, password: string) {
  const result = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  return result.user;
}

export async function loginAdmin(email: string, password: string) {
  const result = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  return result.user;
}

export async function logoutAdmin() {
  await signOut(auth);
}

export function listenToAuth(
  callback: (user: User | null) => void
) {
  return onAuthStateChanged(auth, callback);
}
