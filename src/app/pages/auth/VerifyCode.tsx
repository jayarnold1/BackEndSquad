// src/pages/auth/VerifyCode.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../../components/ui/input-otp";
import { toast } from "sonner";

export default function VerifyCode() {
  const navigate = useNavigate();
  const { verifyCode, resendCode } = useAuth();

  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [displayEmail, setDisplayEmail] = useState("");
  const [timeLeft, setTimeLeft] = useState(3);

  useEffect(() => {
    const email = localStorage.getItem("otpEmail");
    if (!email) {
      toast.error("Sesi tidak valid. Silakan ulangi proses.");
      navigate("/auth/login");
      return;
    }
    setDisplayEmail(email);
  }, [navigate]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleResend = async () => {
    setIsResending(true);
    try {
      await resendCode();
      setTimeLeft(3);
      toast.success("Kode OTP baru telah dikirim ke email Anda!");
    } catch (error: any) {
      toast.error(error.message || "Gagal mengirim ulang kode.");
    } finally {
      setIsResending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      toast.error("Masukkan 6 digit kode OTP dengan lengkap");
      return;
    }
    setIsLoading(true);
    try {
      const otpType = localStorage.getItem("otpType") || "VERIFY";
      const email = localStorage.getItem("otpEmail");

      // 🔥 KHUSUS LOGIN: Fetch manual ke verify-otp, simpan token & user ke localStorage, lalu redirect
      if (otpType === "LOGIN") {
        const response = await fetch("https://api.medicares.site/api/auth/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp: code, type: "LOGIN" }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Verifikasi gagal");

        // Simpan user dan token ke localStorage
        localStorage.setItem("user", JSON.stringify(result.data.user));
        localStorage.setItem("token", result.data.token);
        // Bersihkan data OTP
        localStorage.removeItem("otpEmail");
        localStorage.removeItem("otpType");
        localStorage.removeItem("tempUser");
        localStorage.removeItem("tempToken");

        toast.success("Login berhasil!");
        // Redirect ke dashboard, halaman akan reload otomatis
        window.location.href = "/dashboard";
        return;
      }
      else if (otpType === "RESET") {
        // Untuk RESET: simpan OTP tanpa verifikasi (seperti sebelumnya)
        localStorage.setItem("resetOtp", code);
        toast.success("Kode diverifikasi! Silakan buat password baru.");
        navigate("/auth/create-password");
      }
      else if (otpType === "VERIFY") {
        // Untuk VERIFY: panggil verifyCode dari context
        await verifyCode(code);
        toast.success("Akun berhasil diverifikasi! Silakan login.");
        navigate("/auth/login");
      }
    } catch (error: any) {
      toast.error(error.message || "Kode OTP tidak valid atau sudah kadaluarsa.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h1 className="text-3xl font-bold text-gray-800 text-center mb-3">Verify Code</h1>
      <p className="text-center text-gray-600 text-sm mb-8">
        Please enter the 6 digit code sent to<br />
        <span className="font-semibold">{displayEmail || "your email"}</span>
      </p>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex justify-center">
          <InputOTP maxLength={6} value={code} onChange={setCode}>
            <InputOTPGroup>
              {Array.from({ length: 6 }).map((_, i) => (
                <InputOTPSlot key={i} index={i} className="w-10 h-14 sm:w-12 sm:h-14 text-2xl" />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button
          type="submit"
          disabled={isLoading || code.length !== 6}
          className="w-full bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white"
        >
          {isLoading ? "Verifying..." : "Verify"}
        </Button>
        <p className="text-center text-sm text-gray-600">
          Didn't receive code?{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={timeLeft > 0 || isResending}
            className="text-[#7CB7C5] hover:underline font-semibold disabled:opacity-50"
          >
            Resend {timeLeft > 0 ? `(${formatTime(timeLeft)})` : ""}
          </button>
        </p>
      </form>
    </div>
  );
}