// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCFFcOZ1dpspiauog-tnqeslVsqlGUe6J8",
  authDomain: "baby-incubator-8bec9.firebaseapp.com",
  databaseURL: "https://baby-incubator-8bec9-default-rtdb.firebaseio.com",
  projectId: "baby-incubator-8bec9",
  storageBucket: "baby-incubator-8bec9.firebasestorage.app",
  messagingSenderId: "426773174573",
  appId: "1:426773174573:web:3b54b6b8728e59fce59ba4",
  measurementId: "G-4BQ0WLEWF2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);