import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyB2A6C4cQlm9fSHNNyVaygGjtSZzE6twEg',
  authDomain: 'palmasbd-9762d.firebaseapp.com',
  projectId: 'palmasbd-9762d',
  storageBucket: 'palmasbd-9762d.firebasestorage.app',
  messagingSenderId: '764406402507',
  appId: '1:764406402507:web:2666b9611ec8f4053c3a4e',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
