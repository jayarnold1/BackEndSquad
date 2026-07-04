import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useAppointments } from "../context/AppointmentContext";
import { Calendar } from "../components/ui/calendar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { format, isSameDay, parse, isAfter } from "date-fns";
import {
  Clock,
  MapPin,
  User,
  Plus,
  CalendarDays,
  Activity,
  Bell,
  Settings2,
  ChevronLeft,
  Volume2,
  Trash2,
  BellOff,
  FileText,
  BellRing,
  VolumeX,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { useLanguage } from "../context/LanguageContext"; // <-- import

export default function ScheduleCalendar() {
  const navigate = useNavigate();
  const { t } = useLanguage(); // <-- ambil fungsi t
  const { appointments } = useAppointments();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const [notifSettings, setNotifSettings] = useState<
    Record<string, { hour: string; minute: string; period: string }>
  >({});
  const [notifTime, setNotifTime] = useState({
    hour: "10",
    minute: "00",
    period: "AM",
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const alarmIntervalRef = useRef<
    Record<string, ReturnType<typeof setInterval>>
  >({});
  const [activeAlarmDate, setActiveAlarmDate] = useState<string | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(
      "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3",
    );
    audioRef.current.loop = false;
  }, []);

  // Load saved settings
  useEffect(() => {
    const dateKey = format(selectedDate, "yyyy-MM-dd");
    if (notifSettings[dateKey]) {
      setNotifTime(notifSettings[dateKey]);
    } else {
      setNotifTime({ hour: "10", minute: "00", period: "AM" });
    }
  }, [selectedDate, notifSettings]);

  // Real-time monitoring & alarm trigger (once per date, then repeat every 30 seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      const dateKey = format(now, "yyyy-MM-dd");
      const settings = notifSettings[dateKey];

      if (settings && !alarmIntervalRef.current[dateKey]) {
        const currentFormatted = format(now, "hh:mm aa");
        const targetFormatted = `${settings.hour.padStart(2, "0")}:${settings.minute.padStart(2, "0")} ${settings.period}`;

        if (currentFormatted === targetFormatted) {
          // Trigger alarm first time
          triggerAlarm(dateKey);
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [notifSettings]);

  const triggerAlarm = (dateKey: string) => {
    // Stop existing interval if any (prevent duplicate)
    if (alarmIntervalRef.current[dateKey]) {
      clearInterval(alarmIntervalRef.current[dateKey]);
    }
    // Play sound once immediately
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current
        .play()
        .catch((e) => console.log("Audio play failed:", e));
    }
    setActiveAlarmDate(dateKey);
    const dateFormatted = format(new Date(dateKey), "MMM d, yyyy");
    toast.info(
      t("schedule.alarmReached").replace("{date}", dateFormatted),
      {
        duration: 5000,
        icon: <BellRing className="text-[#7CB7C5]" />,
      },
    );
    // Repeat every 30 seconds
    alarmIntervalRef.current[dateKey] = setInterval(() => {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current
          .play()
          .catch((e) => console.log("Audio play failed:", e));
      }
      toast.info(
        t("schedule.alarmReminding").replace("{date}", dateFormatted),
        {
          duration: 3000,
          icon: <BellRing className="text-[#7CB7C5]" />,
        },
      );
    }, 30000);
  };

  const stopAlarm = (dateKey: string) => {
    if (alarmIntervalRef.current[dateKey]) {
      clearInterval(alarmIntervalRef.current[dateKey]);
      delete alarmIntervalRef.current[dateKey];
    }
    setActiveAlarmDate(null);
    toast.success(t("schedule.alarmStopped"));
  };

  const handleSaveNotif = () => {
    const dateKey = format(selectedDate, "yyyy-MM-dd");
    setNotifSettings((prev) => ({
      ...prev,
      [dateKey]: { ...notifTime },
    }));
    // If there was an active alarm for this date, stop it
    if (alarmIntervalRef.current[dateKey]) {
      stopAlarm(dateKey);
    }
    const dateFormatted = format(selectedDate, "MMM d");
    const timeFormatted = `${notifTime.hour}:${notifTime.minute} ${notifTime.period}`;
    toast.success(
      t("schedule.notificationSaved")
        .replace("{date}", dateFormatted)
        .replace("{time}", timeFormatted),
    );
  };

  const handleDeleteNotif = () => {
    const dateKey = format(selectedDate, "yyyy-MM-dd");
    const newSettings = { ...notifSettings };
    delete newSettings[dateKey];
    setNotifSettings(newSettings);
    if (alarmIntervalRef.current[dateKey]) {
      stopAlarm(dateKey);
    }
    const dateFormatted = format(selectedDate, "MMM d");
    toast.error(
      t("schedule.notificationDisabled").replace("{date}", dateFormatted),
    );
  };

  const isAptUpcoming = (apt: any) => {
    const aptDateTime = parse(
      `${format(new Date(apt.date), "yyyy-MM-dd")} ${apt.time}`,
      "yyyy-MM-dd hh:mm aa",
      new Date(),
    );
    return isAfter(aptDateTime, currentTime);
  };

  const appointmentsOnSelectedDate = appointments
    .filter((apt) => isSameDay(new Date(apt.date), selectedDate))
    .filter(isAptUpcoming);

  const upcomingAppointments = appointments
    .filter(isAptUpcoming)
    .sort((a, b) => {
      const dateA = parse(
        `${format(new Date(a.date), "yyyy-MM-dd")} ${a.time}`,
        "yyyy-MM-dd hh:mm aa",
        new Date(),
      );
      const dateB = parse(
        `${format(new Date(b.date), "yyyy-MM-dd")} ${b.time}`,
        "yyyy-MM-dd hh:mm aa",
        new Date(),
      );
      return dateA.getTime() - dateB.getTime();
    });

  const confirmedCount = appointmentsOnSelectedDate.filter(
    (a) => a.status === "confirmed",
  ).length;
  const pendingCount = appointmentsOnSelectedDate.filter(
    (a) => a.status === "pending",
  ).length;

  const getStatusColor = (date: Date) => {
    const dayApts = appointments
      .filter((apt) => isSameDay(new Date(apt.date), date))
      .filter(isAptUpcoming);
    if (dayApts.some((a) => a.status === "confirmed")) return "bg-emerald-500";
    if (dayApts.some((a) => a.status === "pending")) return "bg-amber-500";
    return "bg-slate-300";
  };

  const dateKey = format(selectedDate, "yyyy-MM-dd");
  const hasSavedAlert = !!notifSettings[dateKey];
  const isThisAlarmActive = activeAlarmDate === dateKey;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 pt-12 pb-16 px-4 mb-[-4rem]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <Button
              variant="ghost"
              onClick={() => navigate("/appointments")}
              className="p-0 h-auto text-slate-400 hover:text-[#7CB7C5] hover:bg-transparent gap-2 font-bold"
            >
              <ChevronLeft size={18} /> {t("schedule.backToAppointments")}
            </Button>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7CB7C5]/10 text-[#7CB7C5] text-xs font-bold uppercase tracking-wider">
                <Activity size={14} className="animate-pulse" />{" "}
                {format(currentTime, "hh:mm:ss aa")} • {t("schedule.liveSystem")}
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
                {t("schedule.title")}{" "}
                <span className="text-[#7CB7C5]">{t("schedule.titleAccent")}</span>
              </h1>
            </div>
          </motion.div>
          <Button
            onClick={() => navigate("/appointments")}
            className="rounded-2xl px-8 py-6 h-auto font-bold text-lg bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white shadow-lg"
          >
            <Plus className="mr-2 h-5 w-5 stroke-[3]" /> {t("schedule.newAppointment")}
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Calendar Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-2"
          >
            <Card className="border-none shadow-xl rounded-[2.5rem] overflow-hidden bg-white h-full">
              <CardHeader className="p-8 border-b border-slate-50 flex flex-row items-center justify-between bg-slate-900 text-white">
                <CardTitle className="text-xl font-bold flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#7CB7C5] flex items-center justify-center">
                    <CalendarDays className="w-5 h-5 text-white" />
                  </div>
                  {t("schedule.calendarViewTitle")}
                </CardTitle>
                <div className="flex gap-4 text-[10px] uppercase font-black tracking-widest opacity-80">
                  <span className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />{" "}
                    {t("schedule.confirmed")}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-amber-400" />{" "}
                    {t("schedule.pending")}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="p-10 flex justify-center">
                <div className="w-full max-w-md">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    className="p-0 w-full"
                    classNames={{
                      head_cell:
                        "text-slate-400 font-black uppercase text-[10px] w-10 text-center pb-4",
                      day: "h-10 w-10 p-0 font-bold text-slate-600 aria-selected:bg-[#7CB7C5] aria-selected:text-white rounded-xl flex items-center justify-center relative",
                      day_today: "bg-slate-100 text-[#7CB7C5]",
                    }}
                    components={{
                      DayContent: ({ date }) => {
                        const hasApt = appointments.some(
                          (apt) =>
                            isSameDay(new Date(apt.date), date) &&
                            isAptUpcoming(apt),
                        );
                        return (
                          <div className="relative w-full h-full flex items-center justify-center">
                            {date.getDate()}
                            {hasApt && (
                              <span
                                className={`absolute bottom-0 w-1.5 h-1.5 rounded-full ${getStatusColor(date)}`}
                              />
                            )}
                          </div>
                        );
                      },
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Notification Panel */}
            <Card
              className={`border-none shadow-lg rounded-[2rem] p-6 relative overflow-hidden transition-colors duration-500 ${hasSavedAlert ? "bg-[#7CB7C5] text-white" : "bg-slate-900 text-white"}`}
            >
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Volume2 size={80} />
              </div>
              <div className="relative z-10">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-xs font-black uppercase tracking-widest text-white opacity-80">
                    {hasSavedAlert ? t("schedule.alertActive") : t("schedule.setNotification")}:{" "}
                    {format(selectedDate, "MMM d")}
                  </p>
                  {hasSavedAlert && (
                    <button
                      onClick={handleDeleteNotif}
                      className="hover:text-red-200 transition-colors"
                    >
                      <BellOff size={18} />
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <select
                      value={notifTime.hour}
                      onChange={(e) =>
                        setNotifTime({ ...notifTime, hour: e.target.value })
                      }
                      className="flex-1 bg-white/10 rounded-xl p-3 font-black text-lg border border-white/5 focus:outline-none"
                    >
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                        <option
                          key={h}
                          value={h.toString().padStart(2, "0")}
                          className="text-black"
                        >
                          {h.toString().padStart(2, "0")}
                        </option>
                      ))}
                    </select>{" "}
                    <span className="font-bold">:</span>
                    <select
                      value={notifTime.minute}
                      onChange={(e) =>
                        setNotifTime({ ...notifTime, minute: e.target.value })
                      }
                      className="flex-1 bg-white/10 rounded-xl p-3 font-black text-lg border border-white/5 focus:outline-none"
                    >
                      {Array.from({ length: 60 }, (_, i) => i).map((m) => (
                        <option
                          key={m}
                          value={m.toString().padStart(2, "0")}
                          className="text-black"
                        >
                          {m.toString().padStart(2, "0")}
                        </option>
                      ))}
                    </select>
                    <select
                      value={notifTime.period}
                      onChange={(e) =>
                        setNotifTime({ ...notifTime, period: e.target.value })
                      }
                      className={`rounded-xl p-3 font-black text-sm focus:outline-none ${hasSavedAlert ? "bg-white/20" : "bg-[#7CB7C5]"}`}
                    >
                      <option value="AM" className="text-black">
                        AM
                      </option>
                      <option value="PM" className="text-black">
                        PM
                      </option>
                    </select>
                  </div>
                  <Button
                    onClick={handleSaveNotif}
                    className={`rounded-xl h-12 font-black border-none ${hasSavedAlert ? "bg-white text-[#7CB7C5] hover:bg-slate-50" : "bg-white text-slate-900 hover:bg-slate-100"}`}
                  >
                    {hasSavedAlert ? t("schedule.updateAlert") : t("schedule.saveAlert")}
                  </Button>
                  {isThisAlarmActive && (
                    <Button
                      onClick={() => stopAlarm(dateKey)}
                      variant="destructive"
                      className="rounded-xl h-12 font-black bg-red-600 hover:bg-red-700 text-white"
                    >
                      <VolumeX className="w-4 h-4 mr-2" /> {t("schedule.stopAlarm")}
                    </Button>
                  )}
                </div>
              </div>
            </Card>

            {/* Selected Date Appointment Cards */}
            <Card className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden">
              <CardHeader className="p-8 pb-4">
                <p className="text-[#7CB7C5] font-black text-xs uppercase tracking-widest">
                  {t("schedule.selectedDateTitle")}
                </p>
                <CardTitle className="text-2xl font-black text-slate-900 tracking-tight">
                  {format(selectedDate, "MMM d, yyyy")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100/50">
                    <p className="text-[10px] font-black text-emerald-600 uppercase">
                      {t("schedule.activeConfirmedLabel")}
                    </p>
                    <p className="text-xl font-black text-emerald-700">
                      {confirmedCount}
                    </p>
                  </div>
                  <div className="bg-amber-50 p-3 rounded-2xl border border-amber-100/50">
                    <p className="text-[10px] font-black text-amber-600 uppercase">
                      {t("schedule.activePendingLabel")}
                    </p>
                    <p className="text-xl font-black text-amber-700">
                      {pendingCount}
                    </p>
                  </div>
                </div>
                <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2">
                  {appointmentsOnSelectedDate.length > 0 ? (
                    appointmentsOnSelectedDate.map((apt) => (
                      <div
                        key={apt.id}
                        className="p-4 bg-slate-50 rounded-2xl border-l-4 border-[#7CB7C5] cursor-pointer hover:bg-slate-100 transition"
                        onClick={() => navigate(`/appointments/${apt.id}`)}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-black text-[#7CB7C5]">
                            {apt.time}
                          </span>
                          <div
                            className={`w-2 h-2 rounded-full ${apt.status === "confirmed" ? "bg-emerald-500" : "bg-amber-500"}`}
                          />
                        </div>
                        <p className="font-bold text-slate-800 text-sm truncate">
                          {apt.doctorName}
                        </p>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <FileText size={10} /> {t("schedule.appointmentReason")}: {apt.reason}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-center py-4 text-slate-400 text-xs italic">
                      {t("schedule.noActiveSchedules")}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="mt-12 space-y-6">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight px-4">
            {t("schedule.upcomingTitle")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {upcomingAppointments.length > 0 ? (
                upcomingAppointments.slice(0, 6).map((apt) => (
                  <motion.div
                    layout
                    key={apt.id}
                    className="p-6 rounded-[2rem] bg-white shadow-sm hover:shadow-xl transition-all group cursor-pointer"
                    onClick={() => navigate(`/appointments/${apt.id}`)}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 group-hover:text-[#7CB7C5]">
                        <User size={24} />
                      </div>
                      <span
                        className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${apt.status === "confirmed" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}
                      >
                        {apt.status === "confirmed"
                          ? t("schedule.confirmed")
                          : t("schedule.pending")}
                      </span>
                    </div>
                    <p className="font-black text-slate-900 text-lg tracking-tight mb-1">
                      {apt.doctorName}
                    </p>
                    <p className="text-xs font-bold text-[#7CB7C5] uppercase tracking-widest mb-4">
                      {apt.doctorSpecialty}
                    </p>
                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-slate-400 font-bold text-[10px]">
                      <span className="flex items-center gap-1.5">
                        <Clock size={12} />{" "}
                        {format(new Date(apt.date), "MMM d")} • {apt.time}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin size={12} /> {t("schedule.office")}
                      </span>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full py-12 bg-white rounded-[2rem] text-center text-slate-400 font-bold italic border-2 border-dashed border-slate-100">
                  {t("schedule.noUpcomingFound")}
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

// import { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router";
// import { Calendar } from "../components/ui/calendar";
// import {
//   Card,
//   CardContent,
//   CardHeader,
//   CardTitle,
// } from "../components/ui/card";
// import { Button } from "../components/ui/button";
// import { format, isSameDay, parse, isAfter } from "date-fns";
// import {
//   Clock,
//   MapPin,
//   User,
//   Plus,
//   CalendarDays,
//   Activity,
//   Bell,
//   Settings2,
//   ChevronLeft,
//   Volume2,
//   Trash2,
//   BellOff,
//   FileText,
//   BellRing,
//   VolumeX,
//   Loader2,
// } from "lucide-react";
// import { motion, AnimatePresence } from "motion/react";
// import { toast } from "sonner";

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

// export default function ScheduleCalendar() {
//   const navigate = useNavigate();
//   const [appointments, setAppointments] = useState<Appointment[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [selectedDate, setSelectedDate] = useState<Date>(new Date());

//   const [notifSettings, setNotifSettings] = useState<
//     Record<string, { hour: string; minute: string; period: string }>
//   >({});
//   const [notifTime, setNotifTime] = useState({
//     hour: "10",
//     minute: "00",
//     period: "AM",
//   });
//   const [currentTime, setCurrentTime] = useState(new Date());
//   const audioRef = useRef<HTMLAudioElement | null>(null);
//   const alarmIntervalRef = useRef<
//     Record<string, ReturnType<typeof setInterval>>
//   >({});
//   const [activeAlarmDate, setActiveAlarmDate] = useState<string | null>(null);

//   // Fetch appointments from API
//   useEffect(() => {
//     const fetchAppointments = async () => {
//       try {
//         const token = localStorage.getItem("token");
//         if (!token) {
//           setError("Please login to view appointments");
//           setLoading(false);
//           return;
//         }

//         const response = await fetch(`${API_BASE_URL}/appointments`, {
//           headers: {
//             'Authorization': `Bearer ${token}`,
//             'Accept': 'application/json',
//           },
//         });

//         if (response.status === 401) {
//           localStorage.removeItem('token');
//           localStorage.removeItem('user');
//           toast.error("Session expired. Please login again.");
//           navigate('/auth/login');
//           return;
//         }

//         if (!response.ok) {
//           const errData = await response.json().catch(() => ({}));
//           throw new Error(errData.message || 'Failed to fetch appointments');
//         }

//         const result = await response.json();
//         const data = result.data || result;

//         // Map API fields to UI expected fields
//         const formattedAppointments = (Array.isArray(data) ? data : []).map((item: any) => ({
//           id: item.id || item._id,
//           doctorId: item.doctorId || item.doctor_id,
//           doctorName: item.doctorName || item.doctor_name || 'Unknown Doctor',
//           doctorSpecialty: item.doctorSpecialty || item.doctor_specialty || 'General',
//           date: item.date || item.appointment_date || new Date().toISOString(),
//           time: item.time || item.appointment_time || '09:00 AM',
//           department: item.department || 'General',
//           reason: item.reason || 'No reason provided',
//           location: item.location || 'Hospital',
//           status: item.status || 'pending',
//           notes: item.notes || '',
//           createdAt: item.createdAt || item.created_at,
//           updatedAt: item.updatedAt || item.updated_at,
//         }));

//         setAppointments(formattedAppointments);
//       } catch (err: any) {
//         console.error('Fetch appointments error:', err);
//         setError(err.message || 'Failed to load appointments');
//         toast.error(err.message || 'Failed to load appointments');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchAppointments();
//   }, [navigate]);

//   // Audio setup
//   useEffect(() => {
//     audioRef.current = new Audio(
//       "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3",
//     );
//     audioRef.current.loop = false;
//   }, []);

//   // Load saved settings
//   useEffect(() => {
//     const dateKey = format(selectedDate, "yyyy-MM-dd");
//     if (notifSettings[dateKey]) {
//       setNotifTime(notifSettings[dateKey]);
//     } else {
//       setNotifTime({ hour: "10", minute: "00", period: "AM" });
//     }
//   }, [selectedDate, notifSettings]);

//   // Real-time monitoring & alarm trigger
//   useEffect(() => {
//     const timer = setInterval(() => {
//       const now = new Date();
//       setCurrentTime(now);

//       const dateKey = format(now, "yyyy-MM-dd");
//       const settings = notifSettings[dateKey];

//       if (settings && !alarmIntervalRef.current[dateKey]) {
//         const currentFormatted = format(now, "hh:mm aa");
//         const targetFormatted = `${settings.hour.padStart(2, "0")}:${settings.minute.padStart(2, "0")} ${settings.period}`;

//         if (currentFormatted === targetFormatted) {
//           triggerAlarm(dateKey);
//         }
//       }
//     }, 1000);

//     return () => clearInterval(timer);
//   }, [notifSettings]);

//   const triggerAlarm = (dateKey: string) => {
//     if (alarmIntervalRef.current[dateKey]) {
//       clearInterval(alarmIntervalRef.current[dateKey]);
//     }
//     if (audioRef.current) {
//       audioRef.current.currentTime = 0;
//       audioRef.current
//         .play()
//         .catch((e) => console.log("Audio play failed:", e));
//     }
//     setActiveAlarmDate(dateKey);
//     toast.info(
//       `🔔 ALARM: Time reached for ${format(new Date(dateKey), "MMM d, yyyy")}!`,
//       {
//         duration: 5000,
//         icon: <BellRing className="text-[#7CB7C5]" />,
//       },
//     );
//     alarmIntervalRef.current[dateKey] = setInterval(() => {
//       if (audioRef.current) {
//         audioRef.current.currentTime = 0;
//         audioRef.current
//           .play()
//           .catch((e) => console.log("Audio play failed:", e));
//       }
//       toast.info(
//         `🔔 ALARM: Still reminding for ${format(new Date(dateKey), "MMM d, yyyy")}`,
//         {
//           duration: 3000,
//           icon: <BellRing className="text-[#7CB7C5]" />,
//         },
//       );
//     }, 30000);
//   };

//   const stopAlarm = (dateKey: string) => {
//     if (alarmIntervalRef.current[dateKey]) {
//       clearInterval(alarmIntervalRef.current[dateKey]);
//       delete alarmIntervalRef.current[dateKey];
//     }
//     setActiveAlarmDate(null);
//     toast.success("Alarm stopped");
//   };

//   const handleSaveNotif = () => {
//     const dateKey = format(selectedDate, "yyyy-MM-dd");
//     setNotifSettings((prev) => ({
//       ...prev,
//       [dateKey]: { ...notifTime },
//     }));
//     if (alarmIntervalRef.current[dateKey]) {
//       stopAlarm(dateKey);
//     }
//     toast.success(
//       `Alert saved for ${format(selectedDate, "MMM d")} at ${notifTime.hour}:${notifTime.minute} ${notifTime.period}`,
//     );
//   };

//   const handleDeleteNotif = () => {
//     const dateKey = format(selectedDate, "yyyy-MM-dd");
//     const newSettings = { ...notifSettings };
//     delete newSettings[dateKey];
//     setNotifSettings(newSettings);
//     if (alarmIntervalRef.current[dateKey]) {
//       stopAlarm(dateKey);
//     }
//     toast.error(`Notification disabled for ${format(selectedDate, "MMM d")}`);
//   };

//   const isAptUpcoming = (apt: any) => {
//     const aptDateTime = parse(
//       `${format(new Date(apt.date), "yyyy-MM-dd")} ${apt.time}`,
//       "yyyy-MM-dd hh:mm aa",
//       new Date(),
//     );
//     return isAfter(aptDateTime, currentTime);
//   };

//   const appointmentsOnSelectedDate = appointments
//     .filter((apt) => isSameDay(new Date(apt.date), selectedDate))
//     .filter(isAptUpcoming);

//   const upcomingAppointments = appointments
//     .filter(isAptUpcoming)
//     .sort((a, b) => {
//       const dateA = parse(
//         `${format(new Date(a.date), "yyyy-MM-dd")} ${a.time}`,
//         "yyyy-MM-dd hh:mm aa",
//         new Date(),
//       );
//       const dateB = parse(
//         `${format(new Date(b.date), "yyyy-MM-dd")} ${b.time}`,
//         "yyyy-MM-dd hh:mm aa",
//         new Date(),
//       );
//       return dateA.getTime() - dateB.getTime();
//     });

//   const confirmedCount = appointmentsOnSelectedDate.filter(
//     (a) => a.status === "confirmed",
//   ).length;
//   const pendingCount = appointmentsOnSelectedDate.filter(
//     (a) => a.status === "pending",
//   ).length;

//   const getStatusColor = (date: Date) => {
//     const dayApts = appointments
//       .filter((apt) => isSameDay(new Date(apt.date), date))
//       .filter(isAptUpcoming);
//     if (dayApts.some((a) => a.status === "confirmed")) return "bg-emerald-500";
//     if (dayApts.some((a) => a.status === "pending")) return "bg-amber-500";
//     return "bg-slate-300";
//   };

//   const dateKey = format(selectedDate, "yyyy-MM-dd");
//   const hasSavedAlert = !!notifSettings[dateKey];
//   const isThisAlarmActive = activeAlarmDate === dateKey;

//   // Loading state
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

//   // Error state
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
//             onClick={() => window.location.reload()}
//             className="bg-[#7CB7C5] hover:bg-[#6AA6B4]"
//           >
//             Try Again
//           </Button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-[#F8FAFC] pb-20">
//       {/* Header */}
//       <div className="bg-white border-b border-slate-200 pt-12 pb-16 px-4 mb-[-4rem]">
//         <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="space-y-4"
//           >
//             <Button
//               variant="ghost"
//               onClick={() => navigate("/appointments")}
//               className="p-0 h-auto text-slate-400 hover:text-[#7CB7C5] hover:bg-transparent gap-2 font-bold"
//             >
//               <ChevronLeft size={18} /> Back to Appointments
//             </Button>
//             <div className="space-y-2">
//               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7CB7C5]/10 text-[#7CB7C5] text-xs font-bold uppercase tracking-wider">
//                 <Activity size={14} className="animate-pulse" />{" "}
//                 {format(currentTime, "hh:mm:ss aa")} • Live System
//               </div>
//               <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
//                 Schedule <span className="text-[#7CB7C5]">Calendar.</span>
//               </h1>
//             </div>
//           </motion.div>
//           <Button
//             onClick={() => navigate("/appointments")}
//             className="rounded-2xl px-8 py-6 h-auto font-bold text-lg bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white shadow-lg"
//           >
//             <Plus className="mr-2 h-5 w-5 stroke-[3]" /> New Appointment
//           </Button>
//         </div>
//       </div>

//       <div className="max-w-6xl mx-auto px-4 mt-20">
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//           {/* Calendar Column */}
//           <motion.div
//             initial={{ opacity: 0, scale: 0.98 }}
//             animate={{ opacity: 1, scale: 1 }}
//             className="lg:col-span-2"
//           >
//             <Card className="border-none shadow-xl rounded-[2.5rem] overflow-hidden bg-white h-full">
//               <CardHeader className="p-8 border-b border-slate-50 flex flex-row items-center justify-between bg-slate-900 text-white">
//                 <CardTitle className="text-xl font-bold flex items-center gap-3">
//                   <div className="w-10 h-10 rounded-xl bg-[#7CB7C5] flex items-center justify-center">
//                     <CalendarDays className="w-5 h-5 text-white" />
//                   </div>
//                   Calendar View
//                 </CardTitle>
//                 <div className="flex gap-4 text-[10px] uppercase font-black tracking-widest opacity-80">
//                   <span className="flex items-center gap-1.5">
//                     <div className="w-2 h-2 rounded-full bg-emerald-400" />{" "}
//                     Confirmed
//                   </span>
//                   <span className="flex items-center gap-1.5">
//                     <div className="w-2 h-2 rounded-full bg-amber-400" />{" "}
//                     Pending
//                   </span>
//                 </div>
//               </CardHeader>
//               <CardContent className="p-10 flex justify-center">
//                 <div className="w-full max-w-md">
//                   <Calendar
//                     mode="single"
//                     selected={selectedDate}
//                     onSelect={(date) => date && setSelectedDate(date)}
//                     className="p-0 w-full"
//                     classNames={{
//                       head_cell:
//                         "text-slate-400 font-black uppercase text-[10px] w-10 text-center pb-4",
//                       day: "h-10 w-10 p-0 font-bold text-slate-600 aria-selected:bg-[#7CB7C5] aria-selected:text-white rounded-xl flex items-center justify-center relative",
//                       day_today: "bg-slate-100 text-[#7CB7C5]",
//                     }}
//                     components={{
//                       DayContent: ({ date }) => {
//                         const hasApt = appointments.some(
//                           (apt) =>
//                             isSameDay(new Date(apt.date), date) &&
//                             isAptUpcoming(apt),
//                         );
//                         return (
//                           <div className="relative w-full h-full flex items-center justify-center">
//                             {date.getDate()}
//                             {hasApt && (
//                               <span
//                                 className={`absolute bottom-0 w-1.5 h-1.5 rounded-full ${getStatusColor(date)}`}
//                               />
//                             )}
//                           </div>
//                         );
//                       },
//                     }}
//                   />
//                 </div>
//               </CardContent>
//             </Card>
//           </motion.div>

//           {/* Sidebar */}
//           <div className="space-y-6">
//             {/* Notification Panel */}
//             <Card
//               className={`border-none shadow-lg rounded-[2rem] p-6 relative overflow-hidden transition-colors duration-500 ${hasSavedAlert ? "bg-[#7CB7C5] text-white" : "bg-slate-900 text-white"}`}
//             >
//               <div className="absolute top-0 right-0 p-4 opacity-10">
//                 <Volume2 size={80} />
//               </div>
//               <div className="relative z-10">
//                 <div className="flex justify-between items-center mb-4">
//                   <p className="text-xs font-black uppercase tracking-widest text-white opacity-80">
//                     {hasSavedAlert ? "Alert Active" : "Set Notification"}:{" "}
//                     {format(selectedDate, "MMM d")}
//                   </p>
//                   {hasSavedAlert && (
//                     <button
//                       onClick={handleDeleteNotif}
//                       className="hover:text-red-200 transition-colors"
//                     >
//                       <BellOff size={18} />
//                     </button>
//                   )}
//                 </div>
//                 <div className="flex flex-col gap-3">
//                   <div className="flex items-center gap-2">
//                     <select
//                       value={notifTime.hour}
//                       onChange={(e) =>
//                         setNotifTime({ ...notifTime, hour: e.target.value })
//                       }
//                       className="flex-1 bg-white/10 rounded-xl p-3 font-black text-lg border border-white/5 focus:outline-none"
//                     >
//                       {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
//                         <option
//                           key={h}
//                           value={h.toString().padStart(2, "0")}
//                           className="text-black"
//                         >
//                           {h.toString().padStart(2, "0")}
//                         </option>
//                       ))}
//                     </select>{" "}
//                     <span className="font-bold">:</span>
//                     <select
//                       value={notifTime.minute}
//                       onChange={(e) =>
//                         setNotifTime({ ...notifTime, minute: e.target.value })
//                       }
//                       className="flex-1 bg-white/10 rounded-xl p-3 font-black text-lg border border-white/5 focus:outline-none"
//                     >
//                       {Array.from({ length: 60 }, (_, i) => i).map((m) => (
//                         <option
//                           key={m}
//                           value={m.toString().padStart(2, "0")}
//                           className="text-black"
//                         >
//                           {m.toString().padStart(2, "0")}
//                         </option>
//                       ))}
//                     </select>
//                     <select
//                       value={notifTime.period}
//                       onChange={(e) =>
//                         setNotifTime({ ...notifTime, period: e.target.value })
//                       }
//                       className={`rounded-xl p-3 font-black text-sm focus:outline-none ${hasSavedAlert ? "bg-white/20" : "bg-[#7CB7C5]"}`}
//                     >
//                       <option value="AM" className="text-black">
//                         AM
//                       </option>
//                       <option value="PM" className="text-black">
//                         PM
//                       </option>
//                     </select>
//                   </div>
//                   <Button
//                     onClick={handleSaveNotif}
//                     className={`rounded-xl h-12 font-black border-none ${hasSavedAlert ? "bg-white text-[#7CB7C5] hover:bg-slate-50" : "bg-white text-slate-900 hover:bg-slate-100"}`}
//                   >
//                     {hasSavedAlert ? "Update Alert" : "Save Alert"}
//                   </Button>
//                   {isThisAlarmActive && (
//                     <Button
//                       onClick={() => stopAlarm(dateKey)}
//                       variant="destructive"
//                       className="rounded-xl h-12 font-black bg-red-600 hover:bg-red-700 text-white"
//                     >
//                       <VolumeX className="w-4 h-4 mr-2" /> Stop Alarm
//                     </Button>
//                   )}
//                 </div>
//               </div>
//             </Card>

//             {/* Selected Date Appointment Cards */}
//             <Card className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden">
//               <CardHeader className="p-8 pb-4">
//                 <p className="text-[#7CB7C5] font-black text-xs uppercase tracking-widest">
//                   Selected Date
//                 </p>
//                 <CardTitle className="text-2xl font-black text-slate-900 tracking-tight">
//                   {format(selectedDate, "MMM d, yyyy")}
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="p-8 pt-0">
//                 <div className="grid grid-cols-2 gap-3 mb-6">
//                   <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100/50">
//                     <p className="text-[10px] font-black text-emerald-600 uppercase">
//                       Active Confirmed
//                     </p>
//                     <p className="text-xl font-black text-emerald-700">
//                       {confirmedCount}
//                     </p>
//                   </div>
//                   <div className="bg-amber-50 p-3 rounded-2xl border border-amber-100/50">
//                     <p className="text-[10px] font-black text-amber-600 uppercase">
//                       Active Pending
//                     </p>
//                     <p className="text-xl font-black text-amber-700">
//                       {pendingCount}
//                     </p>
//                   </div>
//                 </div>
//                 <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2">
//                   {appointmentsOnSelectedDate.length > 0 ? (
//                     appointmentsOnSelectedDate.map((apt) => (
//                       <div
//                         key={apt.id}
//                         className="p-4 bg-slate-50 rounded-2xl border-l-4 border-[#7CB7C5] cursor-pointer hover:bg-slate-100 transition"
//                         onClick={() => navigate(`/appointments/${apt.id}`)}
//                       >
//                         <div className="flex justify-between items-center mb-1">
//                           <span className="text-[10px] font-black text-[#7CB7C5]">
//                             {apt.time}
//                           </span>
//                           <div
//                             className={`w-2 h-2 rounded-full ${apt.status === "confirmed" ? "bg-emerald-500" : "bg-amber-500"}`}
//                           />
//                         </div>
//                         <p className="font-bold text-slate-800 text-sm truncate">
//                           {apt.doctorName}
//                         </p>
//                         <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
//                           <FileText size={10} /> {apt.reason}
//                         </p>
//                       </div>
//                     ))
//                   ) : (
//                     <p className="text-center py-4 text-slate-400 text-xs italic">
//                       No active schedules for this date
//                     </p>
//                   )}
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         </div>

//         {/* Upcoming Appointments */}
//         <div className="mt-12 space-y-6">
//           <h2 className="text-2xl font-black text-slate-900 tracking-tight px-4">
//             Upcoming Appointments
//           </h2>
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             <AnimatePresence>
//               {upcomingAppointments.length > 0 ? (
//                 upcomingAppointments.slice(0, 6).map((apt) => (
//                   <motion.div
//                     layout
//                     key={apt.id}
//                     className="p-6 rounded-[2rem] bg-white shadow-sm hover:shadow-xl transition-all group cursor-pointer"
//                     onClick={() => navigate(`/appointments/${apt.id}`)}
//                   >
//                     <div className="flex justify-between items-start mb-4">
//                       <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 group-hover:text-[#7CB7C5]">
//                         <User size={24} />
//                       </div>
//                       <span
//                         className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${apt.status === "confirmed" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}
//                       >
//                         {apt.status}
//                       </span>
//                     </div>
//                     <p className="font-black text-slate-900 text-lg tracking-tight mb-1">
//                       {apt.doctorName}
//                     </p>
//                     <p className="text-xs font-bold text-[#7CB7C5] uppercase tracking-widest mb-4">
//                       {apt.doctorSpecialty}
//                     </p>
//                     <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-slate-400 font-bold text-[10px]">
//                       <span className="flex items-center gap-1.5">
//                         <Clock size={12} />{" "}
//                         {format(new Date(apt.date), "MMM d")} • {apt.time}
//                       </span>
//                       <span className="flex items-center gap-1.5">
//                         <MapPin size={12} /> Office
//                       </span>
//                     </div>
//                   </motion.div>
//                 ))
//               ) : (
//                 <div className="col-span-full py-12 bg-white rounded-[2rem] text-center text-slate-400 font-bold italic border-2 border-dashed border-slate-100">
//                   No active upcoming appointments found.
//                 </div>
//               )}
//             </AnimatePresence>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }