// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth"
import { getDatabase } from "firebase/database"

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAYYAchnOu0fTP6IATfwn6Us18G1_NbSpw",
  authDomain: "pnvc-app-48021.firebaseapp.com",
  projectId: "pnvc-app-48021",
  storageBucket: "pnvc-app-48021.firebasestorage.app",
  messagingSenderId: "882654203427",
  appId: "1:882654203427:web:c056f5bdeca8e2df066b96",
  measurementId: "G-7NBFYDECFS",
  databaseURL : "https://pnvc-app-48021-default-rtdb.asia-southeast1.firebasedatabase.app"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export default app;