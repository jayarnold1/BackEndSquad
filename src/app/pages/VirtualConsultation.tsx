import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Search,
  Star,
  MapPin,
  Calendar,
  Award,
  ChevronRight,
  UserCheck,
  Sun,
  Moon,
  MessageCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { publicApi } from "../../Services/api";
import { useLanguage } from "../context/LanguageContext"; // <-- import useLanguage

// Data dokter (sama dengan di DoctorSearch)
const doctors = [
  {
    id: "doc-001",
    name: "Dr. Sarah Johnson",
    specialty: "Cardiology",
    rating: 4.9,
    reviews: 127,
    experience: "15 years",
    locations: { am: "Bldg A, Floor 3, Rm 301", pm: "Bldg C, Floor 1, Rm 105" },
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800",
    available: true,
  },
  {
    id: "doc-002",
    name: "Dr. Michael Chen",
    specialty: "Neurology",
    rating: 4.8,
    reviews: 98,
    experience: "12 years",
    locations: { am: "Bldg B, Floor 2, Rm 212", pm: "Bldg D, Floor 4, Rm 408" },
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=800",
    available: true,
  },
  {
    id: "doc-003",
    name: "Dr. Emily Davis",
    specialty: "Pediatrics",
    rating: 4.7,
    reviews: 156,
    experience: "10 years",
    locations: { am: "Bldg E, Floor 1, Rm 110", pm: "Bldg A, Floor 2, Rm 202" },
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=800",
    available: false,
  },
  {
    id: "doc-004",
    name: "Dr. James Wilson",
    specialty: "Orthopedics",
    rating: 4.9,
    reviews: 203,
    experience: "18 years",
    locations: { am: "Bldg G, Floor 1, Rm 009", pm: "Bldg B, Floor 3, Rm 315" },
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800",
    available: true,
  },
];

// Map specialty key ke kunci terjemahan
const specialtyKeys: Record<string, string> = {
  Cardiology: "doctorSearch.cardiology",
  Neurology: "doctorSearch.neurology",
  Pediatrics: "doctorSearch.pediatrics",
  Orthopedics: "doctorSearch.orthopedics",
};

export default function VirtualConsultation() {
  const navigate = useNavigate();
  const { t } = useLanguage(); // <-- ambil fungsi t
  const [searchQuery, setSearchQuery] = useState("");
  const [specialty, setSpecialty] = useState("all");

  // Daftar spesialisasi yang akan ditampilkan di dropdown
  const specialties = [
    "all",
    "Cardiology",
    "Neurology",
    "Pediatrics",
    "Orthopedics",
  ];

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch =
      doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecialty =
      specialty === "all" ||
      doctor.specialty.toLowerCase() === specialty.toLowerCase();
    return matchesSearch && matchesSpecialty;
  });

  // Helper untuk menerjemahkan spesialisasi
  const getSpecialtyLabel = (spec: string) => {
    const key = specialtyKeys[spec];
    return key ? t(key) : spec;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 pt-16 pb-20 px-4 mb-[-5rem]">
        <div className="max-w-6xl mx-auto space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="text-[#7CB7C5] font-black text-[10px] tracking-[0.3em] uppercase mb-4 block">
              {t("virtual.consultation.badge")}
            </span>
            <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter leading-tight">
              {t("virtual.consultation.title")}
            </h1>
            <p className="text-slate-500 font-medium max-w-2xl mt-4 italic">
              "{t("virtual.consultation.subtitle")}"
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-24">
        {/* Search & Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-none shadow-[0_20px_50px_rgba(0,0,0,0.06)] rounded-[2.5rem] overflow-hidden bg-white mb-12">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="relative flex-1">
                  <Search
                    className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
                    size={20}
                  />
                  <Input
                    placeholder={t("virtual.consultation.searchPlaceholder")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-16 pl-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white transition-all font-medium text-lg"
                  />
                </div>
                <Select value={specialty} onValueChange={setSpecialty}>
                  <SelectTrigger className="h-16 md:w-72 rounded-2xl border-slate-100 bg-slate-50 font-black text-slate-700 text-xs tracking-widest uppercase">
                    <SelectValue placeholder={t("virtual.consultation.allDepartments")} />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {specialties.map((spec) => (
                      <SelectItem
                        key={spec}
                        value={spec}
                        className="rounded-xl py-4 font-bold"
                      >
                        {spec === "all"
                          ? t("virtual.consultation.allDepartments")
                          : getSpecialtyLabel(spec)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Doctors Grid */}
        <div className="space-y-8">
          <AnimatePresence>
            {filteredDoctors.map((doctor, idx) => (
              <motion.div
                key={doctor.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="group"
              >
                <Card
                  className="border-none shadow-sm hover:shadow-2xl transition-all duration-500 rounded-[3.5rem] overflow-hidden bg-white cursor-pointer"
                  onClick={() => navigate(`/consultation/${doctor.id}`)}
                >
                  <CardContent className="p-0">
                    <div className="flex flex-col md:flex-row">
                      {/* Image */}
                      <div className="relative w-full md:w-[350px] h-[350px] shrink-0 overflow-hidden bg-slate-100">
                        <img
                          src={doctor.image}
                          alt={doctor.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 grayscale-[0.2] group-hover:grayscale-0"
                        />
                        {!doctor.available && (
                          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[4px] flex items-center justify-center">
                            <span className="bg-white/10 backdrop-blur-md text-white px-8 py-3 rounded-full font-black text-[10px] uppercase tracking-[0.2em] border border-white/20">
                              {t("virtual.consultation.offline")}
                            </span>
                          </div>
                        )}
                      </div>
                      {/* Doctor Info */}
                      <div className="flex-1 p-10 flex flex-col justify-between bg-white">
                        <div className="space-y-8">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <span className="text-[10px] font-black text-[#7CB7C5] uppercase tracking-[0.4em] block">
                                {getSpecialtyLabel(doctor.specialty)} {t("virtual.consultation.department")}
                              </span>
                              <h3 className="text-4xl font-black text-slate-900 tracking-tighter group-hover:text-[#7CB7C5] transition-colors">
                                {doctor.name}
                              </h3>
                            </div>
                            <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-2xl border border-amber-100 shadow-sm">
                              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                              <span className="text-sm font-black text-amber-700">
                                {doctor.rating}
                              </span>
                            </div>
                          </div>
                          {/* Session Info */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex items-center gap-4 p-5 rounded-3xl bg-blue-50/50 border border-blue-100/50 group-hover:bg-white group-hover:shadow-lg transition-all">
                              <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-blue-500 shrink-0">
                                <Sun size={24} />
                              </div>
                              <div className="flex flex-col overflow-hidden">
                                <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">
                                  {t("virtual.consultation.morning")}
                                </span>
                                <span className="text-sm font-black text-slate-700 truncate">
                                  {doctor.locations.am}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 p-5 rounded-3xl bg-indigo-50/50 border border-indigo-100/50 group-hover:bg-white group-hover:shadow-lg transition-all">
                              <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-indigo-500 shrink-0">
                                <Moon size={24} />
                              </div>
                              <div className="flex flex-col overflow-hidden">
                                <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">
                                  {t("virtual.consultation.afternoon")}
                                </span>
                                <span className="text-sm font-black text-slate-700 truncate">
                                  {doctor.locations.pm}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-6 pt-4 border-t border-slate-50">
                            <div className="flex items-center gap-2">
                              <Award size={18} className="text-[#7CB7C5]" />
                              <span className="text-xs font-black uppercase tracking-widest text-slate-400">
                                {doctor.experience} {t("virtual.consultation.experience")}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <UserCheck size={18} className="text-[#7CB7C5]" />
                              <span className="text-xs font-black uppercase tracking-widest text-slate-400">
                                {doctor.reviews} {t("virtual.consultation.consultations")}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-8 flex justify-end">
                          <Button className="h-16 rounded-[1.5rem] bg-[#7CB7C5] hover:bg-slate-950 text-white font-black text-xs uppercase tracking-widest px-12 shadow-xl shadow-[#7CB7C5]/20 transition-all transform active:scale-95">
                            <MessageCircle className="w-5 h-5 mr-3" /> {t("virtual.consultation.start")}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}