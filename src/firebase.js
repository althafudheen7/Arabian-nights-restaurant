import { getAuth } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCVJLokcsBD6GIZUhsqbSfs62_qiEDbvwI",
  authDomain: "arabian-nights-eaa57.firebaseapp.com",
  projectId: "arabian-nights-eaa57",
  storageBucket: "arabian-nights-eaa57.firebasestorage.app",
  messagingSenderId: "950423779745",
  appId: "1:950423779745:web:0daccd6f872eedd8fab3e0"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);