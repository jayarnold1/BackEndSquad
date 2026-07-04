// Import fungsi resetPassword dari firebase config
import { auth, resetPassword } from '../firebase'; // sesuaikan path

// Di dalam AuthContext provider, tambahkan:
const forgotPassword = async (email: string) => {
  try {
    const result = await resetPassword(email);
    if (result.success) {
      return true;
    } else {
      throw new Error(result.error);
    }
  } catch (error: any) {
    throw new Error(error.message);
  }
};

// Jangan lupa masukkan forgotPassword ke value context