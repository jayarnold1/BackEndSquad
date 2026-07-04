import { useParams, useNavigate } from "react-router";
import { useRef, useState } from "react";
import { useAppointments } from "../context/AppointmentContext";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Download,
  Plus,
  ChevronLeft,
  ShieldCheck,
  Mail,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { format } from "date-fns";
import { toast } from "sonner";
import QRCode from "react-qr-code";
import { motion } from "motion/react";
import html2pdf from "html2pdf.js";

export default function AppointmentCard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getAppointment, cancelAppointment } = useAppointments();
  const { t } = useLanguage();
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const appointment = getAppointment(id || "");

  if (!appointment) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center container mx-auto px-4 py-8 text-center">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
          <ShieldCheck className="w-10 h-10 text-slate-300" />
        </div>
        <p className="text-gray-500 text-lg font-medium">
          {t("appointmentcard.notfound")}
        </p>
        <Button
          onClick={() => navigate("/appointments")}
          className="mt-6 rounded-xl px-8 bg-[#7CB7C5] hover:bg-[#6AA6B4]"
        >
          {t("appointmentcard.back")}
        </Button>
      </div>
    );
  }

  // ===== TOMBOL ADD TO CALENDAR =====
  const handleAddToCalendar = () => {
    toast.success(t("appointmentcard.success"));
    navigate("/calendar");
  };

  // ===== TOMBOL CANCEL =====
  const handleCancel = () => {
    if (confirm(t("appointmentcard.cancelConfirm"))) {
      cancelAppointment(appointment.id);
      toast.success(t("appointmentcard.cancelled"));
      navigate("/appointments");
    }
  };

  // Download PDF (opsional)
  const handleDownload = async () => {
    if (!cardRef.current) {
      toast.error("Card element not found");
      return;
    }

    setIsDownloading(true);
    const loadingToast = toast.loading("Membuat PDF, harap tunggu...");

    try {
      const element = cardRef.current;
      const opt = {
        margin: [0.5, 0.5, 0.5, 0.5],
        filename: `Appointment_${appointment.cardNumber || appointment.id}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
      };
      await html2pdf().set(opt).from(element).save();
      toast.dismiss(loadingToast);
      toast.success(t("appointmentcard.successDownload"));
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.dismiss(loadingToast);
      toast.error("Gagal membuat PDF otomatis. Menggunakan print dialog...");
      const originalTitle = document.title;
      document.title = `Appointment_${appointment.cardNumber || appointment.id}`;
      window.print();
      setTimeout(() => {
        document.title = originalTitle;
      }, 500);
      toast.info('Silakan pilih "Save as PDF" pada dialog print', {
        duration: 5000,
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            margin: 0;
            padding: 20px;
            background: white;
          }
          .no-print, button, .action-buttons, .fixed, .sticky {
            display: none !important;
          }
          .bg-slate-900, .bg-white {
            background-color: white !important;
          }
          .text-white, .text-slate-400, .text-slate-500 {
            color: black !important;
          }
          .shadow-2xl, .shadow-lg, .shadow-xl {
            box-shadow: none !important;
          }
          .border, .border-slate-100, .border-slate-200 {
            border-color: #ccc !important;
          }
        }
      `}</style>

      <div className="min-h-screen bg-[#F8F4FC] pb-12">
        <div className="max-w-3xl mx-auto px-4 pt-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="no-print"
          >
            <Button
              variant="ghost"
              onClick={() => navigate("/appointments")}
              className="mb-6 hover:bg-white text-slate-500 font-bold gap-2 rounded-xl"
            >
              <ChevronLeft size={18} /> {t("appointmentcard.back")}
            </Button>
          </motion.div>

          <motion.div
            ref={cardRef}
            className="print-area"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-white">
              {/* Header Section */}
              <div className="relative bg-slate-900 p-8 md:p-12 overflow-hidden print:bg-white">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#7CB7C5] rounded-full blur-[100px] opacity-20 -mr-20 -mt-20 print:hidden" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#7CB7C5] rounded-full blur-[60px] opacity-10 -ml-10 -mb-10 print:hidden" />
                <div className="relative flex flex-col md:flex-row justify-between items-center gap-8">
                  <div className="text-center md:text-left space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7CB7C5]/20 text-[#7CB7C5] text-[10px] font-black uppercase tracking-widest border border-[#7CB7C5]/30 print:border-black print:text-black print:bg-gray-100">
                      {t("appointmentcard.offdoc")}
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight print:text-black">
                      {t("appointmentcard.Appointment")}{" "}
                      <span className="text-[#7CB7C5] print:text-black">
                        {t("appointmentcard.card")}
                      </span>
                    </h1>
                    <p className="text-slate-400 font-mono text-sm tracking-widest print:text-black">
                      {t("appointmentcard.idno")} {appointment.cardNumber}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-3xl shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500 print:shadow-none print:rotate-0">
                    <div className="p-2 border-2 border-slate-50 rounded-2xl">
                      <QRCode
                        value={appointment.cardNumber || appointment.id}
                        size={100}
                        fgColor="#0f172a"
                      />
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 text-center mt-2 tracking-tighter print:text-black">
                      {t("appointmentcard.scan")}
                    </p>
                  </div>
                </div>
              </div>

              <CardContent className="p-8 md:p-12 space-y-10">
                {/* Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  {/* Left Column: People */}
                  <div className="space-y-8">
                    <section>
                      <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#7CB7C5] mb-4 flex items-center gap-2 print:text-black">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#7CB7C5] print:bg-black" />{" "}
                        {t("appointmentcard.infoPatient")}
                      </h3>
                      <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 print:border-gray-300 print:bg-gray-50">
                        <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-slate-400">
                          <User size={22} />
                        </div>
                        <span className="font-black text-slate-800 text-lg">
                          {t("appointmentcard.currentUser")}
                        </span>
                      </div>
                    </section>
                    <section>
                      <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#7CB7C5] mb-4 flex items-center gap-2 print:text-black">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#7CB7C5] print:bg-black" />{" "}
                        {t("appointmentcard.infoDoctor")}
                      </h3>
                      <div className="flex items-center gap-5">
                        <div className="relative">
                          <div className="w-20 h-20 bg-gradient-to-br from-[#7CB7C5] to-[#6AA6B4] rounded-3xl flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-[#7CB7C5]/30 print:bg-gray-800 print:text-white print:shadow-none">
                            {appointment.doctorName.charAt(0)}
                          </div>
                          <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-xl shadow-lg flex items-center justify-center print:hidden">
                            <ShieldCheck size={16} className="text-[#7CB7C5]" />
                          </div>
                        </div>
                        <div>
                          <p className="font-black text-xl text-slate-900 tracking-tight">
                            {appointment.doctorName}
                          </p>
                          <p className="text-[#7CB7C5] font-bold text-sm print:text-black">
                            {appointment.doctorSpecialty}
                          </p>
                          <p className="text-slate-400 text-xs font-medium uppercase mt-1 tracking-wider">
                            {appointment.department}
                          </p>
                        </div>
                      </div>
                    </section>
                  </div>
                  {/* Right Column: Details */}
                  <div className="bg-slate-50 rounded-[2rem] p-8 space-y-6 border border-slate-100 relative overflow-hidden print:bg-gray-50 print:border-gray-300">
                    <div className="absolute top-0 right-0 p-4 print:hidden">
                      <Clock size={40} className="text-slate-200 opacity-50" />
                    </div>
                    <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">
                      {t("appointmentcard.appDetails")}
                    </h3>
                    <div className="space-y-6 relative">
                      <div className="flex items-start gap-4">
                        <div className="mt-1 bg-white p-2 rounded-lg shadow-sm">
                          <Calendar className="w-5 h-5 text-[#7CB7C5]" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            {t("appointmentcard.date")}
                          </p>
                          <p className="font-black text-slate-800">
                            {format(appointment.date, "EEEE, MMMM d, yyyy")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4">
                        <div className="mt-1 bg-white p-2 rounded-lg shadow-sm">
                          <Clock className="w-5 h-5 text-[#7CB7C5]" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            {t("appointmentcard.time")}
                          </p>
                          <p className="font-black text-slate-800">
                            {appointment.time}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4">
                        <div className="mt-1 bg-white p-2 rounded-lg shadow-sm">
                          <MapPin className="w-5 h-5 text-[#7CB7C5]" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            {t("appointmentcard.location")}
                          </p>
                          <p className="font-black text-slate-800">
                            {appointment.location}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reasons & Status */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-slate-100">
                  <div className="md:col-span-2 space-y-4">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-[#7CB7C5] uppercase tracking-widest">
                        {t("appointmentcard.reason")}
                      </p>
                      <p className="text-slate-700 font-medium leading-relaxed italic">
                        "{appointment.reason}"
                      </p>
                    </div>
                    {appointment.notes && (
                      <div className="space-y-1 pt-2">
                        <p className="text-[10px] font-black text-[#7CB7C5] uppercase tracking-widest">
                          {t("appointmentcard.addNotes")}
                        </p>
                        <p className="text-slate-600 font-medium text-sm leading-relaxed">
                          {appointment.notes}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col justify-center items-center md:items-end gap-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {t("appointmentcard.status")}
                    </p>
                    <div
                      className={`px-6 py-3 rounded-2xl font-black text-xs tracking-[0.15em] border ${
                        appointment.status === "confirmed"
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                          : appointment.status === "pending"
                            ? "bg-amber-50 text-amber-600 border-amber-100"
                            : appointment.status === "completed"
                              ? "bg-blue-50 text-blue-600 border-blue-100"
                              : "bg-red-50 text-red-600 border-red-100"
                      }`}
                    >
                      {appointment.status.toUpperCase()}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* ========== AREA TOMBOL ========== */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 no-print"
          >
            {/* TOMBOL ADD TO CALENDAR */}
            <Button
              onClick={handleAddToCalendar}
              variant="outline"
              className="h-14 rounded-2xl border-2 border-slate-200 font-bold hover:bg-slate-50 transition-all text-slate-700"
            >
              <Plus className="w-4 h-4 mr-2 stroke-[3]" />{" "}
              {t("appointmentcard.calender")}
            </Button>

            {/* TOMBOL DOWNLOAD (opsional) */}
            <Button
              onClick={handleDownload}
              disabled={isDownloading}
              variant="outline"
              className="h-14 rounded-2xl border-2 border-slate-200 font-bold hover:bg-slate-50 transition-all text-slate-700"
            >
              <Download className="w-4 h-4 mr-2 stroke-[3]" />{" "}
              {isDownloading ? "Mengunduh..." : t("appointmentcard.download")}
            </Button>

            {/* TOMBOL CANCEL – hanya muncul jika status belum cancelled/completed */}
            {appointment.status !== "cancelled" &&
              appointment.status !== "completed" && (
                <Button
                  onClick={handleCancel}
                  variant="destructive"
                  className="h-14 rounded-2xl font-bold bg-red-50 hover:bg-red-500 text-red-500 hover:text-white border-none transition-all duration-300"
                >
                  {t("appointmentcard.cancel")}
                </Button>
              )}
          </motion.div>

          {/* Footer Bantuan (opsional) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="no-print"
          >
            <Card className="mt-8 border-none bg-white/50 backdrop-blur-md rounded-3xl overflow-hidden shadow-sm">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
                  <div className="w-12 h-12 bg-[#7CB7C5]/10 rounded-2xl flex items-center justify-center">
                    <Phone size={20} className="text-[#7CB7C5]" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-black text-slate-800 text-sm tracking-tight">
                      {t("appointmentcard.help")}
                    </h4>
                    <p className="text-xs text-slate-500 font-medium">
                      {t("appointmentcard.question")}{" "}
                      <a
                        href="tel:1234567890"
                        className="text-[#7CB7C5] font-black decoration-2 underline-offset-4 hover:underline"
                      >
                        +(123) 456-7890
                      </a>
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-xl hover:bg-slate-100"
                  >
                    <Mail size={18} className="text-slate-400" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </>
  );
}


// import { useParams, useNavigate } from "react-router";
// import { useRef, useState, useEffect } from "react";
// import { Button } from "../components/ui/button";
// import { Card, CardContent } from "../components/ui/card";
// import {
//   Calendar,
//   Clock,
//   MapPin,
//   User,
//   Phone,
//   Download,
//   Plus,
//   ChevronLeft,
//   ShieldCheck,
//   Mail,
//   Loader2,
// } from "lucide-react";
// import { useLanguage } from "../context/LanguageContext";
// import { format } from "date-fns";
// import { toast } from "sonner";
// import QRCode from "react-qr-code";
// import { motion } from "motion/react";
// import html2pdf from "html2pdf.js";

// // API Base URL
// const API_BASE_URL = 'https://api.medicares.site/api';

// export default function AppointmentCard() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const { t } = useLanguage();
//   const cardRef = useRef<HTMLDivElement>(null);
//   const [isDownloading, setIsDownloading] = useState(false);

//   // State untuk data dari API
//   const [appointment, setAppointment] = useState<any>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [isCancelling, setIsCancelling] = useState(false);
//   const [calendarLink, setCalendarLink] = useState<string | null>(null);

//   // Fetch appointment detail
//   useEffect(() => {
//     const fetchAppointment = async () => {
//       if (!id) {
//         setError("Appointment ID is required");
//         setLoading(false);
//         return;
//       }

//       try {
//         const token = localStorage.getItem("token");
//         if (!token) {
//           setError("Please login to view appointment");
//           setLoading(false);
//           return;
//         }

//         // GET /api/appointments/:id
//         const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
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
//           throw new Error(errData.message || 'Failed to fetch appointment');
//         }

//         const result = await response.json();
//         const data = result.data || result;

//         // Map API fields to UI expected fields
//         const formatted = {
//           id: data.id || data._id,
//           doctorId: data.doctorId || data.doctor_id,
//           doctorName: data.doctorName || data.doctor_name || 'Unknown Doctor',
//           doctorSpecialty: data.doctorSpecialty || data.doctor_specialty || 'General',
//           date: data.date || data.appointment_date || new Date().toISOString(),
//           time: data.time || data.appointment_time || '09:00 AM',
//           department: data.department || 'General',
//           reason: data.reason || 'No reason provided',
//           location: data.location || 'Hospital',
//           status: data.status || 'pending',
//           notes: data.notes || '',
//           cardNumber: data.cardNumber || data.card_number || data.id?.slice(0, 8) || 'N/A',
//           createdAt: data.createdAt || data.created_at,
//           updatedAt: data.updatedAt || data.updated_at,
//         };

//         setAppointment(formatted);

//         // Optionally fetch calendar link
//         try {
//           const calRes = await fetch(`${API_BASE_URL}/appointments/${id}/calendar`, {
//             headers: { 'Authorization': `Bearer ${token}` },
//           });
//           if (calRes.ok) {
//             const calData = await calRes.json();
//             setCalendarLink(calData.data?.link || calData.link || null);
//           }
//         } catch (calErr) {
//           // calendar link optional, ignore error
//         }

//       } catch (err: any) {
//         console.error('Fetch error:', err);
//         setError(err.message || 'Failed to load appointment');
//         toast.error(err.message || 'Failed to load appointment');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchAppointment();
//   }, [id, navigate]);

//   // ===== CANCEL APPOINTMENT =====
//   const handleCancel = async () => {
//     if (!appointment) return;
//     if (!confirm(t("appointmentcard.cancelConfirm") || "Are you sure you want to cancel this appointment?")) {
//       return;
//     }

//     setIsCancelling(true);
//     try {
//       const token = localStorage.getItem("token");
//       if (!token) {
//         toast.error("Please login to cancel appointment");
//         navigate('/auth/login');
//         return;
//       }

//       // PATCH /api/appointments/:id/cancel
//       const response = await fetch(`${API_BASE_URL}/appointments/${appointment.id}/cancel`, {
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

//       // Update local status
//       setAppointment(prev => ({ ...prev, status: 'cancelled' }));
//       toast.success(t("appointmentcard.cancelled") || "Appointment cancelled successfully");
//       // Navigate after a moment
//       setTimeout(() => navigate("/appointments"), 1500);
//     } catch (err: any) {
//       console.error('Cancel error:', err);
//       toast.error(err.message || 'Failed to cancel appointment');
//     } finally {
//       setIsCancelling(false);
//     }
//   };

//   // ===== ADD TO CALENDAR =====
//   const handleAddToCalendar = () => {
//     // If calendar link from API, open it
//     if (calendarLink) {
//       window.open(calendarLink, '_blank');
//       toast.success(t("appointmentcard.success") || "Calendar link opened");
//       return;
//     }

//     // Fallback: generate ICS locally
//     try {
//       const apt = appointment;
//       const dateObj = new Date(apt.date);
//       const [hourStr, minuteStr, period] = apt.time.match(/(\d+):(\d+)\s*(AM|PM)/)?.slice(1) || ['09', '00', 'AM'];
//       let hour = parseInt(hourStr);
//       if (period === 'PM' && hour !== 12) hour += 12;
//       if (period === 'AM' && hour === 12) hour = 0;
//       const startDate = new Date(dateObj);
//       startDate.setHours(hour, parseInt(minuteStr), 0, 0);
//       const endDate = new Date(startDate);
//       endDate.setHours(startDate.getHours() + 1);

//       const formatICS = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

//       const icsContent = [
//         'BEGIN:VCALENDAR',
//         'VERSION:2.0',
//         'PRODID:-//Medicare//Appointment//EN',
//         'BEGIN:VEVENT',
//         `UID:${apt.id}@medicare`,
//         `DTSTAMP:${formatICS(new Date())}`,
//         `DTSTART:${formatICS(startDate)}`,
//         `DTEND:${formatICS(endDate)}`,
//         `SUMMARY:Appointment with ${apt.doctorName}`,
//         `DESCRIPTION:${apt.reason || 'Medical appointment'}`,
//         `LOCATION:${apt.location}`,
//         'END:VEVENT',
//         'END:VCALENDAR',
//       ].join('\n');

//       const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
//       const url = URL.createObjectURL(blob);
//       const link = document.createElement('a');
//       link.href = url;
//       link.download = `appointment_${apt.id}.ics`;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       URL.revokeObjectURL(url);

//       toast.success(t("appointmentcard.success") || "Appointment added to calendar!");
//     } catch (err) {
//       console.error('ICS error:', err);
//       toast.error(t("appointmentcard.calendarError") || "Failed to generate calendar file.");
//     }
//   };

//   // ===== DOWNLOAD PDF =====
//   const handleDownload = async () => {
//     if (!cardRef.current) {
//       toast.error("Card element not found");
//       return;
//     }

//     setIsDownloading(true);
//     const loadingToast = toast.loading("Membuat PDF, harap tunggu...");

//     try {
//       const element = cardRef.current;
//       const opt = {
//         margin: [0.5, 0.5, 0.5, 0.5],
//         filename: `Appointment_${appointment.cardNumber || appointment.id}.pdf`,
//         image: { type: "jpeg", quality: 0.98 },
//         html2canvas: { scale: 2, useCORS: true, logging: false },
//         jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
//       };
//       await html2pdf().set(opt).from(element).save();
//       toast.dismiss(loadingToast);
//       toast.success(t("appointmentcard.successDownload") || "PDF downloaded successfully");
//     } catch (error) {
//       console.error("PDF generation error:", error);
//       toast.dismiss(loadingToast);
//       toast.error("Gagal membuat PDF otomatis. Menggunakan print dialog...");
//       // Fallback: print
//       const originalTitle = document.title;
//       document.title = `Appointment_${appointment.cardNumber || appointment.id}`;
//       window.print();
//       setTimeout(() => {
//         document.title = originalTitle;
//       }, 500);
//       toast.info('Silakan pilih "Save as PDF" pada dialog print', { duration: 5000 });
//     } finally {
//       setIsDownloading(false);
//     }
//   };

//   // ===== LOADING / ERROR =====
//   if (loading) {
//     return (
//       <div className="min-h-[60vh] flex flex-col items-center justify-center container mx-auto px-4 py-8 text-center">
//         <Loader2 className="w-12 h-12 animate-spin text-[#7CB7C5] mb-4" />
//         <p className="text-slate-500 font-medium">Loading appointment...</p>
//       </div>
//     );
//   }

//   if (error || !appointment) {
//     return (
//       <div className="min-h-[60vh] flex flex-col items-center justify-center container mx-auto px-4 py-8 text-center">
//         <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
//           <ShieldCheck className="w-10 h-10 text-slate-300" />
//         </div>
//         <p className="text-gray-500 text-lg font-medium">
//           {error || t("appointmentcard.notfound") || "Appointment not found"}
//         </p>
//         <Button
//           onClick={() => navigate("/appointments")}
//           className="mt-6 rounded-xl px-8 bg-[#7CB7C5] hover:bg-[#6AA6B4]"
//         >
//           {t("appointmentcard.back") || "Back to Appointments"}
//         </Button>
//       </div>
//     );
//   }

//   // ===== RENDER =====
//   const isCancellable = appointment.status !== "cancelled" && appointment.status !== "completed";

//   return (
//     <>
//       <style>{`
//         @media print {
//           body * {
//             visibility: hidden;
//           }
//           .print-area, .print-area * {
//             visibility: visible;
//           }
//           .print-area {
//             position: absolute;
//             top: 0;
//             left: 0;
//             width: 100%;
//             margin: 0;
//             padding: 20px;
//             background: white;
//           }
//           .no-print, button, .action-buttons, .fixed, .sticky {
//             display: none !important;
//           }
//           .bg-slate-900, .bg-white {
//             background-color: white !important;
//           }
//           .text-white, .text-slate-400, .text-slate-500 {
//             color: black !important;
//           }
//           .shadow-2xl, .shadow-lg, .shadow-xl {
//             box-shadow: none !important;
//           }
//           .border, .border-slate-100, .border-slate-200 {
//             border-color: #ccc !important;
//           }
//         }
//       `}</style>

//       <div className="min-h-screen bg-[#F8F4FC] pb-12">
//         <div className="max-w-3xl mx-auto px-4 pt-8">
//           <motion.div
//             initial={{ opacity: 0, x: -20 }}
//             animate={{ opacity: 1, x: 0 }}
//             className="no-print"
//           >
//             <Button
//               variant="ghost"
//               onClick={() => navigate("/appointments")}
//               className="mb-6 hover:bg-white text-slate-500 font-bold gap-2 rounded-xl"
//             >
//               <ChevronLeft size={18} /> {t("appointmentcard.back") || "Back"}
//             </Button>
//           </motion.div>

//           <motion.div
//             ref={cardRef}
//             className="print-area"
//             initial={{ opacity: 0, y: 30 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.5 }}
//           >
//             <Card className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-white">
//               {/* Header Section */}
//               <div className="relative bg-slate-900 p-8 md:p-12 overflow-hidden print:bg-white">
//                 <div className="absolute top-0 right-0 w-64 h-64 bg-[#7CB7C5] rounded-full blur-[100px] opacity-20 -mr-20 -mt-20 print:hidden" />
//                 <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#7CB7C5] rounded-full blur-[60px] opacity-10 -ml-10 -mb-10 print:hidden" />
//                 <div className="relative flex flex-col md:flex-row justify-between items-center gap-8">
//                   <div className="text-center md:text-left space-y-2">
//                     <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7CB7C5]/20 text-[#7CB7C5] text-[10px] font-black uppercase tracking-widest border border-[#7CB7C5]/30 print:border-black print:text-black print:bg-gray-100">
//                       {t("appointmentcard.offdoc") || "Official Document"}
//                     </div>
//                     <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight print:text-black">
//                       {t("appointmentcard.Appointment") || "Appointment"}{" "}
//                       <span className="text-[#7CB7C5] print:text-black">
//                         {t("appointmentcard.card") || "Card"}
//                       </span>
//                     </h1>
//                     <p className="text-slate-400 font-mono text-sm tracking-widest print:text-black">
//                       {t("appointmentcard.idno") || "ID"} {appointment.cardNumber}
//                     </p>
//                   </div>
//                   <div className="bg-white p-4 rounded-3xl shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500 print:shadow-none print:rotate-0">
//                     <div className="p-2 border-2 border-slate-50 rounded-2xl">
//                       <QRCode
//                         value={appointment.cardNumber || appointment.id}
//                         size={100}
//                         fgColor="#0f172a"
//                       />
//                     </div>
//                     <p className="text-[10px] font-bold text-slate-400 text-center mt-2 tracking-tighter print:text-black">
//                       {t("appointmentcard.scan") || "SCAN ME"}
//                     </p>
//                   </div>
//                 </div>
//               </div>

//               <CardContent className="p-8 md:p-12 space-y-10">
//                 {/* Info Grid */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
//                   {/* Left Column: People */}
//                   <div className="space-y-8">
//                     <section>
//                       <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#7CB7C5] mb-4 flex items-center gap-2 print:text-black">
//                         <div className="w-1.5 h-1.5 rounded-full bg-[#7CB7C5] print:bg-black" />{" "}
//                         {t("appointmentcard.infoPatient") || "Patient"}
//                       </h3>
//                       <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 print:border-gray-300 print:bg-gray-50">
//                         <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-slate-400">
//                           <User size={22} />
//                         </div>
//                         <span className="font-black text-slate-800 text-lg">
//                           {t("appointmentcard.currentUser") || "You"}
//                         </span>
//                       </div>
//                     </section>
//                     <section>
//                       <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#7CB7C5] mb-4 flex items-center gap-2 print:text-black">
//                         <div className="w-1.5 h-1.5 rounded-full bg-[#7CB7C5] print:bg-black" />{" "}
//                         {t("appointmentcard.infoDoctor") || "Doctor"}
//                       </h3>
//                       <div className="flex items-center gap-5">
//                         <div className="relative">
//                           <div className="w-20 h-20 bg-gradient-to-br from-[#7CB7C5] to-[#6AA6B4] rounded-3xl flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-[#7CB7C5]/30 print:bg-gray-800 print:text-white print:shadow-none">
//                             {appointment.doctorName.charAt(0)}
//                           </div>
//                           <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-xl shadow-lg flex items-center justify-center print:hidden">
//                             <ShieldCheck size={16} className="text-[#7CB7C5]" />
//                           </div>
//                         </div>
//                         <div>
//                           <p className="font-black text-xl text-slate-900 tracking-tight">
//                             {appointment.doctorName}
//                           </p>
//                           <p className="text-[#7CB7C5] font-bold text-sm print:text-black">
//                             {appointment.doctorSpecialty}
//                           </p>
//                           <p className="text-slate-400 text-xs font-medium uppercase mt-1 tracking-wider">
//                             {appointment.department}
//                           </p>
//                         </div>
//                       </div>
//                     </section>
//                   </div>
//                   {/* Right Column: Details */}
//                   <div className="bg-slate-50 rounded-[2rem] p-8 space-y-6 border border-slate-100 relative overflow-hidden print:bg-gray-50 print:border-gray-300">
//                     <div className="absolute top-0 right-0 p-4 print:hidden">
//                       <Clock size={40} className="text-slate-200 opacity-50" />
//                     </div>
//                     <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">
//                       {t("appointmentcard.appDetails") || "Appointment Details"}
//                     </h3>
//                     <div className="space-y-6 relative">
//                       <div className="flex items-start gap-4">
//                         <div className="mt-1 bg-white p-2 rounded-lg shadow-sm">
//                           <Calendar className="w-5 h-5 text-[#7CB7C5]" />
//                         </div>
//                         <div>
//                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
//                             {t("appointmentcard.date") || "Date"}
//                           </p>
//                           <p className="font-black text-slate-800">
//                             {format(new Date(appointment.date), "EEEE, MMMM d, yyyy")}
//                           </p>
//                         </div>
//                       </div>
//                       <div className="flex items-start gap-4">
//                         <div className="mt-1 bg-white p-2 rounded-lg shadow-sm">
//                           <Clock className="w-5 h-5 text-[#7CB7C5]" />
//                         </div>
//                         <div>
//                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
//                             {t("appointmentcard.time") || "Time"}
//                           </p>
//                           <p className="font-black text-slate-800">
//                             {appointment.time}
//                           </p>
//                         </div>
//                       </div>
//                       <div className="flex items-start gap-4">
//                         <div className="mt-1 bg-white p-2 rounded-lg shadow-sm">
//                           <MapPin className="w-5 h-5 text-[#7CB7C5]" />
//                         </div>
//                         <div>
//                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
//                             {t("appointmentcard.location") || "Location"}
//                           </p>
//                           <p className="font-black text-slate-800">
//                             {appointment.location}
//                           </p>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Reasons & Status */}
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-slate-100">
//                   <div className="md:col-span-2 space-y-4">
//                     <div className="space-y-1">
//                       <p className="text-[10px] font-black text-[#7CB7C5] uppercase tracking-widest">
//                         {t("appointmentcard.reason") || "Reason"}
//                       </p>
//                       <p className="text-slate-700 font-medium leading-relaxed italic">
//                         "{appointment.reason}"
//                       </p>
//                     </div>
//                     {appointment.notes && (
//                       <div className="space-y-1 pt-2">
//                         <p className="text-[10px] font-black text-[#7CB7C5] uppercase tracking-widest">
//                           {t("appointmentcard.addNotes") || "Additional Notes"}
//                         </p>
//                         <p className="text-slate-600 font-medium text-sm leading-relaxed">
//                           {appointment.notes}
//                         </p>
//                       </div>
//                     )}
//                   </div>
//                   <div className="flex flex-col justify-center items-center md:items-end gap-2">
//                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
//                       {t("appointmentcard.status") || "Status"}
//                     </p>
//                     <div
//                       className={`px-6 py-3 rounded-2xl font-black text-xs tracking-[0.15em] border ${
//                         appointment.status === "confirmed"
//                           ? "bg-emerald-50 text-emerald-600 border-emerald-100"
//                           : appointment.status === "pending"
//                             ? "bg-amber-50 text-amber-600 border-amber-100"
//                             : appointment.status === "completed"
//                               ? "bg-blue-50 text-blue-600 border-blue-100"
//                               : appointment.status === "cancelled"
//                                 ? "bg-red-50 text-red-600 border-red-100"
//                                 : "bg-slate-50 text-slate-600 border-slate-100"
//                       }`}
//                     >
//                       {appointment.status.toUpperCase()}
//                     </div>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           </motion.div>

//           {/* ========== ACTION BUTTONS ========== */}
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.4 }}
//             className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 no-print"
//           >
//             {/* ADD TO CALENDAR */}
//             <Button
//               onClick={handleAddToCalendar}
//               variant="outline"
//               className="h-14 rounded-2xl border-2 border-slate-200 font-bold hover:bg-slate-50 transition-all text-slate-700"
//             >
//               <Plus className="w-4 h-4 mr-2 stroke-[3]" />{" "}
//               {t("appointmentcard.calender") || "Add to Calendar"}
//             </Button>

//             {/* DOWNLOAD PDF */}
//             <Button
//               onClick={handleDownload}
//               disabled={isDownloading}
//               variant="outline"
//               className="h-14 rounded-2xl border-2 border-slate-200 font-bold hover:bg-slate-50 transition-all text-slate-700"
//             >
//               <Download className="w-4 h-4 mr-2 stroke-[3]" />{" "}
//               {isDownloading ? "Mengunduh..." : t("appointmentcard.download") || "Download PDF"}
//             </Button>

//             {/* CANCEL – only if cancellable */}
//             {isCancellable && (
//               <Button
//                 onClick={handleCancel}
//                 disabled={isCancelling}
//                 variant="destructive"
//                 className="h-14 rounded-2xl font-bold bg-red-50 hover:bg-red-500 text-red-500 hover:text-white border-none transition-all duration-300 disabled:opacity-50"
//               >
//                 {isCancelling ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
//                 {t("appointmentcard.cancel") || "Cancel Appointment"}
//               </Button>
//             )}
//           </motion.div>

//           {/* Footer */}
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.6 }}
//             className="no-print"
//           >
//             <Card className="mt-8 border-none bg-white/50 backdrop-blur-md rounded-3xl overflow-hidden shadow-sm">
//               <CardContent className="p-6">
//                 <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
//                   <div className="w-12 h-12 bg-[#7CB7C5]/10 rounded-2xl flex items-center justify-center">
//                     <Phone size={20} className="text-[#7CB7C5]" />
//                   </div>
//                   <div className="flex-1">
//                     <h4 className="font-black text-slate-800 text-sm tracking-tight">
//                       {t("appointmentcard.help") || "Need Help?"}
//                     </h4>
//                     <p className="text-xs text-slate-500 font-medium">
//                       {t("appointmentcard.question") || "Questions about your appointment?"}{" "}
//                       <a
//                         href="tel:1234567890"
//                         className="text-[#7CB7C5] font-black decoration-2 underline-offset-4 hover:underline"
//                       >
//                         +(123) 456-7890
//                       </a>
//                     </p>
//                   </div>
//                   <Button
//                     size="icon"
//                     variant="ghost"
//                     className="rounded-xl hover:bg-slate-100"
//                   >
//                     <Mail size={18} className="text-slate-400" />
//                   </Button>
//                 </div>
//               </CardContent>
//             </Card>
//           </motion.div>
//         </div>
//       </div>
//     </>
//   );
// }