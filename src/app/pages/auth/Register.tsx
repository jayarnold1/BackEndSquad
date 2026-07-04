// src/pages/auth/Register.tsx
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { toast } from "sonner";

export default function Register() {
  const navigate = useNavigate();
  const { register, loginWithGoogle, loginWithFacebook } = useAuth();
  const { t } = useLanguage();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const isValidPassword = (password: string) => {
    return /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&]).{8,}$/.test(password);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (!isValidPassword(password)) {
        toast.error(t("register.error.passwordComplexity"));
        return;
      }
      await register({ fullName, email, password });
      toast.info("Kode verifikasi telah dikirim ke email Anda");
      navigate("/auth/verify-code");
    } catch (error: any) {
      toast.error(error.message || t("register.error.registrationFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setIsLoading(true);
    try {
      await loginWithGoogle();
      toast.success(t("register.success.googleSuccess"));
      navigate("/dashboard");
    } catch (error) {
      toast.error(t("register.error.googleFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleFacebookSignup = async () => {
    setIsLoading(true);
    try {
      await loginWithFacebook();
      toast.success(t("register.success.facebookSuccess"));
      navigate("/dashboard");
    } catch (error) {
      toast.error(t("register.error.facebookFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h1 className="text-3xl font-bold text-gray-800 text-center mb-6">{t("register.title")}</h1>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <button
          onClick={handleGoogleSignup}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span className="text-sm">Google</span>
        </button>
        <button
          onClick={handleFacebookSignup}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
          <span className="text-sm">Facebook</span>
        </button>
      </div>

      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">- {t("register.orSeparator")} -</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">{t("register.fullNameLabel")}</label>
          <Input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={t("register.fullNamePlaceholder")}
            required
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">{t("register.emailLabel")}</label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("register.emailPlaceholder")}
            required
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">{t("register.passwordLabel")}</label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("register.passwordPlaceholder")}
            required
            minLength={8}
          />
        </div>
        <Button type="submit" disabled={isLoading} className="w-full bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white">
          {isLoading ? t("register.creatingButton") : t("register.createButton")}
        </Button>
      </form>

      <p className="text-center text-sm text-gray-600 mt-6">
        {t("register.alreadyHaveAccount")}{" "}
        <Link to="/auth/login" className="text-[#7CB7C5] hover:underline font-semibold">
          {t("register.loginLink")}
        </Link>
      </p>
    </div>
  );
}