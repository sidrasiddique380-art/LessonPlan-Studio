// Firebase setup shared by every site (one Firebase project, Firestore only).
// The web config is public by design; security comes from Firestore rules.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDgwVcRwSnAckYm5WPTa57TvRfCFg0gMMg",
  authDomain: "aiou-intern-work.firebaseapp.com",
  projectId: "aiou-intern-work",
  storageBucket: "aiou-intern-work.firebasestorage.app",
  messagingSenderId: "853050451122",
  appId: "1:853050451122:web:2087e9639e8783b10f95ab",
};

export const db = getFirestore(initializeApp(firebaseConfig));
