import * as admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

const firebaseConfig = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};

if (!admin.apps.length && firebaseConfig.projectId && firebaseConfig.clientEmail && firebaseConfig.privateKey && !firebaseConfig.privateKey.includes('YOUR_PRIVATE_KEY')) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(firebaseConfig),
    });
    console.log('🔥 Firebase Admin Initialized');
  } catch (error) {
    console.error('❌ Firebase Admin Initialization Error:', error);
  }
} else {
  console.log('⚠️ Firebase Admin not initialized: Missing or invalid credentials');
}

export const getFirebaseAuth = () => {
  if (admin.apps.length) {
    return admin.auth();
  }
  return null;
};
