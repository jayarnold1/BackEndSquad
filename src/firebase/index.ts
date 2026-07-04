// firebase/index.ts
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup,
  sendPasswordResetEmail  
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAndh5yogdJPi6Rw2iU6me2GCFE9DhaTXc",
  authDomain: "medicare00-ddb14.firebaseapp.com",
  projectId: "medicare00-ddb14",
  storageBucket: "medicare00-ddb14.firebasestorage.app",
  messagingSenderId: "797715434213",
  appId: "1:797715434213:web:c15d03a87d0a8e29c2620c"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error("Google login error:", error);
    throw error;
  }
};

export const resetPassword = async (email: string) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export { auth };