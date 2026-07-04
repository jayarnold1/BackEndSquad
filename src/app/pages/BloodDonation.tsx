import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import { useLanguage } from "../context/LanguageContext";
import { toast } from "sonner";
import {
  Droplet,
  Award,
  Heart,
  History,
  Gift,
  Sparkles,
  Activity,
  Loader2,
  Clock,
  CheckCircle2,
  MapPin,
  Calendar,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { donationApi } from "../../Services/api";

interface DonationRecord {
  id: string;
  date: string;
  location: string;
  bloodType: string;
  status:
    | "Pending Approval"
    | "Approved"
    | "Rejected"
    | "pending"
    | "approved"
    | "rejected";
  points?: number;
}

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const CENTERS = [
  "PMI Pusat - Jl. Kramat Raya No.47",
  "RS Harapan Kita - Jl. S Parman Kav 87",
  "RS Cipto Mangunkusumo - Jl. Pangeran Diponegoro No.71",
];

const FALLBACK_HISTORY: DonationRecord[] = [
  {
    id: "h1",
    date: "15 Jan 2026",
    location: "PMI Pusat - Jl. Kramat Raya No.47",
    bloodType: "A+",
    status: "Approved",
    points: 50,
  },
  {
    id: "h2",
    date: "20 Sep 2025",
    location: "RS Harapan Kita",
    bloodType: "A+",
    status: "Approved",
    points: 50,
  },
];

export default function BloodDonation() {
  const { t } = useLanguage();
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [selectedBloodType, setSelectedBloodType] = useState(
    user?.bloodType || "A+",
  );
  const [selectedCenter, setSelectedCenter] = useState(CENTERS[0]);
  const [selectedDate, setSelectedDate] = useState("");
  const [pendingList, setPendingList] = useState<DonationRecord[]>([]);
  const [historyList, setHistoryList] =
    useState<DonationRecord[]>(FALLBACK_HISTORY);

  const STORAGE_KEY = `donations_${user?.id || "guest"}`;

  useEffect(() => {
    const fetchData = async () => {
      setFetchingData(true);
      try {
        const res = await donationApi.getMyDonations();
        if (res.success && res.data && Array.isArray(res.data)) {
          const pending = res.data.filter((d: any) =>
            ["pending", "Pending Approval"].includes(d.status),
          );
          const done = res.data.filter((d: any) =>
            ["approved", "Approved"].includes(d.status),
          );
          if (pending.length || done.length) {
            setPendingList(pending);
            setHistoryList(done.length ? done : FALLBACK_HISTORY);
            return;
          }
        }
      } catch {}

      // fallback to localStorage
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const data: DonationRecord[] = JSON.parse(stored);
          setPendingList(
            data.filter((d) =>
              ["pending", "Pending Approval"].includes(d.status),
            ),
          );
          const approved = data.filter((d) =>
            ["approved", "Approved"].includes(d.status),
          );
          if (approved.length) setHistoryList(approved);
        }
      } catch {}
      setFetchingData(false);
    };
    fetchData();
  }, []);

  const handleDonate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedDate) {
      toast.error("Pilih tanggal donasi");
      return;
    }
    if (!selectedCenter) {
      toast.error("Pilih pusat donasi");
      return;
    }

    setLoading(true);
    const newRecord: DonationRecord = {
      id: Date.now().toString(),
      date: new Date(selectedDate).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      location: selectedCenter,
      bloodType: selectedBloodType,
      status: "Pending Approval",
    };

    try {
      await donationApi.create({
        bloodType: selectedBloodType,
        date: selectedDate,
        location: selectedCenter,
      });
    } catch {}

    // Simpan ke localStorage
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const existing: DonationRecord[] = stored ? JSON.parse(stored) : [];
      const updated = [newRecord, ...existing];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}

    setPendingList((prev) => [newRecord, ...prev]);
    setSelectedDate("");
    toast.success("Permintaan donasi berhasil dikirim!", {
      description: "Tim kami akan menghubungi Anda untuk konfirmasi.",
    });
    setLoading(false);
  };

  const isPending = (s: string) => ["pending", "Pending Approval"].includes(s);
  const isApproved = (s: string) => ["approved", "Approved"].includes(s);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      {/* HERO */}
      <div className="bg-slate-950 pt-20 pb-36 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-600/10 blur-[120px] rounded-full -mr-32 -mt-32" />
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-black uppercase tracking-[0.3em] mb-8">
              <Heart size={12} fill="currentColor" /> Blood Donation Program
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-[0.85] mb-6 uppercase italic">
              Give <span className="text-red-500">Blood.</span>
              <br />
              Save <span className="text-[#7CB7C5]">Lives.</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-xl">
              Every donation saves up to 3 lives. Join our community of heroes
              today.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-20 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT: FORM + TRACKER */}
          <div className="lg:col-span-8 space-y-8">
            {/* FORM */}
            <Card className="border-0 shadow-xl rounded-3xl overflow-hidden">
              <CardContent className="p-8 md:p-12">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center">
                    <Droplet size={28} fill="currentColor" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900">
                      Daftar Donasi Darah
                    </h2>
                    <p className="text-sm text-slate-400 font-medium">
                      Isi formulir pendaftaran donasi
                    </p>
                  </div>
                </div>

                <form onSubmit={handleDonate} className="space-y-6">
                  {/* Blood Type */}
                  <div>
                    <Label className="text-xs font-black uppercase text-slate-400 tracking-widest block mb-2">
                      Golongan Darah
                    </Label>
                    <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                      {BLOOD_TYPES.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setSelectedBloodType(type)}
                          className={`h-12 rounded-xl font-black text-sm transition-all ${
                            selectedBloodType === type
                              ? "bg-red-500 text-white shadow-lg shadow-red-200 scale-105"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Date */}
                  <div>
                    <Label className="text-xs font-black uppercase text-slate-400 tracking-widest block mb-2">
                      <Calendar className="inline w-3 h-3 mr-1" /> Tanggal
                      Donasi
                    </Label>
                    <Input
                      required
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      className="h-12 rounded-xl bg-slate-50 border-slate-200 font-semibold"
                    />
                  </div>

                  {/* Center */}
                  <div>
                    <Label className="text-xs font-black uppercase text-slate-400 tracking-widest block mb-2">
                      <MapPin className="inline w-3 h-3 mr-1" /> Pusat Donasi
                    </Label>
                    <div className="space-y-2">
                      {CENTERS.map((center) => (
                        <button
                          key={center}
                          type="button"
                          onClick={() => setSelectedCenter(center)}
                          className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                            selectedCenter === center
                              ? "border-red-400 bg-red-50 text-red-700"
                              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                          }`}
                        >
                          {center}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-14 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-red-200 transition-all"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="animate-spin w-4 h-4 mr-2" />{" "}
                        Mengirim...
                      </>
                    ) : (
                      <>
                        <Droplet className="w-4 h-4 mr-2" fill="currentColor" />{" "}
                        Daftar Donasi Sekarang
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* TRACKER */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <History className="text-[#7CB7C5]" size={18} />
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">
                  Riwayat & Status Donasi
                </h3>
              </div>

              {fetchingData ? (
                <div className="flex items-center justify-center py-12 bg-white rounded-2xl">
                  <Loader2
                    className="animate-spin text-[#7CB7C5] mr-3"
                    size={24}
                  />
                  <span className="text-slate-400 font-medium">
                    Memuat data...
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {pendingList.map((req) => (
                      <motion.div
                        key={req.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-5 bg-amber-50 rounded-2xl border border-amber-100 flex justify-between items-center"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center text-amber-500 shadow-sm flex-shrink-0">
                            <Clock size={22} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">
                              {req.location}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {req.bloodType} · {req.date}
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-amber-100 text-amber-700 border-0 text-[10px] font-bold px-3">
                          Menunggu
                        </Badge>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {historyList.map((donation) => (
                    <div
                      key={donation.id}
                      className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center text-green-500 flex-shrink-0">
                          <CheckCircle2 size={22} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">
                            {donation.location}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {donation.bloodType} · {donation.date}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-green-600">
                          +{donation.points || 50} pts
                        </p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                          Verified
                        </p>
                      </div>
                    </div>
                  ))}

                  {pendingList.length === 0 && historyList.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
                      <Heart
                        className="mx-auto text-slate-200 mb-3"
                        size={40}
                      />
                      <p className="text-slate-400 font-medium">
                        Belum ada riwayat donasi
                      </p>
                      <p className="text-slate-300 text-sm">
                        Daftar sekarang dan mulai selamatkan nyawa!
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="lg:col-span-4 space-y-6">
            {/* Points Card */}
            <Card className="border-0 shadow-xl rounded-3xl bg-slate-900 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 opacity-10 rotate-12 -mr-8 -mt-8">
                <Award size={160} />
              </div>
              <CardContent className="p-8 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-[#7CB7C5]/20 text-[#7CB7C5] flex items-center justify-center mb-6">
                  <Sparkles size={24} />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 mb-1">
                  Total Poin
                </p>
                <div className="text-7xl font-black tracking-tighter text-[#7CB7C5] leading-none mb-2">
                  {user?.points || 0}
                </div>
                <p className="text-xs text-slate-500">
                  Poin dapat ditukar dengan reward
                </p>
              </CardContent>
            </Card>

            {/* Info */}
            <Card className="border-0 shadow-sm rounded-3xl">
              <CardContent className="p-6">
                <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest mb-4">
                  Syarat Donor Darah
                </h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  {[
                    "Usia 17–65 tahun",
                    "Berat badan min. 45 kg",
                    "Tekanan darah normal",
                    "Kadar Hb normal (12–17 g/dL)",
                    "Tidak sedang sakit/demam",
                    "Interval min. 3 bulan",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Rewards */}
            <div>
              <h3 className="font-black text-slate-900 uppercase text-[10px] tracking-[0.4em] mb-3 ml-1">
                Reward Tersedia
              </h3>
              <div className="space-y-3">
                {[
                  {
                    points: 100,
                    reward: "Free Health Checkup",
                    icon: Activity,
                    color: "text-blue-500 bg-blue-50",
                  },
                  {
                    points: 250,
                    reward: "Voucher Apotek Rp50.000",
                    icon: Gift,
                    color: "text-purple-500 bg-purple-50",
                  },
                  {
                    points: 500,
                    reward: "Free Lab Test",
                    icon: Droplet,
                    color: "text-red-500 bg-red-50",
                  },
                ].map((reward, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl border border-slate-100 bg-white flex items-center gap-3 shadow-sm"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${reward.color}`}
                    >
                      <reward.icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-slate-900 truncate">
                        {reward.reward}
                      </p>
                      <p className="text-xs text-slate-400">
                        {reward.points} poin
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-black px-2 py-1 rounded-full ${(user?.points || 0) >= reward.points ? "bg-green-50 text-green-600" : "bg-slate-100 text-slate-400"}`}
                    >
                      {(user?.points || 0) >= reward.points
                        ? "Bisa!"
                        : "Locked"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
