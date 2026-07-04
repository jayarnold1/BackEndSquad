// src/pages/auth/CreateNewPassword.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { toast } from "sonner";
import { Lock } from "lucide-react";

export default function CreateNewPassword() {
  const navigate = useNavigate();
  const { resetPassword } = useAuth();  // fungsi ini langsung panggil API /reset-password
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const storedOtp = localStorage.getItem("resetOtp");
    const storedEmail = localStorage.getItem("otpEmail");
    if (!storedOtp) {
      toast.error("Kode verifikasi tidak ditemukan. Ulangi proses.");
      navigate("/auth/forgot-password");
      return;
    }
    setOtp(storedOtp);
    if (storedEmail) setEmail(storedEmail);
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password tidak cocok");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password harus minimal 8 karakter");
      return;
    }
    setIsLoading(true);
    try {
      // Panggil resetPassword dengan OTP dan password baru
      await resetPassword(newPassword, otp);
      toast.success("Password berhasil diubah, silakan login");
      // Bersihkan data sementara
      localStorage.removeItem("resetOtp");
      localStorage.removeItem("otpEmail");
      localStorage.removeItem("otpType");
      navigate("/auth/login");
    } catch (error: any) {
      toast.error(error.message || "Gagal reset password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <div className="flex justify-center mb-6">
        <div className="w-16 h-16 bg-[#7CB7C5] rounded-full flex items-center justify-center">
          <Lock className="w-8 h-8 text-white" />
        </div>
      </div>
      <h1 className="text-3xl font-bold text-gray-800 text-center mb-3">Buat Password Baru</h1>
      <p className="text-center text-gray-600 text-sm mb-6">
        Masukkan password baru untuk akun <strong>{email || "Anda"}</strong>
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          type="password"
          placeholder="Password baru (min 8 karakter)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
        />
        <Input
          type="password"
          placeholder="Konfirmasi password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white"
        >
          {isLoading ? "Menyimpan..." : "Simpan Password"}
        </Button>
      </form>
    </div>
  );
}