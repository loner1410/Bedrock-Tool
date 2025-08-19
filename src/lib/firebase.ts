import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "bedrock-bpm-lite",
  appId: "1:85018382653:web:affa0ef3ae1fafa38c7554",
  storageBucket: "bedrock-bpm-lite.firebasestorage.app",
  apiKey: "AIzaSyDDvnMhq9Xm2kHVR63PvZcsegI_W8L2aHU",
  authDomain: "bedrock-bpm-lite.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "85018382653"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
