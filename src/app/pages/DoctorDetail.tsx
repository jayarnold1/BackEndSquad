import { useParams, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import {
  Star,
  MapPin,
  Calendar,
  Award,
  GraduationCap,
  Users,
  ChevronLeft,
  MessageCircle,
  ShieldCheck,
  Clock,
  Sun,
  Moon,
  Globe,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  experience: string;
  locations: { am: string; pm: string };
  image: string;
  available: boolean;
  education: string[];
  certifications: string[];
  languages: string[];
  about: string;
}

interface Review {
  name: string;
  rating: number;
  comment: string;
  date: string;
}

const API_BASE = "https://api.medicares.site/api";

export default function DoctorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch doctor data from API
  useEffect(() => {
    const fetchDoctor = async () => {
      setLoading(true);
      setError(null);
      try {
        // Ambil token dari localStorage (sesuaikan dengan auth Anda)
        const token = localStorage.getItem("token");
        const response = await fetch(`${API_BASE}/doctors/${id}`, {
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setDoctor(data);
        // Jika response juga menyertakan reviews, bisa diset di sini
        if (data.reviews && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        } else {
          // Fallback dummy reviews jika API belum menyediakan
          setReviews([
            {
              name: "Ahmad Faisal",
              rating: 5,
              comment:
                "Sangat profesional dan menjelaskan diagnosa dengan sangat detail. Gedung A sangat nyaman.",
              date: "Apr 20, 2026",
            },
            {
              name: "Siti Aminah",
              rating: 5,
              comment:
                "Dr. Sarah sangat ramah. Penanganan di sesi sore (Bldg C) juga sangat cepat.",
              date: "Mar 15, 2026",
            },
          ]);
        }
      } catch (err: any) {
        console.error("Fetch doctor error:", err);
        setError(err.message || "Failed to load doctor data");
        toast.error("Could not load doctor details");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchDoctor();
    } else {
      setError("Invalid doctor ID");
      setLoading(false);
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-[#7CB7C5] mx-auto" />
          <p className="text-slate-500 font-medium">
            Loading doctor profile...
          </p>
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center max-w-md px-6">
          <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-2">
            Doctor Not Found
          </h2>
          <p className="text-slate-500 mb-6">
            {error || "The doctor you are looking for does not exist."}
          </p>
          <Button
            onClick={() => navigate("/doctors")}
            className="bg-[#7CB7C5] hover:bg-[#6AA6B4]"
          >
            Back to Directory
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 selection:bg-[#7CB7C5] selection:text-white">
      {/* --- PREMIUM HEADER SECTION --- */}
      <div className="bg-white border-b border-slate-200 pt-12 pb-24 px-4 mb-[-6rem]">
        <div className="max-w-6xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => navigate("/doctors")}
            className="p-0 h-auto text-slate-400 hover:text-[#7CB7C5] hover:bg-transparent gap-2 font-black mb-10 transition-colors uppercase text-[10px] tracking-widest"
          >
            <ChevronLeft size={16} strokeWidth={3} /> Back to Directory
          </Button>

          <div className="flex flex-col md:flex-row gap-12 items-start md:items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative shrink-0"
            >
              <div className="absolute -inset-4 bg-[#7CB7C5]/10 rounded-[3rem] blur-2xl" />
              <img
                src={doctor.image}
                alt={doctor.name}
                className="w-48 h-48 md:w-64 md:h-64 rounded-[3rem] object-cover border-8 border-white shadow-2xl relative z-10"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://placehold.co/400x400?text=Doctor";
                }}
              />
              <div className="absolute -bottom-4 -right-4 bg-white p-4 rounded-2xl shadow-xl z-20 border border-slate-50">
                <ShieldCheck
                  className="text-[#7CB7C5] w-8 h-8"
                  strokeWidth={2.5}
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6 text-center md:text-left"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#7CB7C5]/10 text-[#7CB7C5] text-[10px] font-black uppercase tracking-[0.25em]">
                Verified Specialist
              </div>
              <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none">
                {doctor.name}
              </h1>
              <div className="flex flex-wrap justify-center md:justify-start items-center gap-6">
                <p className="text-2xl font-bold text-slate-400">
                  {doctor.specialty}
                </p>
                <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-2xl border border-amber-100 shadow-sm">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <span className="text-lg font-black text-amber-700">
                    {doctor.rating}
                  </span>
                  <span className="text-xs text-slate-400">
                    ({doctor.reviews} reviews)
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* --- MAIN INFO (LEFT) --- */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="border-none shadow-xl rounded-[3.5rem] overflow-hidden bg-white">
              <CardContent className="p-12">
                <Tabs defaultValue="about" className="space-y-12">
                  <TabsList className="bg-slate-100 p-1.5 rounded-2xl h-auto border-none shadow-inner inline-flex">
                    {["about", "reviews", "schedule"].map((tab) => (
                      <TabsTrigger
                        key={tab}
                        value={tab}
                        className="px-10 py-3.5 rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-[#7CB7C5] data-[state=active]:shadow-md transition-all"
                      >
                        {tab}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  <AnimatePresence mode="wait">
                    {/* TAB: ABOUT */}
                    <TabsContent
                      value="about"
                      className="mt-0 outline-none focus:ring-0"
                    >
                      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <p className="text-slate-600 text-xl leading-relaxed font-medium italic">
                          "{doctor.about}"
                        </p>

                        <div className="grid md:grid-cols-2 gap-10 pt-10 border-t border-slate-50">
                          <div className="space-y-6">
                            <h3 className="font-black text-slate-900 flex items-center gap-3">
                              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-500">
                                <GraduationCap size={20} />
                              </div>
                              Education
                            </h3>
                            <ul className="space-y-4">
                              {doctor.education.map((edu, i) => (
                                <li
                                  key={i}
                                  className="text-slate-500 text-sm font-bold flex gap-3 items-start"
                                >
                                  <CheckCircle2
                                    size={16}
                                    className="text-[#7CB7C5] mt-0.5 shrink-0"
                                  />{" "}
                                  {edu}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-6">
                            <h3 className="font-black text-slate-900 flex items-center gap-3">
                              <div className="p-2.5 rounded-xl bg-amber-50 text-amber-500">
                                <Award size={20} />
                              </div>
                              Certifications
                            </h3>
                            <ul className="space-y-4">
                              {doctor.certifications.map((cert, i) => (
                                <li
                                  key={i}
                                  className="text-slate-500 text-sm font-bold flex gap-3 items-start"
                                >
                                  <CheckCircle2
                                    size={16}
                                    className="text-amber-400 mt-0.5 shrink-0"
                                  />{" "}
                                  {cert}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Languages */}
                        <div className="border-t border-slate-50 pt-8">
                          <h3 className="font-black text-slate-900 flex items-center gap-3 mb-4">
                            <Globe size={20} className="text-[#7CB7C5]" />
                            Languages Spoken
                          </h3>
                          <div className="flex flex-wrap gap-3">
                            {doctor.languages.map((lang, i) => (
                              <Badge
                                key={i}
                                variant="outline"
                                className="bg-slate-50 border-slate-200 text-slate-700 rounded-full px-4 py-2 text-xs font-bold"
                              >
                                {lang}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    {/* TAB: REVIEWS */}
                    <TabsContent value="reviews" className="mt-0 outline-none">
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {reviews.length === 0 ? (
                          <p className="text-slate-500 text-center py-12">
                            No reviews yet. Be the first to review!
                          </p>
                        ) : (
                          reviews.map((review, i) => (
                            <div
                              key={i}
                              className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100"
                            >
                              <div className="flex justify-between items-start mb-6">
                                <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center font-black text-[#7CB7C5] border border-slate-100">
                                    {review.name[0]}
                                  </div>
                                  <div>
                                    <p className="font-black text-slate-900 tracking-tight text-lg">
                                      {review.name}
                                    </p>
                                    <div className="flex gap-0.5 mt-1">
                                      {[...Array(5)].map((_, j) => (
                                        <Star
                                          key={j}
                                          size={14}
                                          className={
                                            j < review.rating
                                              ? "fill-amber-400 text-amber-400"
                                              : "text-slate-200"
                                          }
                                        />
                                      ))}
                                    </div>
                                  </div>
                                </div>
                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                  {review.date}
                                </span>
                              </div>
                              <p className="text-slate-600 font-medium italic text-lg leading-relaxed">
                                "{review.comment}"
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </TabsContent>

                    {/* TAB: SCHEDULE (DUAL-SHIFT KONSISTEN) */}
                    <TabsContent value="schedule" className="mt-0 outline-none">
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="p-6 rounded-[2rem] bg-blue-50/50 border border-blue-100/50">
                            <Sun className="text-blue-500 mb-4" size={32} />
                            <h4 className="font-black text-slate-900 mb-2">
                              Morning Session
                            </h4>
                            <p className="text-sm font-bold text-slate-500 mb-1">
                              08:00 AM - 11:30 AM
                            </p>
                            <p className="text-xs font-black text-[#7CB7C5] uppercase tracking-widest">
                              {doctor.locations.am}
                            </p>
                          </div>
                          <div className="p-6 rounded-[2rem] bg-indigo-50/50 border border-indigo-100/50">
                            <Moon className="text-indigo-500 mb-4" size={32} />
                            <h4 className="font-black text-slate-900 mb-2">
                              Afternoon Session
                            </h4>
                            <p className="text-sm font-bold text-slate-500 mb-1">
                              01:00 PM - 04:30 PM
                            </p>
                            <p className="text-xs font-black text-[#7CB7C5] uppercase tracking-widest">
                              {doctor.locations.pm}
                            </p>
                          </div>
                        </div>
                        <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white">
                          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#7CB7C5] mb-2">
                            Notice
                          </p>
                          <p className="text-sm text-slate-400 italic font-medium">
                            Please arrive 15 minutes before your scheduled
                            appointment time for the administration process.
                          </p>
                        </div>
                      </div>
                    </TabsContent>
                  </AnimatePresence>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* --- SIDEBAR (RIGHT) --- */}
          <div className="space-y-8">
            <Card className="border-none shadow-2xl rounded-[3rem] bg-slate-950 text-white overflow-hidden p-2">
              <CardContent className="p-10 space-y-8">
                <div className="space-y-3">
                  <Badge className="bg-[#7CB7C5]/20 text-[#7CB7C5] border-none px-3 font-black text-[10px]">
                    APPOINTMENT
                  </Badge>
                  <h3 className="text-3xl font-black tracking-tight">
                    Ready to book?
                  </h3>
                  <p className="text-slate-400 text-sm font-medium leading-relaxed">
                    Secure your slot now and receive priority medical
                    consultation.
                  </p>
                </div>
                <div className="space-y-4">
                  <Button
                    onClick={() => navigate("/appointments")}
                    className="w-full h-20 rounded-[1.5rem] bg-[#7CB7C5] hover:bg-white hover:text-[#7CB7C5] text-white font-black text-sm uppercase tracking-[0.2em] transition-all shadow-xl shadow-[#7CB7C5]/20 active:scale-95"
                  >
                    <Calendar className="w-5 h-5 mr-3 stroke-[3]" /> Book
                    Appointment
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full h-14 text-slate-500 hover:text-white hover:bg-white/5 font-black text-xs uppercase tracking-widest rounded-xl transition-all"
                    onClick={() => navigate("/customer-service")}
                  >
                    <MessageCircle className="w-4 h-4 mr-3" /> Contact Staff
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl rounded-[3rem] bg-white overflow-hidden">
              <CardContent className="p-10">
                <h3 className="font-black text-slate-900 uppercase text-[10px] tracking-[0.3em] mb-10">
                  Doctor Stats
                </h3>
                <div className="space-y-10">
                  {[
                    {
                      label: "Patients Treated",
                      val: "2,500+",
                      icon: Users,
                      color: "text-blue-500",
                      bg: "bg-blue-50",
                    },
                    {
                      label: "Average Rating",
                      val: `${doctor.rating} / 5.0`,
                      icon: Star,
                      color: "text-amber-500",
                      bg: "bg-amber-50",
                    },
                    {
                      label: "Experience",
                      val: doctor.experience,
                      icon: Award,
                      color: "text-emerald-500",
                      bg: "bg-emerald-50",
                    },
                  ].map((stat, i) => (
                    <div key={i} className="flex items-center gap-6">
                      <div
                        className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0 shadow-sm`}
                      >
                        <stat.icon size={26} strokeWidth={2.5} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none mb-2">
                          {stat.label}
                        </p>
                        <p className="text-2xl font-black text-slate-900 tracking-tighter">
                          {stat.val}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
