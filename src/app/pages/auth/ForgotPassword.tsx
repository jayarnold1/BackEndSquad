// src/pages/auth/ForgotPassword.tsx
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { toast } from "sonner";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await forgotPassword(email);
      toast.info("Kode OTP telah dikirim ke email Anda");
      navigate("/auth/verify-code");
    } catch (error: any) {
      toast.error(error.message || "Gagal mengirim kode reset password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h1 className="text-3xl font-bold text-gray-800 text-center mb-3">Lupa Password</h1>
      <p className="text-center text-gray-600 text-sm mb-6">
        Masukkan email Anda, kami akan mengirimkan kode OTP untuk reset password.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Button type="submit" disabled={isLoading} className="w-full bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white">
          {isLoading ? "Mengirim..." : "Kirim Kode"}
        </Button>
      </form>
      <p className="text-center mt-6 text-sm">
        <Link to="/auth/login" className="text-[#7CB7C5] hover:underline">
          Kembali ke Login
        </Link>
      </p>
    </div>
  );
}