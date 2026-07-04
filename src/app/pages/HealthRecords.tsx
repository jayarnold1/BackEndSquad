import { useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { healthRecordApi } from "../../Services/api";
import { useHealth } from "../context/HealthContext";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import {
  FileText,
  Download,
  Activity,
  Heart,
  Pill,
  TestTube,
  User,
  XCircle,
  Clock,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  Microscope,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { useLanguage } from "../context/LanguageContext"; // <-- tambahkan import

export default function HealthRecords() {
  const { user } = useAuth();
  const { records: healthRecords } = useHealth();
  const { t } = useLanguage(); // <-- ambil fungsi t
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(
    null,
  );
  const [activeTab, setActiveTab] = useState("records");
  const reportRef = useRef<HTMLDivElement>(null);

  // --- DATA MOCKING & MAPPING LOGIC (sama) ---
  const defaultRecords = [
    {
      id: 1,
      name: "Ahmad Faisal",
      bloodType: "A+",
      date: "2026-04-20",
      type: "Check-up",
      doctor: "Dr. Sarah Johnson",
      department: "Cardiology",
      bloodPressure: "120/80",
      heartRate: "75",
      temperature: "36.5",
      diagnosis: "Regular checkup - Normal",
      prescription:
        "Vitamin D3 (1000 IU - 1x Sehari - 30 Hari), Omega-3 (500mg - 2x Sehari - Habiskan)",
    },
    {
      id: 2,
      name: "Siti Aminah",
      bloodType: "O+",
      date: "2026-03-15",
      type: "Lab Test",
      doctor: "Dr. Michael Chen",
      department: "Internal Medicine",
      bloodPressure: "118/78",
      heartRate: "72",
      temperature: "36.6",
      diagnosis: "Blood test results normal",
      prescription: "Paracetamol (500mg - 3x Sehari - Jika Demam)",
    },
  ];

  const mappedHealthRecords = healthRecords.map((item: any) => ({
    id: 999,
    name: user?.fullName || "Self Monitoring",
    bloodType: "-",
    date: item.date,
    type: "Self Check",
    doctor: "Self Monitoring",
    department: "General",
    bloodPressure: item.bloodPressure || "-",
    heartRate: item.heartRate || "-",
    temperature: item.temperature || "-",
    diagnosis: item.symptoms || "No symptoms reported",
    prescription: item.notes || "-",
  }));

  const allRecords = [...mappedHealthRecords, ...defaultRecords];
  const officialPatients = Array.from(
    new Map(defaultRecords.map((p) => [p.id, p])).values(),
  );
  const filteredRecords = selectedPatientId
    ? allRecords.filter((r) => r.id === selectedPatientId)
    : allRecords;

  // Prescription parser
  const prescriptions = Array.from(
    new Map(
      filteredRecords
        .filter((r) => {
          const p = r.prescription?.toLowerCase().trim();
          return (
            p && p !== "-" && !p.includes("no prescription") && p !== "none"
          );
        })
        .flatMap((r) =>
          r.prescription.split(",").map((item: string) => {
            const raw = item.trim();
            const match = raw.match(
              /(.+?)\s*\((.+?)\s*-\s*(.+?)\s*-\s*(.+?)\)/,
            );
            if (match)
              return {
                name: match[1].trim(),
                patient: r.name,
                dosage: match[2].trim(),
                frequency: match[3].trim(),
                duration: match[4].trim(),
              };
            return {
              name: raw,
              patient: r.name,
              dosage: "Sesuai Petunjuk",
              frequency: "1x Sehari",
              duration: "-",
            };
          }),
        )
        .map((p) => [p.name + p.patient, p]),
    ).values(),
  );

  // Fungsi download Full Report via print
  const handleDownloadReport = () => {
    if (!reportRef.current) {
      toast.error("Report area not found");
      return;
    }
    const originalTitle = document.title;
    const patientName = selectedPatientId
      ? officialPatients.find((p) => p.id === selectedPatientId)?.name
      : user?.fullName || "All";
    document.title = `Health_Report_${patientName}`;
    window.print();
    setTimeout(() => {
      document.title = originalTitle;
    }, 500);
  };

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-report-area, .print-report-area * {
            visibility: visible;
          }
          .print-report-area {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            margin: 0;
            padding: 20px;
            background: white;
          }
          .no-print, button, .action-buttons, .tabs-list, .patient-selector, .fixed, .sticky, header, footer {
            display: none !important;
          }
          .bg-white, .card, .rounded-2xl, .rounded-3xl {
            background-color: white !important;
            box-shadow: none !important;
            border: 1px solid #ccc !important;
          }
          .text-slate-900, .text-slate-800, .text-slate-700 {
            color: black !important;
          }
          .text-[#7CB7C5] {
            color: black !important;
          }
          .bg-slate-50, .bg-slate-100 {
            background-color: #f9f9f9 !important;
          }
        }
      `}</style>

      <div className="min-h-screen bg-[#F8FAFC] pb-20">
        {/* HEADER SECTION */}
        <div className="bg-white border-b border-slate-200 pt-12 pb-16 px-4 mb-[-4rem] no-print">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7CB7C5]/10 text-[#7CB7C5] text-xs font-bold uppercase tracking-wider">
                <ShieldCheck size={14} /> {t("records.official")}
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
                {t("records.title1")}{" "}
                <span className="text-[#7CB7C5]">
                  {t("records.title2")}.
                </span>
              </h1>
              <p className="text-slate-500 font-medium italic">
                "{t("records.subtitle")}"
              </p>
            </motion.div>

            {selectedPatientId && (
              <Button
                variant="outline"
                size="lg"
                className="rounded-2xl border-rose-100 text-rose-500 hover:bg-rose-50 font-bold"
                onClick={() => setSelectedPatientId(null)}
              >
                <XCircle className="w-5 h-5 mr-2" /> {t("records.clearFilter")}
              </Button>
            )}
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 mt-20">
          {/* PATIENT SELECTOR CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 patient-selector no-print">
            {officialPatients.map((patient, idx) => (
              <motion.div
                key={patient.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card
                  className={`group cursor-pointer transition-all duration-500 rounded-[2.5rem] border-none shadow-sm hover:shadow-xl overflow-hidden ${
                    selectedPatientId === patient.id
                      ? "ring-4 ring-[#7CB7C5] bg-white"
                      : "bg-white/60 hover:bg-white"
                  }`}
                  onClick={() => setSelectedPatientId(patient.id)}
                >
                  <CardContent className="p-6 flex items-center gap-5">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
                        selectedPatientId === patient.id
                          ? "bg-[#7CB7C5] text-white"
                          : "bg-slate-100 text-slate-400 group-hover:bg-[#7CB7C5]/10 group-hover:text-[#7CB7C5]"
                      }`}
                    >
                      <User size={28} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-black text-slate-900 text-lg tracking-tight">
                        {patient.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className="bg-slate-900 text-white text-[9px] font-black uppercase px-2 rounded-md">
                          {t("records.type")} {patient.bloodType}
                        </Badge>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          {t("records.offPatient")}
                        </span>
                      </div>
                    </div>
                    <ChevronRight
                      size={18}
                      className={`text-slate-300 transition-transform ${selectedPatientId === patient.id ? "translate-x-1 text-[#7CB7C5]" : ""}`}
                    />
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Area yang akan di-print */}
          <div ref={reportRef} className="print-report-area">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="space-y-10"
            >
              <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-auto border-none shadow-inner inline-flex no-print">
                {[
                  { key: "records", label: t("records.medicalHistory") },
                  { key: "prescriptions", label: t("records.prescriptions") },
                  { key: "lab", label: t("records.lab") },
                ].map((tab) => (
                  <TabsTrigger
                    key={tab.key}
                    value={tab.key}
                    className="px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-[#7CB7C5] data-[state=active]:shadow-md transition-all"
                  >
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              <AnimatePresence mode="wait">
                {/* TAB: MEDICAL HISTORY */}
                <TabsContent
                  value="records"
                  className="space-y-6 outline-none focus:ring-0"
                >
                  {filteredRecords.map((record, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Card className="group border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2.5rem] overflow-hidden bg-white">
                        <div className="flex flex-col md:flex-row">
                          <div className="w-full md:w-3 bg-[#7CB7C5]" />
                          <div className="flex-1 p-8">
                            <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-8">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-[#7CB7C5] transition-colors">
                                  <FileText size={24} />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-[10px] font-black text-[#7CB7C5] uppercase tracking-[0.2em]">
                                      {record.type}
                                    </span>
                                    <div className="w-1 h-1 rounded-full bg-slate-300" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                      {record.date}
                                    </span>
                                  </div>
                                  <h3 className="text-xl font-black text-slate-900 tracking-tight">
                                    {record.doctor}
                                  </h3>
                                  <p className="text-xs font-bold text-slate-400">
                                    {record.department} • {record.name}
                                  </p>
                                </div>
                              </div>
                              <Button
                                variant="outline"
                                className="rounded-xl border-slate-100 font-bold text-xs no-print"
                                onClick={handleDownloadReport}
                              >
                                <Download className="w-4 h-4 mr-2" />{" "}
                                {t("records.fullReport")}
                              </Button>
                            </div>

                            {/* Vital Stats Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                              {[
                                {
                                  label: t("health.bloodPressure"),
                                  value: record.bloodPressure,
                                  icon: Heart,
                                  color: "rose",
                                },
                                {
                                  label: t("health.heartRate"),
                                  value: `${record.heartRate} bpm`,
                                  icon: Activity,
                                  color: "blue",
                                },
                                {
                                  label: t("health.temperature"),
                                  value: `${record.temperature}°C`,
                                  icon: TrendingUp,
                                  color: "orange",
                                },
                              ].map((stat, i) => (
                                <div
                                  key={i}
                                  className={`p-4 rounded-3xl bg-${stat.color}-50/50 border border-${stat.color}-100/50 flex items-center gap-4`}
                                >
                                  <div
                                    className={`p-2 rounded-xl bg-white shadow-sm text-${stat.color}-500`}
                                  >
                                    <stat.icon size={18} />
                                  </div>
                                  <div>
                                    <p
                                      className={`text-[9px] font-black text-${stat.color}-600 uppercase tracking-widest mb-0.5`}
                                    >
                                      {stat.label}
                                    </p>
                                    <p className="font-black text-slate-800">
                                      {stat.value}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="space-y-4 pt-6 border-t border-slate-50">
                              <div className="grid md:grid-cols-2 gap-8">
                                <div className="space-y-1">
                                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                    {t("records.diagnosis")}
                                  </p>
                                  <p className="text-sm font-bold text-slate-700 leading-relaxed italic">
                                    "{record.diagnosis}"
                                  </p>
                                </div>
                                <div className="space-y-1">
                                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                    {t("records.instructions")}
                                  </p>
                                  <p className="text-sm font-medium text-slate-600 leading-relaxed">
                                    {record.prescription}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </TabsContent>

                {/* TAB: PRESCRIPTIONS */}
                <TabsContent
                  value="prescriptions"
                  className="outline-none focus:ring-0"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {prescriptions.map((p: any, i: number) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                      >
                        <Card className="relative group border-none shadow-sm hover:shadow-2xl transition-all duration-500 rounded-[2.5rem] bg-white overflow-hidden p-8">
                          <div className="absolute -top-4 -right-4 p-8 opacity-5 text-slate-900 group-hover:scale-110 transition-transform">
                            <Pill size={80} />
                          </div>
                          <div className="relative z-10">
                            <Badge className="bg-blue-50 text-blue-600 border-none mb-4 font-black text-[10px]">
                              {t("records.rxActive")}
                            </Badge>
                            <h3 className="font-black text-2xl text-slate-900 leading-tight mb-1">
                              {p.name}
                            </h3>
                            <p className="text-xs font-bold text-[#7CB7C5] mb-6">
                              {t("records.patient")}: {p.patient}
                            </p>
                            <div className="grid grid-cols-3 gap-3 mb-6">
                              {[
                                { label: t("records.dosage"), val: p.dosage },
                                {
                                  label: t("records.frequency"),
                                  val: p.frequency,
                                },
                                { label: t("records.days"), val: p.duration },
                              ].map((item, idx) => (
                                <div
                                  key={idx}
                                  className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center"
                                >
                                  <p className="text-[8px] font-black text-slate-400 uppercase mb-1">
                                    {item.label}
                                  </p>
                                  <p className="text-[10px] font-black text-slate-800 truncate">
                                    {item.val}
                                  </p>
                                </div>
                              ))}
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold italic">
                              <Clock size={12} className="text-[#7CB7C5]" />
                              {t("records.postMeal")}
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </TabsContent>

                {/* TAB: LAB RESULTS */}
                <TabsContent value="lab" className="outline-none focus:ring-0">
                  <div className="grid gap-4">
                    {filteredRecords
                      .filter((r) => r.type === "Lab Test")
                      .map((r, i) => (
                        <Card
                          key={i}
                          className="border-none shadow-sm hover:shadow-xl transition-all rounded-[2rem] bg-white overflow-hidden p-6"
                        >
                          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex items-center gap-6">
                              <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500 shadow-inner">
                                <Microscope size={32} />
                              </div>
                              <div>
                                <h3 className="font-black text-xl text-slate-900 tracking-tight">
                                  {t("records.labTitle")}
                                </h3>
                                <div className="flex items-center gap-3 mt-1">
                                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    {r.date}
                                  </span>
                                  <div className="w-1 h-1 rounded-full bg-slate-200" />
                                  <span className="text-xs font-bold text-[#7CB7C5] uppercase tracking-widest">
                                    {r.name}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-3 w-full md:w-auto">
                              <Button
                                variant="outline"
                                className="flex-1 md:flex-none rounded-xl font-bold border-slate-100"
                              >
                                <Download size={18} className="mr-2" />{" "}
                                {t("records.downloadPdf")}
                              </Button>
                              <Button className="flex-1 md:flex-none rounded-xl font-black bg-slate-900 text-white">
                                {t("records.viewDetails")}
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                  </div>
                </TabsContent>
              </AnimatePresence>
            </Tabs>
          </div>
        </div>
      </div>
    </>
  );
}