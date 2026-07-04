// // src/context/AuthContext.tsx
// import {
//   createContext,
//   useContext,
//   useState,
//   useEffect,
//   ReactNode,
// } from "react";
// import {
//   onAuthStateChanged,
//   signOut,
//   User as FirebaseUser,
// } from "firebase/auth";
// import { auth, loginWithGoogle as firebaseGoogleLogin } from "../../firebase/index";

// interface User {
//   id: string;
//   email: string;
//   fullName: string | null;
//   role: "admin" | "user" | "doctor";
//   phone?: string | null;
//   bloodType?: string | null;
//   profileImage?: string | null;
//   points: number;
//   isVerified?: boolean;
//   isGoogleAccount?: boolean;
//   createdAt?: string;
//   updatedAt?: string;
// }

// interface AuthContextType {
//   user: User | null;
//   token: string | null;
//   isAuthenticated: boolean;
//   login: (email: string, password: string) => Promise<void>;
//   loginWithGoogle: () => Promise<void>;
//   loginWithFacebook: () => Promise<void>;
//   register: (data: RegisterData) => Promise<void>;
//   logout: () => Promise<void>;
//   verifyCode: (code: string) => Promise<void>;
//   forgotPassword: (email: string) => Promise<void>;
//   resetPassword: (newPassword: string, otp: string) => Promise<void>;
//   resendCode: () => Promise<void>;
//   updatePoints: (points: number) => void; // <-- DITAMBAHKAN
// }

// interface RegisterData {
//   fullName: string;
//   email: string;
//   password: string;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) throw new Error("useAuth must be used within AuthProvider");
//   return context;
// };

// const API_BASE = "https://api.medicares.site/api";

// export const AuthProvider = ({ children }: { children: ReactNode }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [token, setToken] = useState<string | null>(null);
//   const [isAuthenticated, setIsAuthenticated] = useState(false);

//   useEffect(() => {
//     const savedUser = localStorage.getItem("user");
//     const savedToken = localStorage.getItem("token");
//     if (savedUser && savedToken) {
//       setUser(JSON.parse(savedUser));
//       setToken(savedToken);
//       setIsAuthenticated(true);
//     }

//     const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
//       if (firebaseUser && !savedToken) {
//         const formattedUser: User = {
//           id: firebaseUser.uid,
//           email: firebaseUser.email || "",
//           fullName: firebaseUser.displayName || "Google User",
//           role: "user",
//           points: 0,
//           isGoogleAccount: true,
//         };
//         setUser(formattedUser);
//         setIsAuthenticated(true);
//         localStorage.setItem("user", JSON.stringify(formattedUser));
//       } else if (!firebaseUser && !savedToken) {
//         setUser(null);
//         setToken(null);
//         setIsAuthenticated(false);
//         localStorage.removeItem("user");
//         localStorage.removeItem("token");
//       }
//     });
//     return () => unsubscribe();
//   }, []);

//   // ============================================================
//   // 🔥 FUNGSI UPDATE POINTS (REALTIME)
//   // ============================================================
//   const updatePoints = (points: number) => {
//     if (!user) return;
//     const currentPoints = user.points || 0;
//     const newPoints = Math.max(0, currentPoints + points); // tidak boleh negatif
//     const updatedUser = { ...user, points: newPoints };

//     // Update state → semua komponen yang pakai useAuth() akan re-render
//     setUser(updatedUser);

//     // Simpan ke localStorage
//     localStorage.setItem("user", JSON.stringify(updatedUser));

//     // Sinkron ke daftar users (jika ada) untuk konsistensi data
//     try {
//       const users = JSON.parse(localStorage.getItem("users") || "[]");
//       const index = users.findIndex((u: any) => u.email === user.email || u.id === user.id);
//       if (index !== -1) {
//         users[index].points = newPoints;
//         localStorage.setItem("users", JSON.stringify(users));
//       }
//     } catch (e) {
//       console.warn("Failed to sync points to users list", e);
//     }
//   };

//   // --------------------------------------------------------------
//   // Fungsi-fungsi auth lainnya (login, register, dll)
//   // --------------------------------------------------------------
//   const login = async (email: string, password: string) => {
//     try {
//       const response = await fetch(`${API_BASE}/auth/login`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email, password }),
//       });
//       const result = await response.json();
//       if (!response.ok) throw new Error(result.error || "Login failed");

//       const { user: userData, token: authToken } = result.data;
//       localStorage.setItem("otpEmail", email);
//       localStorage.setItem("otpType", "LOGIN");
//       localStorage.setItem("tempUser", JSON.stringify(userData));
//       localStorage.setItem("tempToken", authToken);
//     } catch (error) {
//       throw error;
//     }
//   };

//   const register = async (data: RegisterData) => {
//     try {
//       const response = await fetch(`${API_BASE}/auth/register`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           email: data.email,
//           password: data.password,
//           fullName: data.fullName,
//           role: "user",
//         }),
//       });
//       const result = await response.json();
//       if (!response.ok) throw new Error(result.error || "Registration failed");
//       localStorage.setItem("otpEmail", data.email);
//       localStorage.setItem("otpType", "VERIFY");
//     } catch (error) {
//       throw error;
//     }
//   };

//   const forgotPassword = async (email: string) => {
//     try {
//       const response = await fetch(`${API_BASE}/auth/forgot-password`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email }),
//       });
//       const result = await response.json();
//       if (!response.ok) throw new Error(result.error || "Failed to send reset code");
//       localStorage.setItem("otpEmail", email);
//       localStorage.setItem("otpType", "RESET");
//     } catch (error) {
//       throw error;
//     }
//   };

//   const resendCode = async () => {
//     try {
//       const email = localStorage.getItem("otpEmail") || "";
//       const type = localStorage.getItem("otpType") || "VERIFY";
//       const response = await fetch(`${API_BASE}/auth/resend-otp`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email, type }),
//       });
//       const result = await response.json();
//       if (!response.ok) throw new Error(result.error || "Failed to resend code");
//     } catch (error) {
//       throw error;
//     }
//   };

//   const verifyCode = async (code: string) => {
//     try {
//       const email = localStorage.getItem("otpEmail") || "";
//       const type = localStorage.getItem("otpType") || "VERIFY";
//       const response = await fetch(`${API_BASE}/auth/verify-otp`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email, otp: code, type }),
//       });
//       const result = await response.json();
//       if (!response.ok) throw new Error(result.error || "Verification failed");

//       if (type === "LOGIN") {
//         const tempUser = localStorage.getItem("tempUser");
//         const tempToken = localStorage.getItem("tempToken");
//         if (tempUser && tempToken) {
//           const userData = JSON.parse(tempUser);
//           const tokenData = tempToken;
//           setUser(userData);
//           setToken(tokenData);
//           setIsAuthenticated(true);
//           localStorage.setItem("user", tempUser);
//           localStorage.setItem("token", tempToken);
//         }
//         localStorage.removeItem("tempUser");
//         localStorage.removeItem("tempToken");
//         localStorage.removeItem("otpEmail");
//         localStorage.removeItem("otpType");
//       } else if (type === "VERIFY") {
//         localStorage.removeItem("otpEmail");
//         localStorage.removeItem("otpType");
//       } else if (type === "RESET") {
//         localStorage.setItem("resetOtp", code);
//       }
//     } catch (error: any) {
//       throw new Error(error.message);
//     }
//   };

//   const resetPassword = async (newPassword: string, otp: string) => {
//     try {
//       const response = await fetch(`${API_BASE}/auth/reset-password`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ otp, newPassword }),
//       });
//       const result = await response.json();
//       if (!response.ok) throw new Error(result.error || "Reset password failed");
//       localStorage.removeItem("otpEmail");
//       localStorage.removeItem("otpType");
//       localStorage.removeItem("resetOtp");
//     } catch (error: any) {
//       throw new Error(error.message);
//     }
//   };

//   const loginWithGoogle = async () => {
//     try {
//       const firebaseUser = await firebaseGoogleLogin();
//       if (!firebaseUser) return;
//       const idToken = await firebaseUser.getIdToken();
//       const response = await fetch(`${API_BASE}/auth/google`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ idToken }),
//       });
//       const result = await response.json();
//       if (!response.ok) throw new Error(result.error || "Google login failed");
//       const { user: userData, token: authToken } = result.data;
//       setUser(userData);
//       setToken(authToken);
//       setIsAuthenticated(true);
//       localStorage.setItem("user", JSON.stringify(userData));
//       localStorage.setItem("token", authToken);
//     } catch (error) {
//       throw error;
//     }
//   };

//   const loginWithFacebook = async () => {
//     throw new Error("Facebook login belum diimplementasikan");
//   };

//   const logout = async () => {
//     await signOut(auth);
//     setUser(null);
//     setToken(null);
//     setIsAuthenticated(false);
//     localStorage.removeItem("user");
//     localStorage.removeItem("token");
//     localStorage.removeItem("otpEmail");
//     localStorage.removeItem("otpType");
//     localStorage.removeItem("tempUser");
//     localStorage.removeItem("tempToken");
//     localStorage.removeItem("resetOtp");
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         token,
//         isAuthenticated,
//         login,
//         loginWithGoogle,
//         loginWithFacebook,
//         register,
//         logout,
//         verifyCode,
//         forgotPassword,
//         resetPassword,
//         resendCode,
//         updatePoints, // <-- DIEKSPOS
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// };

// src/context/AuthContext.tsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signOut,
  User as FirebaseUser,
} from "firebase/auth";
import { auth, loginWithGoogle as firebaseGoogleLogin } from "../../firebase/index";

interface User {
  id: string;
  email: string;
  fullName: string | null;
  role: "admin" | "user" | "doctor";
  phone?: string | null;
  bloodType?: string | null;
  profileImage?: string | null;
  points: number;
  isVerified?: boolean;
  isGoogleAccount?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ requiresOTP: boolean; role?: string }>;
  loginWithGoogle: () => Promise<void>;
  loginWithFacebook: () => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  verifyCode: (code: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (newPassword: string, otp: string) => Promise<void>;
  resendCode: () => Promise<void>;
}

interface RegisterData {
  fullName: string;
  email: string;
  password: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

const API_BASE = "https://api.medicares.site/api";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
      setIsAuthenticated(true);
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser && !savedToken) {
        const formattedUser: User = {
          id: firebaseUser.uid,
          email: firebaseUser.email || "",
          fullName: firebaseUser.displayName || "Google User",
          role: "user",
          points: 0,
          isGoogleAccount: true,
        };
        setUser(formattedUser);
        setIsAuthenticated(true);
        localStorage.setItem("user", JSON.stringify(formattedUser));
      } else if (!firebaseUser && !savedToken) {
        setUser(null);
        setToken(null);
        setIsAuthenticated(false);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    });
    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<{ requiresOTP: boolean; role?: string }> => {
    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Login failed");

      // ADMIN: backend langsung balikin user + token, tanpa OTP
      if (result.data.requiresOTP === false) {
        const { user: userData, token: authToken } = result.data;
        setUser(userData);
        setToken(authToken);
        setIsAuthenticated(true);
        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem("token", authToken);
        return { requiresOTP: false, role: userData.role };
      }

      const { user: userData, token: authToken } = result.data;

      // Simpan sementara untuk OTP
      localStorage.setItem("otpEmail", email);
      localStorage.setItem("otpType", "LOGIN");
      localStorage.setItem("tempUser", JSON.stringify(userData));
      localStorage.setItem("tempToken", authToken);

      return { requiresOTP: true };
    } catch (error) {
      throw error;
    }
  };

  const register = async (data: RegisterData) => {
    try {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          fullName: data.fullName,
          role: "user",
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Registration failed");

      localStorage.setItem("otpEmail", data.email);
      localStorage.setItem("otpType", "VERIFY");
    } catch (error) {
      throw error;
    }
  };

  const forgotPassword = async (email: string) => {
    try {
      const response = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to send reset code");

      localStorage.setItem("otpEmail", email);
      localStorage.setItem("otpType", "RESET");
    } catch (error) {
      throw error;
    }
  };

  const resendCode = async () => {
    try {
      const email = localStorage.getItem("otpEmail") || "";
      const type = localStorage.getItem("otpType") || "VERIFY";

      const response = await fetch(`${API_BASE}/auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, type }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to resend code");
    } catch (error) {
      throw error;
    }
  };

  const verifyCode = async (code: string) => {
    try {
      const email = localStorage.getItem("otpEmail") || "";
      const type = localStorage.getItem("otpType") || "VERIFY";

      const response = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: code, type }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Verification failed");

      if (type === "LOGIN") {
        const tempUser = localStorage.getItem("tempUser");
        const tempToken = localStorage.getItem("tempToken");
        if (tempUser && tempToken) {
          const userData = JSON.parse(tempUser);
          const tokenData = tempToken;
          setUser(userData);
          setToken(tokenData);
          setIsAuthenticated(true);
          localStorage.setItem("user", tempUser);
          localStorage.setItem("token", tempToken);
        }
        localStorage.removeItem("tempUser");
        localStorage.removeItem("tempToken");
        localStorage.removeItem("otpEmail");
        localStorage.removeItem("otpType");
      } else if (type === "VERIFY") {
        localStorage.removeItem("otpEmail");
        localStorage.removeItem("otpType");
      } else if (type === "RESET") {
        // Simpan OTP untuk digunakan di halaman reset password
        localStorage.setItem("resetOtp", code);
        // Jangan hapus otpEmail, akan dipakai di resetPassword
      }
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const resetPassword = async (newPassword: string, otp: string) => {
    try {
      const response = await fetch(`${API_BASE}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp, newPassword }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Reset password failed");

      // Bersihkan data OTP
      localStorage.removeItem("otpEmail");
      localStorage.removeItem("otpType");
      localStorage.removeItem("resetOtp");
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const loginWithGoogle = async () => {
    try {
      const firebaseUser = await firebaseGoogleLogin();
      if (!firebaseUser) return;
      const idToken = await firebaseUser.getIdToken();
      const response = await fetch(`${API_BASE}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Google login failed");
      const { user: userData, token: authToken } = result.data;
      setUser(userData);
      setToken(authToken);
      setIsAuthenticated(true);
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("token", authToken);
    } catch (error) {
      throw error;
    }
  };

  const loginWithFacebook = async () => {
    throw new Error("Facebook login belum diimplementasikan");
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("otpEmail");
    localStorage.removeItem("otpType");
    localStorage.removeItem("tempUser");
    localStorage.removeItem("tempToken");
    localStorage.removeItem("resetOtp");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        loginWithGoogle,
        loginWithFacebook,
        register,
        logout,
        verifyCode,
        forgotPassword,
        resetPassword,
        resendCode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};