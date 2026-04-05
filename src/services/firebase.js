import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyB1CP2mfJshaDQL7KGD2FU4srZ7340JX3E",
  authDomain: "synapse-79d5c.firebaseapp.com",
  projectId: "synapse-79d5c",
};

// Initialize app
const app = initializeApp(firebaseConfig);

// Auth
export const auth = getAuth(app);

// Firestore DB
export const db = getFirestore(app);
