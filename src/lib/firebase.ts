
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD3_s4ni28n5mL4hKI-nwkXoHsRlk6pqHE",
  authDomain: "first-pro-5914c.firebaseapp.com",
  databaseURL: "https://first-pro-5914c-default-rtdb.firebaseio.com",
  projectId: "first-pro-5914c",
  storageBucket: "first-pro-5914c.firebasestorage.app",
  messagingSenderId: "583111375758",
  appId: "1:583111375758:web:a79e2cf377d5e8b53902df",
  measurementId: "G-KPSGM4P737"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
