import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDiZdE_A2Km4hwJrPNueACcabUqkKWoimk",
  authDomain: "urban-bbq-house-dc035.firebaseapp.com",
  projectId: "urban-bbq-house-dc035",
  storageBucket: "urban-bbq-house-dc035.firebasestorage.app",
  messagingSenderId: "153573178519",
  appId: "1:153573178519:web:1eb34b2b6c9c08c9a5bdd2"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);