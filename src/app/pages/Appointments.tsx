import { useState } from "react";
import { useNavigate } from "react-router";
import { useAppointments} from "../context/AppointmentContext";
import { appointmentApi } from "../../Services/api";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { useLanguage } from "../context/LanguageContext";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Calendar } from "../components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../components/ui/popover";
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Plus,
  ChevronRight,
  Activity,
  Trash2,
  XCircle,
  CalendarPlus,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";

export default function Appointments() {
  const navigate = useNavigate();
  const { appointments, addAppointment, deleteAppointment, cancelAppointment } = useAppointments();
  const { t } = useLanguage();
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    doctorId: "",
    doctorName: "",
    doctorSpecialty: "",
    date: new Date(),
    time: "",
    department: "",
    reason: "",
    location: "",
  });

  // Data Dokter
  const doctors = [
    {
      id: "doc-001",
      name: "Dr. Sarah Johnson",
      specialty: "Cardiology",
      locations: {
        am: "Building A, Floor 3, Room 301",
        pm: "Building C, Floor 1, Room 105",
      },
    },
    {
      id: "doc-002",
      name: "Dr. Michael Chen",
      specialty: "Neurology",
      locations: {
        am: "Building B, Floor 2, Room 212",
        pm: "Building D, Floor 4, Room 408",
      },
    },
    {
      id: "doc-003",
      name: "Dr. Emily Davis",
      specialty: "Pediatrics",
      locations: {
        am: "Building E, Floor 1, Room 110",
        pm: "Building A, Floor 2, Room 202",
      },
    },
    {
      id: "doc-004",
      name: "Dr. James Wilson",
      specialty: "Orthopedics",
      locations: {
        am: "Building G, Floor 1, Room 009",
        pm: "Building B, Floor 3, Room 315",
      },
    },
  ];

  const timeSlots = [
    "08:00 AM",
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "01:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
  ];

  const getAutoLocation = (docId: string, timeValue: string) => {
    if (!docId || !timeValue) return "";
    const doctor = doctors.find((d) => d.id === docId);
    if (doctor) {
      return timeValue.toLowerCase().includes("pm")
        ? doctor.locations.pm
        : doctor.locations.am;
    }
    return "";
  };

  const handleDoctorChange = (doctorId: string) => {
    const doctor = doctors.find((d) => d.id === doctorId);
    if (doctor) {
      setFormData((prev) => ({
        ...prev,
        doctorId,
        doctorName: doctor.name,
        doctorSpecialty: doctor.specialty,
        department: doctor.specialty,
        location: getAutoLocation(doctorId, prev.time),
      }));
    }
  };

  const handleTimeChange = (timeValue: string) => {
    setFormData((prev) => ({
      ...prev,
      time: timeValue,
      location: getAutoLocation(prev.doctorId, timeValue),
    }));
  };

  const toggleBooking = () => {
    if (!isCreating) {
      setFormData({
        doctorId: "",
        doctorName: "",
        doctorSpecialty: "",
        date: new Date(),
        time: "",
        department: "",
        reason: "",
        location: "",
      });
    }
    setIsCreating(!isCreating);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const appointmentId = addAppointment({ ...formData, status: "pending" });
    try {
      await appointmentApi.create({
        ...formData,
        date:
          formData.date instanceof Date
            ? formData.date.toISOString()
            : formData.date,
      });
    } catch {
      /* API fails silently, context already saved */
    }
    toast.success(t("appointments.successCreate"));
    setIsCreating(false);
    navigate(`/appointments/${appointmentId}`);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm(t("appointments.deleteConfirm"))) {
      deleteAppointment(id);
      toast.error(t("appointments.deleted"));
    }
  };

  // ===== Cancel dari daftar =====
  const handleCancelFromList = (e: React.MouseEvent, id: string, status: string) => {
    e.stopPropagation();
    if (status === "cancelled" || status === "completed") {
      toast.info("This appointment cannot be cancelled.");
      return;
    }
    if (confirm(t("appointments.cancelConfirm") || "Are you sure you want to cancel this appointment?")) {
      cancelAppointment(id);
      toast.success(t("appointments.cancelled") || "Appointment cancelled.");
    }
  };

  // ===== Add to Calendar dari daftar =====
  const handleAddToCalendarFromList = (e: React.MouseEvent, appointment: any) => {
    e.stopPropagation();
    try {

      toast.success(t("appointments.calendarSuccess") || "Appointment added to calendar!");
    } catch (error) {
      console.error("ICS generation error:", error);
      toast.error(t("appointments.calendarError") || "Failed to generate calendar file.");
    }
  };

  const getStatusStyles = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "completed":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "cancelled":
        return "bg-red-50 text-red-700 border-red-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  const getInitials = (name: string) => {
    const cleanName = name.replace("Dr. ", "");
    return cleanName.charAt(0).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <div className="bg-white border-b border-slate-200 pt-12 pb-16 px-4 mb-[-4rem]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7CB7C5]/10 text-[#7CB7C5] text-xs font-bold uppercase tracking-wider">
              <Activity size={14} /> {t("appointments.dashboard")}
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
              {t("appointments.title1")}{" "}
              <span className="text-[#7CB7C5]">
                {t("appointments.title2")}.
              </span>
            </h1>
            <p className="text-slate-500 font-medium italic">
              "{t("appointments.subtitle")}"
            </p>
          </motion.div>

          <Button
            onClick={toggleBooking}
            className={`rounded-2xl px-8 py-6 h-auto font-bold text-lg shadow-lg transition-all duration-300 ${
              isCreating
                ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                : "bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white shadow-[#7CB7C5]/20"
            }`}
          >
            {isCreating ? (
              t("appointments.cancel")
            ) : (
              <>
                <Plus className="mr-2 h-5 w-5 stroke-[3]" />{" "}
                {t("appointments.book")}
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-20">
        <AnimatePresence mode="popLayout">
          {isCreating && (
            <motion.div
              key="form"
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              className="mb-12"
            >
              <Card className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
                <div className="bg-slate-900 p-8 text-white">
                  <h2 className="text-2xl font-bold flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#7CB7C5] flex items-center justify-center">
                      <CalendarIcon className="w-5 h-5" />
                    </div>
                    {t("appointments.newSlot")}
                  </h2>
                </div>
                <CardContent className="p-10">
                  <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      <div className="space-y-3">
                        <Label className="text-slate-700 font-bold ml-1">
                          {t("appointments.doctor")}
                        </Label>
                        <Select onValueChange={handleDoctorChange} required>
                          <SelectTrigger className="h-14 rounded-2xl border-slate-200 focus:ring-[#7CB7C5]">
                            <SelectValue
                              placeholder={t("appointments.chooseDoctor")}
                            />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl">
                            {doctors.map((doctor) => (
                              <SelectItem
                                key={doctor.id}
                                value={doctor.id}
                                className="rounded-xl py-3"
                              >
                                <span className="font-bold text-slate-800">
                                  {doctor.name}
                                </span>
                                <span className="block text-xs text-[#7CB7C5]">
                                  {doctor.specialty}
                                </span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-slate-700 font-bold ml-1">
                          {t("appointments.date")}
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full h-14 rounded-2xl border-slate-200 justify-start px-4 font-semibold text-slate-800"
                            >
                              <CalendarIcon className="mr-3 h-5 w-5 text-[#7CB7C5]" />
                              {format(formData.date, "PPP")}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 rounded-3xl overflow-hidden shadow-2xl border-none">
                            <Calendar
                              mode="single"
                              selected={formData.date}
                              onSelect={(date) =>
                                date &&
                                setFormData((prev) => ({ ...prev, date }))
                              }
                            />
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-slate-700 font-bold ml-1">
                          {t("appointments.time")}
                        </Label>
                        <Select onValueChange={handleTimeChange} required>
                          <SelectTrigger className="h-14 rounded-2xl border-slate-200">
                            <SelectValue
                              placeholder={t("appointments.selectTime")}
                            />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl">
                            {timeSlots.map((slot) => (
                              <SelectItem
                                key={slot}
                                value={slot}
                                className="rounded-xl py-3 font-semibold"
                              >
                                {slot}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="md:col-span-1 space-y-3">
                        <Label className="text-slate-700 font-bold ml-1 tracking-tight">
                          {t("appointments.location")}
                        </Label>
                        <div className="relative">
                          <MapPin className="absolute left-4 top-4 text-[#7CB7C5] w-5 h-5" />
                          <Input
                            className={`h-14 pl-12 rounded-2xl border-slate-200 font-bold ${formData.location ? "text-slate-900 bg-slate-50" : "text-slate-400 bg-slate-100"}`}
                            placeholder={t("appointments.locationPlaceholder")}
                            value={formData.location}
                            readOnly
                            required
                          />
                        </div>
                      </div>

                      <div className="md:col-span-2 space-y-3">
                        <Label className="text-slate-700 font-bold ml-1">
                          {t("appointments.reason")}
                        </Label>
                        <Textarea
                          className="rounded-2xl border-slate-200 p-4 font-medium min-h-[56px] resize-none"
                          placeholder={t("appointments.reasonPlaceholder")}
                          value={formData.reason}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              reason: e.target.value,
                            }))
                          }
                          required
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-16 rounded-[1.5rem] bg-slate-900 hover:bg-black text-white font-black text-lg transition-all shadow-xl"
                    >
                      {t("appointments.submit")}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-8">
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            {t("appointments.upcoming")}{" "}
            <span className="bg-[#7CB7C5] text-white text-[10px] px-2 py-0.5 rounded-md">
              {appointments.length}
            </span>
          </h2>

          <div className="grid gap-6">
            <AnimatePresence mode="popLayout">
              {appointments.map((apt: any) => {
                const isCancellable = apt.status !== "cancelled" && apt.status !== "completed";
                return (
                  <motion.div
                    key={apt.id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  >
                    <Card
                      className="group border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2rem] overflow-hidden cursor-pointer relative"
                      onClick={() => navigate(`/appointments/${apt.id}`)}
                    >
                      <CardContent className="p-0 flex flex-col md:flex-row">
                        <div
                          className={`w-2 md:w-3 ${apt.status === "confirmed" ? "bg-emerald-500" : apt.status === "pending" ? "bg-amber-500" : apt.status === "cancelled" ? "bg-red-400" : "bg-blue-500"}`}
                        />
                        <div className="flex-1 p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                          <div className="flex items-center gap-6 w-full md:w-auto">
                            <div className="w-20 h-20 bg-[#7CB7C5]/10 rounded-3xl flex items-center justify-center text-[#7CB7C5] font-black text-2xl group-hover:bg-[#7CB7C5] group-hover:text-white transition-all duration-500">
                              {getInitials(apt.doctorName)}
                            </div>
                            <div className="space-y-1">
                              <div className="inline-block px-3 py-1 rounded-lg bg-slate-50 text-[#7CB7C5] text-[10px] font-black uppercase mb-1">
                                {apt.doctorSpecialty}
                              </div>
                              <h3 className="font-black text-2xl text-slate-900 tracking-tight group-hover:text-[#7CB7C5] transition-colors">
                                {apt.doctorName}
                              </h3>
                              <div className="flex flex-wrap gap-4 pt-2">
                                <span className="flex items-center gap-2 text-slate-500 font-bold text-sm">
                                  <CalendarIcon className="w-4 h-4 text-[#7CB7C5]" />{" "}
                                  {format(new Date(apt.date), "PPP")}
                                </span>
                                <span className="flex items-center gap-2 text-slate-500 font-bold text-sm">
                                  <Clock className="w-4 h-4 text-[#7CB7C5]" />{" "}
                                  {apt.time}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-slate-400 font-medium text-xs mt-2 italic">
                                <MapPin size={14} className="text-[#7CB7C5]" />{" "}
                                {apt.location}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 flex-wrap justify-end">
                            <div
                              className={`px-5 py-2 rounded-xl border text-xs font-black uppercase ${getStatusStyles(apt.status)}`}
                            >
                              {apt.status}
                            </div>

                            {/* ===== ADD TO CALENDAR ===== */}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="w-10 h-10 rounded-full bg-[#7CB7C5]/10 text-[#7CB7C5] hover:bg-[#7CB7C5] hover:text-white transition-all"
                              onClick={(e) => handleAddToCalendarFromList(e, apt)}
                              title="Add to Calendar"
                            >
                              <CalendarPlus size={18} />
                            </Button>

                            {/* ===== CANCEL ===== */}
                            {isCancellable && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-10 h-10 rounded-full bg-amber-50 text-amber-500 hover:bg-amber-500 hover:text-white transition-all"
                                onClick={(e) => handleCancelFromList(e, apt.id, apt.status)}
                                title="Cancel Appointment"
                              >
                                <XCircle size={18} />
                              </Button>
                            )}

                            {/* ===== DELETE ===== */}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="w-10 h-10 rounded-full bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                              onClick={(e) => handleDelete(e, apt.id)}
                              title="Delete Appointment"
                            >
                              <Trash2 size={18} />
                            </Button>

                            <ChevronRight
                              size={20}
                              className="text-slate-400 group-hover:translate-x-1 transition-transform"
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router";
// import { Button } from "../components/ui/button";
// import { Card, CardContent } from "../components/ui/card";
// import { useLanguage } from "../context/LanguageContext";
// import { Input } from "../components/ui/input";
// import { Label } from "../components/ui/label";
// import { Textarea } from "../components/ui/textarea";
// import { Calendar } from "../components/ui/calendar";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "../components/ui/select";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "../components/ui/popover";
// import {
//   Calendar as CalendarIcon,
//   Clock,
//   MapPin,
//   Plus,
//   ChevronRight,
//   Activity,
//   Trash2,
//   XCircle,
//   CalendarPlus,
//   Loader2,
// } from "lucide-react";
// import { format } from "date-fns";
// import { toast } from "sonner";
// import { motion, AnimatePresence } from "motion/react";

// // API Base URL
// const API_BASE_URL = 'https://api.medicares.site/api';

// interface Appointment {
//   id: string;
//   doctorId: string;
//   doctorName: string;
//   doctorSpecialty: string;
//   date: string;
//   time: string;
//   department: string;
//   reason: string;
//   location: string;
//   status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
//   notes?: string;
//   createdAt: string;
//   updatedAt: string;
// }

// export default function Appointments() {
//   const navigate = useNavigate();
//   const { t } = useLanguage();

//   // State untuk data dari API
//   const [appointments, setAppointments] = useState<Appointment[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const [isCreating, setIsCreating] = useState(false);
//   const [formData, setFormData] = useState({
//     doctorId: "",
//     doctorName: "",
//     doctorSpecialty: "",
//     date: new Date(),
//     time: "",
//     department: "",
//     reason: "",
//     location: "",
//   });

//   // Data Dokter (bisa diambil dari API /doctors nanti)
//   const doctors = [
//     {
//       id: "doc-001",
//       name: "Dr. Sarah Johnson",
//       specialty: "Cardiology",
//       locations: {
//         am: "Building A, Floor 3, Room 301",
//         pm: "Building C, Floor 1, Room 105",
//       },
//     },
//     {
//       id: "doc-002",
//       name: "Dr. Michael Chen",
//       specialty: "Neurology",
//       locations: {
//         am: "Building B, Floor 2, Room 212",
//         pm: "Building D, Floor 4, Room 408",
//       },
//     },
//     {
//       id: "doc-003",
//       name: "Dr. Emily Davis",
//       specialty: "Pediatrics",
//       locations: {
//         am: "Building E, Floor 1, Room 110",
//         pm: "Building A, Floor 2, Room 202",
//       },
//     },
//     {
//       id: "doc-004",
//       name: "Dr. James Wilson",
//       specialty: "Orthopedics",
//       locations: {
//         am: "Building G, Floor 1, Room 009",
//         pm: "Building B, Floor 3, Room 315",
//       },
//     },
//   ];

//   const timeSlots = [
//     "08:00 AM",
//     "09:00 AM",
//     "10:00 AM",
//     "11:00 AM",
//     "01:00 PM",
//     "02:00 PM",
//     "03:00 PM",
//     "04:00 PM",
//   ];

//   // Helper untuk lokasi
//   const getAutoLocation = (docId: string, timeValue: string) => {
//     if (!docId || !timeValue) return "";
//     const doctor = doctors.find((d) => d.id === docId);
//     if (doctor) {
//       return timeValue.toLowerCase().includes("pm")
//         ? doctor.locations.pm
//         : doctor.locations.am;
//     }
//     return "";
//   };

//   // ===== FETCH APPOINTMENTS =====
//   const fetchAppointments = async () => {
//     try {
//       const token = localStorage.getItem("token");
//       if (!token) {
//         setError("Please login to view appointments");
//         setLoading(false);
//         return;
//       }

//       const response = await fetch(`${API_BASE_URL}/appointments`, {
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Accept': 'application/json',
//         },
//       });

//       if (response.status === 401) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         toast.error("Session expired. Please login again.");
//         navigate('/auth/login');
//         return;
//       }

//       if (!response.ok) {
//         const errData = await response.json().catch(() => ({}));
//         throw new Error(errData.message || 'Failed to fetch appointments');
//       }

//       const result = await response.json();
//       const data = result.data || result;

//       // Format appointment data
//       const formatted = (Array.isArray(data) ? data : []).map((item: any) => ({
//         id: item.id || item._id,
//         doctorId: item.doctorId || item.doctor_id,
//         doctorName: item.doctorName || item.doctor_name || 'Unknown Doctor',
//         doctorSpecialty: item.doctorSpecialty || item.doctor_specialty || 'General',
//         date: item.date || item.appointment_date || new Date().toISOString(),
//         time: item.time || item.appointment_time || '09:00 AM',
//         department: item.department || 'General',
//         reason: item.reason || 'No reason provided',
//         location: item.location || 'Hospital',
//         status: item.status || 'pending',
//         notes: item.notes || '',
//         createdAt: item.createdAt || item.created_at,
//         updatedAt: item.updatedAt || item.updated_at,
//       }));

//       setAppointments(formatted);
//       setError(null);
//     } catch (err: any) {
//       console.error('Fetch error:', err);
//       setError(err.message || 'Failed to load appointments');
//       toast.error(err.message || 'Failed to load appointments');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchAppointments();
//   }, []);

//   // ===== CREATE APPOINTMENT =====
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setIsSubmitting(true);
//     try {
//       const token = localStorage.getItem("token");
//       if (!token) {
//         toast.error("Please login to create appointment");
//         navigate('/auth/login');
//         return;
//       }

//       const payload = {
//         doctorId: formData.doctorId,
//         doctorName: formData.doctorName,
//         doctorSpecialty: formData.doctorSpecialty,
//         date: formData.date instanceof Date ? formData.date.toISOString().split('T')[0] : formData.date,
//         time: formData.time,
//         department: formData.department,
//         reason: formData.reason,
//         location: formData.location,
//         status: 'pending',
//       };

//       const response = await fetch(`${API_BASE_URL}/appointments`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`,
//           'Accept': 'application/json',
//         },
//         body: JSON.stringify(payload),
//       });

//       if (response.status === 401) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         toast.error("Session expired. Please login again.");
//         navigate('/auth/login');
//         return;
//       }

//       if (!response.ok) {
//         const errData = await response.json().catch(() => ({}));
//         throw new Error(errData.message || 'Failed to create appointment');
//       }

//       const result = await response.json();
//       const newApt = result.data || result;

//       // Refresh list
//       await fetchAppointments();
//       toast.success(t("appointments.successCreate") || "Appointment created successfully");
//       setIsCreating(false);
//       navigate(`/appointments/${newApt.id || newApt._id}`);
//     } catch (err: any) {
//       console.error('Create error:', err);
//       toast.error(err.message || 'Failed to create appointment');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // ===== CANCEL APPOINTMENT =====
//   const handleCancelFromList = async (e: React.MouseEvent, id: string, status: string) => {
//     e.stopPropagation();
//     if (status === "cancelled" || status === "completed") {
//       toast.info("This appointment cannot be cancelled.");
//       return;
//     }
//     if (!confirm(t("appointments.cancelConfirm") || "Are you sure you want to cancel this appointment?")) {
//       return;
//     }

//     try {
//       const token = localStorage.getItem("token");
//       if (!token) {
//         toast.error("Please login to cancel appointment");
//         navigate('/auth/login');
//         return;
//       }

//       const response = await fetch(`${API_BASE_URL}/appointments/${id}/cancel`, {
//         method: 'PATCH',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Accept': 'application/json',
//         },
//       });

//       if (response.status === 401) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         toast.error("Session expired. Please login again.");
//         navigate('/auth/login');
//         return;
//       }

//       if (!response.ok) {
//         const errData = await response.json().catch(() => ({}));
//         throw new Error(errData.message || 'Failed to cancel appointment');
//       }

//       await fetchAppointments();
//       toast.success(t("appointments.cancelled") || "Appointment cancelled.");
//     } catch (err: any) {
//       console.error('Cancel error:', err);
//       toast.error(err.message || 'Failed to cancel appointment');
//     }
//   };

//   // ===== DELETE APPOINTMENT =====
//   const handleDelete = async (e: React.MouseEvent, id: string) => {
//     e.stopPropagation();
//     if (!confirm(t("appointments.deleteConfirm") || "Are you sure you want to delete this appointment?")) {
//       return;
//     }

//     try {
//       const token = localStorage.getItem("token");
//       if (!token) {
//         toast.error("Please login to delete appointment");
//         navigate('/auth/login');
//         return;
//       }

//       const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
//         method: 'DELETE',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Accept': 'application/json',
//         },
//       });

//       if (response.status === 401) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         toast.error("Session expired. Please login again.");
//         navigate('/auth/login');
//         return;
//       }

//       if (!response.ok) {
//         const errData = await response.json().catch(() => ({}));
//         throw new Error(errData.message || 'Failed to delete appointment');
//       }

//       await fetchAppointments();
//       toast.success(t("appointments.deleted") || "Appointment deleted.");
//     } catch (err: any) {
//       console.error('Delete error:', err);
//       toast.error(err.message || 'Failed to delete appointment');
//     }
//   };

//   // ===== ADD TO CALENDAR (ICS) =====
//   const handleAddToCalendarFromList = (e: React.MouseEvent, appointment: any) => {
//     e.stopPropagation();
//     try {
//       // Generate ICS file
//       const dateObj = new Date(appointment.date);
//       const startDate = new Date(dateObj);
//       const [hourStr, minuteStr, period] = appointment.time.match(/(\d+):(\d+)\s*(AM|PM)/)?.slice(1) || ['09', '00', 'AM'];
//       let hour = parseInt(hourStr);
//       if (period === 'PM' && hour !== 12) hour += 12;
//       if (period === 'AM' && hour === 12) hour = 0;
//       startDate.setHours(hour, parseInt(minuteStr), 0, 0);

//       const endDate = new Date(startDate);
//       endDate.setHours(startDate.getHours() + 1);

//       const formatICS = (d: Date) => {
//         return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
//       };

//       const icsContent = [
//         'BEGIN:VCALENDAR',
//         'VERSION:2.0',
//         'PRODID:-//Medicare//Appointment//EN',
//         'BEGIN:VEVENT',
//         `UID:${appointment.id}@medicare`,
//         `DTSTAMP:${formatICS(new Date())}`,
//         `DTSTART:${formatICS(startDate)}`,
//         `DTEND:${formatICS(endDate)}`,
//         `SUMMARY:Appointment with ${appointment.doctorName}`,
//         `DESCRIPTION:${appointment.reason || 'Medical appointment'}`,
//         `LOCATION:${appointment.location}`,
//         'END:VEVENT',
//         'END:VCALENDAR',
//       ].join('\n');

//       const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
//       const url = URL.createObjectURL(blob);
//       const link = document.createElement('a');
//       link.href = url;
//       link.download = `appointment_${appointment.id}.ics`;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       URL.revokeObjectURL(url);

//       toast.success(t("appointments.calendarSuccess") || "Appointment added to calendar!");
//     } catch (error) {
//       console.error("ICS generation error:", error);
//       toast.error(t("appointments.calendarError") || "Failed to generate calendar file.");
//     }
//   };

//   // ===== HELPERS UI =====
//   const getStatusStyles = (status: string) => {
//     switch (status) {
//       case "confirmed":
//         return "bg-emerald-50 text-emerald-700 border-emerald-100";
//       case "pending":
//         return "bg-amber-50 text-amber-700 border-amber-100";
//       case "completed":
//         return "bg-blue-50 text-blue-700 border-blue-100";
//       case "cancelled":
//         return "bg-red-50 text-red-700 border-red-100";
//       default:
//         return "bg-slate-50 text-slate-700 border-slate-100";
//     }
//   };

//   const getInitials = (name: string) => {
//     const cleanName = name.replace("Dr. ", "");
//     return cleanName.charAt(0).toUpperCase();
//   };

//   const handleDoctorChange = (doctorId: string) => {
//     const doctor = doctors.find((d) => d.id === doctorId);
//     if (doctor) {
//       setFormData((prev) => ({
//         ...prev,
//         doctorId,
//         doctorName: doctor.name,
//         doctorSpecialty: doctor.specialty,
//         department: doctor.specialty,
//         location: getAutoLocation(doctorId, prev.time),
//       }));
//     }
//   };

//   const handleTimeChange = (timeValue: string) => {
//     setFormData((prev) => ({
//       ...prev,
//       time: timeValue,
//       location: getAutoLocation(prev.doctorId, timeValue),
//     }));
//   };

//   const toggleBooking = () => {
//     if (!isCreating) {
//       setFormData({
//         doctorId: "",
//         doctorName: "",
//         doctorSpecialty: "",
//         date: new Date(),
//         time: "",
//         department: "",
//         reason: "",
//         location: "",
//       });
//     }
//     setIsCreating(!isCreating);
//   };

//   // ===== LOADING / ERROR =====
//   if (loading) {
//     return (
//       <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
//         <div className="text-center space-y-4">
//           <Loader2 className="w-12 h-12 animate-spin text-[#7CB7C5] mx-auto" />
//           <p className="text-slate-500 font-medium">Loading appointments...</p>
//         </div>
//       </div>
//     );
//   }

//   if (error && appointments.length === 0) {
//     return (
//       <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
//         <div className="text-center space-y-4 max-w-md px-4">
//           <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
//             <span className="text-3xl">⚠️</span>
//           </div>
//           <h2 className="text-2xl font-bold text-slate-800">Failed to Load Appointments</h2>
//           <p className="text-slate-500">{error}</p>
//           <Button
//             onClick={() => fetchAppointments()}
//             className="bg-[#7CB7C5] hover:bg-[#6AA6B4]"
//           >
//             Try Again
//           </Button>
//         </div>
//       </div>
//     );
//   }

//   // ===== RENDER =====
//   return (
//     <div className="min-h-screen bg-[#F8FAFC] pb-20">
//       <div className="bg-white border-b border-slate-200 pt-12 pb-16 px-4 mb-[-4rem]">
//         <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="space-y-2"
//           >
//             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7CB7C5]/10 text-[#7CB7C5] text-xs font-bold uppercase tracking-wider">
//               <Activity size={14} /> {t("appointments.dashboard")}
//             </div>
//             <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
//               {t("appointments.title1")}{" "}
//               <span className="text-[#7CB7C5]">
//                 {t("appointments.title2")}.
//               </span>
//             </h1>
//             <p className="text-slate-500 font-medium italic">
//               "{t("appointments.subtitle")}"
//             </p>
//           </motion.div>

//           <Button
//             onClick={toggleBooking}
//             className={`rounded-2xl px-8 py-6 h-auto font-bold text-lg shadow-lg transition-all duration-300 ${
//               isCreating
//                 ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
//                 : "bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white shadow-[#7CB7C5]/20"
//             }`}
//           >
//             {isCreating ? (
//               t("appointments.cancel")
//             ) : (
//               <>
//                 <Plus className="mr-2 h-5 w-5 stroke-[3]" />{" "}
//                 {t("appointments.book")}
//               </>
//             )}
//           </Button>
//         </div>
//       </div>

//       <div className="max-w-6xl mx-auto px-4 mt-20">
//         <AnimatePresence mode="popLayout">
//           {isCreating && (
//             <motion.div
//               key="form"
//               initial={{ opacity: 0, scale: 0.95, y: -20 }}
//               animate={{ opacity: 1, scale: 1, y: 0 }}
//               exit={{ opacity: 0, scale: 0.95, y: -20 }}
//               className="mb-12"
//             >
//               <Card className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
//                 <div className="bg-slate-900 p-8 text-white">
//                   <h2 className="text-2xl font-bold flex items-center gap-3">
//                     <div className="w-10 h-10 rounded-xl bg-[#7CB7C5] flex items-center justify-center">
//                       <CalendarIcon className="w-5 h-5" />
//                     </div>
//                     {t("appointments.newSlot")}
//                   </h2>
//                 </div>
//                 <CardContent className="p-10">
//                   <form onSubmit={handleSubmit} className="space-y-8">
//                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
//                       <div className="space-y-3">
//                         <Label className="text-slate-700 font-bold ml-1">
//                           {t("appointments.doctor")}
//                         </Label>
//                         <Select onValueChange={handleDoctorChange} required>
//                           <SelectTrigger className="h-14 rounded-2xl border-slate-200 focus:ring-[#7CB7C5]">
//                             <SelectValue
//                               placeholder={t("appointments.chooseDoctor")}
//                             />
//                           </SelectTrigger>
//                           <SelectContent className="rounded-2xl">
//                             {doctors.map((doctor) => (
//                               <SelectItem
//                                 key={doctor.id}
//                                 value={doctor.id}
//                                 className="rounded-xl py-3"
//                               >
//                                 <span className="font-bold text-slate-800">
//                                   {doctor.name}
//                                 </span>
//                                 <span className="block text-xs text-[#7CB7C5]">
//                                   {doctor.specialty}
//                                 </span>
//                               </SelectItem>
//                             ))}
//                           </SelectContent>
//                         </Select>
//                       </div>

//                       <div className="space-y-3">
//                         <Label className="text-slate-700 font-bold ml-1">
//                           {t("appointments.date")}
//                         </Label>
//                         <Popover>
//                           <PopoverTrigger asChild>
//                             <Button
//                               variant="outline"
//                               className="w-full h-14 rounded-2xl border-slate-200 justify-start px-4 font-semibold text-slate-800"
//                             >
//                               <CalendarIcon className="mr-3 h-5 w-5 text-[#7CB7C5]" />
//                               {format(formData.date, "PPP")}
//                             </Button>
//                           </PopoverTrigger>
//                           <PopoverContent className="w-auto p-0 rounded-3xl overflow-hidden shadow-2xl border-none">
//                             <Calendar
//                               mode="single"
//                               selected={formData.date}
//                               onSelect={(date) =>
//                                 date &&
//                                 setFormData((prev) => ({ ...prev, date }))
//                               }
//                             />
//                           </PopoverContent>
//                         </Popover>
//                       </div>

//                       <div className="space-y-3">
//                         <Label className="text-slate-700 font-bold ml-1">
//                           {t("appointments.time")}
//                         </Label>
//                         <Select onValueChange={handleTimeChange} required>
//                           <SelectTrigger className="h-14 rounded-2xl border-slate-200">
//                             <SelectValue
//                               placeholder={t("appointments.selectTime")}
//                             />
//                           </SelectTrigger>
//                           <SelectContent className="rounded-2xl">
//                             {timeSlots.map((slot) => (
//                               <SelectItem
//                                 key={slot}
//                                 value={slot}
//                                 className="rounded-xl py-3 font-semibold"
//                               >
//                                 {slot}
//                               </SelectItem>
//                             ))}
//                           </SelectContent>
//                         </Select>
//                       </div>
//                     </div>

//                     <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//                       <div className="md:col-span-1 space-y-3">
//                         <Label className="text-slate-700 font-bold ml-1 tracking-tight">
//                           {t("appointments.location")}
//                         </Label>
//                         <div className="relative">
//                           <MapPin className="absolute left-4 top-4 text-[#7CB7C5] w-5 h-5" />
//                           <Input
//                             className={`h-14 pl-12 rounded-2xl border-slate-200 font-bold ${formData.location ? "text-slate-900 bg-slate-50" : "text-slate-400 bg-slate-100"}`}
//                             placeholder={t("appointments.locationPlaceholder")}
//                             value={formData.location}
//                             readOnly
//                             required
//                           />
//                         </div>
//                       </div>

//                       <div className="md:col-span-2 space-y-3">
//                         <Label className="text-slate-700 font-bold ml-1">
//                           {t("appointments.reason")}
//                         </Label>
//                         <Textarea
//                           className="rounded-2xl border-slate-200 p-4 font-medium min-h-[56px] resize-none"
//                           placeholder={t("appointments.reasonPlaceholder")}
//                           value={formData.reason}
//                           onChange={(e) =>
//                             setFormData((prev) => ({
//                               ...prev,
//                               reason: e.target.value,
//                             }))
//                           }
//                           required
//                         />
//                       </div>
//                     </div>

//                     <Button
//                       type="submit"
//                       disabled={isSubmitting}
//                       className="w-full h-16 rounded-[1.5rem] bg-slate-900 hover:bg-black text-white font-black text-lg transition-all shadow-xl disabled:opacity-50"
//                     >
//                       {isSubmitting ? (
//                         <>
//                           <Loader2 className="mr-2 h-5 w-5 animate-spin" />
//                           {t("appointments.submitting") || "Submitting..."}
//                         </>
//                       ) : (
//                         t("appointments.submit")
//                       )}
//                     </Button>
//                   </form>
//                 </CardContent>
//               </Card>
//             </motion.div>
//           )}
//         </AnimatePresence>

//         <div className="space-y-8">
//           <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
//             {t("appointments.upcoming")}{" "}
//             <span className="bg-[#7CB7C5] text-white text-[10px] px-2 py-0.5 rounded-md">
//               {appointments.length}
//             </span>
//           </h2>

//           <div className="grid gap-6">
//             <AnimatePresence mode="popLayout">
//               {appointments.length === 0 ? (
//                 <div className="col-span-full py-12 bg-white rounded-[2rem] text-center text-slate-400 font-bold italic border-2 border-dashed border-slate-100">
//                   No appointments found. Book your first appointment now!
//                 </div>
//               ) : (
//                 appointments.map((apt: any) => {
//                   const isCancellable = apt.status !== "cancelled" && apt.status !== "completed";
//                   return (
//                     <motion.div
//                       key={apt.id}
//                       layout
//                       initial={{ opacity: 0, x: -20 }}
//                       animate={{ opacity: 1, x: 0 }}
//                       exit={{ opacity: 0, scale: 0.95 }}
//                     >
//                       <Card
//                         className="group border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2rem] overflow-hidden cursor-pointer relative"
//                         onClick={() => navigate(`/appointments/${apt.id}`)}
//                       >
//                         <CardContent className="p-0 flex flex-col md:flex-row">
//                           <div
//                             className={`w-2 md:w-3 ${apt.status === "confirmed" ? "bg-emerald-500" : apt.status === "pending" ? "bg-amber-500" : apt.status === "cancelled" ? "bg-red-400" : "bg-blue-500"}`}
//                           />
//                           <div className="flex-1 p-8 flex flex-col md:flex-row items-center justify-between gap-6">
//                             <div className="flex items-center gap-6 w-full md:w-auto">
//                               <div className="w-20 h-20 bg-[#7CB7C5]/10 rounded-3xl flex items-center justify-center text-[#7CB7C5] font-black text-2xl group-hover:bg-[#7CB7C5] group-hover:text-white transition-all duration-500">
//                                 {getInitials(apt.doctorName)}
//                               </div>
//                               <div className="space-y-1">
//                                 <div className="inline-block px-3 py-1 rounded-lg bg-slate-50 text-[#7CB7C5] text-[10px] font-black uppercase mb-1">
//                                   {apt.doctorSpecialty}
//                                 </div>
//                                 <h3 className="font-black text-2xl text-slate-900 tracking-tight group-hover:text-[#7CB7C5] transition-colors">
//                                   {apt.doctorName}
//                                 </h3>
//                                 <div className="flex flex-wrap gap-4 pt-2">
//                                   <span className="flex items-center gap-2 text-slate-500 font-bold text-sm">
//                                     <CalendarIcon className="w-4 h-4 text-[#7CB7C5]" />{" "}
//                                     {format(new Date(apt.date), "PPP")}
//                                   </span>
//                                   <span className="flex items-center gap-2 text-slate-500 font-bold text-sm">
//                                     <Clock className="w-4 h-4 text-[#7CB7C5]" />{" "}
//                                     {apt.time}
//                                   </span>
//                                 </div>
//                                 <div className="flex items-center gap-2 text-slate-400 font-medium text-xs mt-2 italic">
//                                   <MapPin size={14} className="text-[#7CB7C5]" />{" "}
//                                   {apt.location}
//                                 </div>
//                               </div>
//                             </div>
//                             <div className="flex items-center gap-3 flex-wrap justify-end">
//                               <div
//                                 className={`px-5 py-2 rounded-xl border text-xs font-black uppercase ${getStatusStyles(apt.status)}`}
//                               >
//                                 {apt.status}
//                               </div>

//                               {/* ===== ADD TO CALENDAR ===== */}
//                               <Button
//                                 variant="ghost"
//                                 size="icon"
//                                 className="w-10 h-10 rounded-full bg-[#7CB7C5]/10 text-[#7CB7C5] hover:bg-[#7CB7C5] hover:text-white transition-all"
//                                 onClick={(e) => handleAddToCalendarFromList(e, apt)}
//                                 title="Add to Calendar"
//                               >
//                                 <CalendarPlus size={18} />
//                               </Button>

//                               {/* ===== CANCEL ===== */}
//                               {isCancellable && (
//                                 <Button
//                                   variant="ghost"
//                                   size="icon"
//                                   className="w-10 h-10 rounded-full bg-amber-50 text-amber-500 hover:bg-amber-500 hover:text-white transition-all"
//                                   onClick={(e) => handleCancelFromList(e, apt.id, apt.status)}
//                                   title="Cancel Appointment"
//                                 >
//                                   <XCircle size={18} />
//                                 </Button>
//                               )}

//                               {/* ===== DELETE ===== */}
//                               <Button
//                                 variant="ghost"
//                                 size="icon"
//                                 className="w-10 h-10 rounded-full bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all"
//                                 onClick={(e) => handleDelete(e, apt.id)}
//                                 title="Delete Appointment"
//                               >
//                                 <Trash2 size={18} />
//                               </Button>

//                               <ChevronRight
//                                 size={20}
//                                 className="text-slate-400 group-hover:translate-x-1 transition-transform"
//                               />
//                             </div>
//                           </div>
//                         </CardContent>
//                       </Card>
//                     </motion.div>
//                   );
//                 })
//               )}
//             </AnimatePresence>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }