
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Keep your EXISTING Firebase configuration here.
const firebaseConfig = {
  apiKey: "AIzaSyBQGSGqJPuab_9YDDoKZ5myTVmB262IJp0",
  authDomain: "civicpulse-3c2cc.firebaseapp.com",
  projectId: "civicpulse-3c2cc",
  storageBucket: "civicpulse-3c2cc.firebasestorage.app",
  messagingSenderId: "663825520131",
  appId: "1:663825520131:web:d8a0825c3945626ada2036"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
