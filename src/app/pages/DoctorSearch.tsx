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
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { publicApi } from "../../Services/api";
import { toast } from "sonner";
import { useLanguage } from "../context/LanguageContext"; // <-- import

const FALLBACK_DOCTORS = [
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
  {
    id: "doc-005",
    name: "Dr. Rina Kusuma",
    specialty: "Dermatology",
    rating: 4.8,
    reviews: 88,
    experience: "8 years",
    locations: { am: "Bldg C, Floor 2, Rm 210", pm: "Bldg F, Floor 1, Rm 101" },
    image: "https://images.unsplash.com/photo-1638202993928-7267aad84c31?w=800",
    available: true,
  },
  {
    id: "doc-006",
    name: "Dr. Budi Santoso",
    specialty: "General Practice",
    rating: 4.6,
    reviews: 312,
    experience: "20 years",
    locations: { am: "Bldg A, Floor 1, Rm 101", pm: "Bldg A, Floor 1, Rm 101" },
    image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=800",
    available: true,
  },
];

// Mapping specialty ke kunci terjemahan
const specialtyKeys: Record<string, string> = {
  Cardiology: "doctorSearch.cardiology",
  Neurology: "doctorSearch.neurology",
  Pediatrics: "doctorSearch.pediatrics",
  Orthopedics: "doctorSearch.orthopedics",
  Dermatology: "doctorSearch.dermatology",
  "General Practice": "doctorSearch.generalPractice",
};

// Daftar spesialisasi untuk dropdown (dengan terjemahan)
const SPECIALTIES = [
  "All",
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Orthopedics",
  "Dermatology",
  "General Practice",
];

export default function DoctorSearch() {
  const navigate = useNavigate();
  const { t } = useLanguage(); // <-- ambil fungsi t
  const [searchQuery, setSearchQuery] = useState("");
  const [specialty, setSpecialty] = useState("all");
  const [doctors, setDoctors] = useState<any[]>(FALLBACK_DOCTORS);
  const [loading, setLoading] = useState(true);
  const [availableFilter, setAvailableFilter] = useState<"all" | "available">(
    "all",
  );

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await publicApi.getDoctors();
        if (
          res.success &&
          res.data &&
          Array.isArray(res.data) &&
          res.data.length > 0
        ) {
          setDoctors(res.data);
        }
      } catch {
        // gunakan fallback data
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  // Helper untuk menerjemahkan spesialisasi
  const getSpecialtyLabel = (spec: string) => {
    const key = specialtyKeys[spec];
    return key ? t(key) : spec;
  };

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch =
      doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doctor.specialty || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      (doctor.specialization || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    const docSpecialty = doctor.specialty || doctor.specialization || "";
    const matchesSpecialty =
      specialty === "all" ||
      docSpecialty.toLowerCase() === specialty.toLowerCase();
    const matchesAvail =
      availableFilter === "all" || doctor.available !== false;
    return matchesSearch && matchesSpecialty && matchesAvail;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 selection:bg-[#7CB7C5] selection:text-white">
      {/* HEADER */}
      <div className="bg-white border-b border-slate-200 pt-16 pb-20 px-4 mb-[-5rem]">
        <div className="max-w-6xl mx-auto space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="text-[#7CB7C5] font-black text-[10px] tracking-[0.3em] uppercase mb-4 block underline decoration-2 underline-offset-8 italic">
              {t("doctorSearch.verified")}
            </span>
            <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter leading-tight">
              {t("doctorSearch.title1")}{" "}
              <span className="text-[#7CB7C5]">{t("doctorSearch.title2")}</span>
            </h1>
            <p className="text-slate-500 font-medium max-w-2xl mt-4 italic">
              "{t("doctorSearch.subtitle")}"
            </p>
          </motion.div>
        </div>
      </div>

      {/* FILTER */}
      <div className="max-w-6xl mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-[2rem] p-5 shadow-xl shadow-slate-100 border border-slate-100 flex flex-col md:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder={t("doctorSearch.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 rounded-xl border-slate-200 bg-slate-50 font-medium"
            />
          </div>
          <Select value={specialty} onValueChange={setSpecialty}>
            <SelectTrigger className="h-12 w-full md:w-52 rounded-xl border-slate-200 bg-slate-50 font-medium">
              <SelectValue placeholder={t("doctorSearch.allDepartments")} />
            </SelectTrigger>
            <SelectContent>
              {SPECIALTIES.map((s) => (
                <SelectItem key={s} value={s === "All" ? "all" : s.toLowerCase()}>
                  {s === "All" ? t("doctorSearch.allDepartments") : getSpecialtyLabel(s)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button
              variant={availableFilter === "all" ? "default" : "outline"}
              onClick={() => setAvailableFilter("all")}
              className={`h-12 rounded-xl px-5 font-bold text-sm ${availableFilter === "all" ? "bg-[#7CB7C5]" : ""}`}
            >
              {t("doctorSearch.all")}
            </Button>
            <Button
              variant={availableFilter === "available" ? "default" : "outline"}
              onClick={() => setAvailableFilter("available")}
              className={`h-12 rounded-xl px-5 font-bold text-sm ${availableFilter === "available" ? "bg-green-500" : ""}`}
            >
              {t("doctorSearch.availableFilter")}
            </Button>
          </div>
        </motion.div>
      </div>

      {/* DOCTOR LIST */}
      <div className="max-w-6xl mx-auto px-4 mt-10">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#7CB7C5] animate-spin mr-3" />
            <span className="text-slate-500 font-medium">
              {t("doctorSearch.loading")}
            </span>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="text-center py-20">
            <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-700">
              {t("doctorSearch.noResults")}
            </h3>
            <p className="text-slate-400 mt-2">
              {t("doctorSearch.tryDifferent")}
            </p>
            <Button
              onClick={() => {
                setSearchQuery("");
                setSpecialty("all");
              }}
              variant="outline"
              className="mt-4"
            >
              {t("doctorSearch.resetFilters")}
            </Button>
          </div>
        ) : (
          <AnimatePresence>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredDoctors.map((doctor, i) => (
                <motion.div
                  key={doctor.id || i}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card
                    onClick={() => navigate(`/doctors/${doctor.id}`)}
                    className="group cursor-pointer border border-slate-100 rounded-[2rem] shadow-sm hover:shadow-xl hover:border-[#7CB7C5]/30 transition-all duration-300 overflow-hidden"
                  >
                    <CardContent className="p-6 flex gap-5">
                      <div className="relative flex-shrink-0">
                        <img
                          src={
                            doctor.image ||
                            doctor.profileImage ||
                            `https://i.pravatar.cc/200?u=${doctor.id}`
                          }
                          className="w-24 h-24 rounded-2xl object-cover group-hover:scale-105 transition-transform"
                          alt={doctor.name}
                        />
                        <div
                          className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white ${doctor.available !== false ? "bg-green-400" : "bg-slate-300"}`}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-black text-slate-900 text-lg leading-tight">
                              {doctor.name}
                            </h3>
                            <p className="text-[#7CB7C5] font-bold text-sm">
                              {getSpecialtyLabel(doctor.specialty || doctor.specialization)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 bg-yellow-50 px-2.5 py-1 rounded-full flex-shrink-0">
                            <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                            <span className="font-black text-slate-800 text-sm">
                              {(doctor.rating || 4.5).toFixed(1)}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Award className="w-3 h-3 text-[#7CB7C5]" />
                            {doctor.experience || "N/A"}
                          </span>
                          <span className="flex items-center gap-1 text-slate-400">
                            ({doctor.reviews || 0} {t("doctorSearch.reviews")})
                          </span>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <div className="bg-blue-50 rounded-xl p-2">
                            <div className="flex items-center gap-1 mb-0.5">
                              <Sun className="w-3 h-3 text-blue-500" />
                              <span className="text-[9px] font-black uppercase text-blue-500">
                                {t("doctorSearch.morning")}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-600 font-medium">
                              {doctor.locations?.am ||
                                doctor.location ||
                                t("doctorSearch.seeSchedule")}
                            </p>
                          </div>
                          <div className="bg-purple-50 rounded-xl p-2">
                            <div className="flex items-center gap-1 mb-0.5">
                              <Moon className="w-3 h-3 text-purple-500" />
                              <span className="text-[9px] font-black uppercase text-purple-500">
                                {t("doctorSearch.afternoon")}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-600 font-medium">
                              {doctor.locations?.pm ||
                                doctor.location ||
                                t("doctorSearch.seeSchedule")}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded-full ${doctor.available !== false ? "bg-green-50 text-green-600" : "bg-slate-50 text-slate-400"}`}
                          >
                            {doctor.available !== false
                              ? `● ${t("doctorSearch.available")}`
                              : `○ ${t("doctorSearch.unavailable")}`}
                          </span>
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/appointments?doctor=${doctor.id}`);
                            }}
                            className="bg-[#7CB7C5] hover:bg-[#6AA6B4] rounded-xl text-xs h-8 px-4 font-bold gap-1"
                          >
                            <Calendar className="w-3 h-3" /> {t("doctorSearch.book")}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}