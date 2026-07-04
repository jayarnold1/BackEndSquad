import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import { toast } from "sonner";
import {
  Heart,
  Thermometer,
  Activity,
  Weight,
  Ruler,
  Droplet,
  ChevronLeft,
  Save,
  ClipboardCheck,
  Info,
} from "lucide-react";
import { useHealth } from "../context/HealthContext";
import { useLanguage } from "../context/LanguageContext";
import { motion } from "motion/react";

export default function HealthCheck() {
  const navigate = useNavigate();
  const { addRecord } = useHealth();
  const { t } = useLanguage();

  const [formData, setFormData] = useState({
    bloodPressure: "",
    heartRate: "",
    temperature: "",
    weight: "",
    height: "",
    bloodSugar: "",
    symptoms: "",
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord = {
      id: Date.now(),
      date: new Date().toISOString().split("T")[0],
      type: "Self Check",
      ...formData,
    };
    addRecord(newRecord);
    toast.success(t("health.success"));
    navigate("/health-records");
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Mapping field id ke kunci terjemahan
  const fieldLabels: Record<string, string> = {
    bloodPressure: "health.bloodPressure",
    heartRate: "health.heartRate",
    temperature: "health.temperature",
    weight: "health.weight",
    height: "health.height",
    bloodSugar: "health.bloodSugar",
  };

  // Mapping field id ke placeholder (bisa diterjemahkan jika perlu, tapi tetap gunakan angka saja)
  const fieldPlaceholders: Record<string, string> = {
    bloodPressure: "120/80",
    heartRate: "75",
    temperature: "36.5",
    weight: "70",
    height: "170",
    bloodSugar: "100",
  };

  const inputFields = [
    {
      id: "bloodPressure",
      labelKey: fieldLabels.bloodPressure,
      unit: "mmHg",
      icon: Heart,
      color: "text-rose-500",
      bg: "bg-rose-50",
      placeholder: fieldPlaceholders.bloodPressure,
    },
    {
      id: "heartRate",
      labelKey: fieldLabels.heartRate,
      unit: "bpm",
      icon: Activity,
      color: "text-blue-500",
      bg: "bg-blue-50",
      placeholder: fieldPlaceholders.heartRate,
    },
    {
      id: "temperature",
      labelKey: fieldLabels.temperature,
      unit: "°C",
      icon: Thermometer,
      color: "text-orange-500",
      bg: "bg-orange-50",
      placeholder: fieldPlaceholders.temperature,
    },
    {
      id: "bloodSugar",
      labelKey: fieldLabels.bloodSugar,
      unit: "mg/dL",
      icon: Droplet,
      color: "text-cyan-500",
      bg: "bg-cyan-50",
      placeholder: fieldPlaceholders.bloodSugar,
    },
    {
      id: "weight",
      labelKey: fieldLabels.weight,
      unit: "kg",
      icon: Weight,
      color: "text-indigo-500",
      bg: "bg-indigo-50",
      placeholder: fieldPlaceholders.weight,
    },
    {
      id: "height",
      labelKey: fieldLabels.height,
      unit: "cm",
      icon: Ruler,
      color: "text-emerald-500",
      bg: "bg-emerald-50",
      placeholder: fieldPlaceholders.height,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* HEADER SECTION */}
      <div className="bg-white border-b border-slate-200 pt-12 pb-16 px-4 mb-[-4rem]">
        <div className="max-w-5xl mx-auto space-y-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/dashboard")}
            className="p-0 h-auto text-slate-400 hover:text-[#7CB7C5] hover:bg-transparent gap-2 font-bold transition-colors"
          >
            <ChevronLeft size={18} /> {t("health.back")}
          </Button>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
              {t("health.title")}{" "}
              <span className="text-[#7CB7C5]">{t("health.titleAccent")}</span>
            </h1>
            <p className="text-slate-500 font-medium max-w-2xl mt-2">
              {t("health.desc1")} {t("health.desc2")}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-20">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* VITALS GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {inputFields.map((field, idx) => (
              <motion.div
                key={field.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="border-none shadow-sm hover:shadow-md transition-all rounded-[2rem] overflow-hidden bg-white">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div
                        className={`p-3 rounded-2xl ${field.bg} ${field.color}`}
                      >
                        <field.icon size={24} />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        {field.unit}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <Label
                        htmlFor={field.id}
                        className="font-bold text-slate-700 ml-1"
                      >
                        {t(field.labelKey)}
                      </Label>
                      <Input
                        id={field.id}
                        type={field.id === "bloodPressure" ? "text" : "number"}
                        step="0.1"
                        placeholder={field.placeholder}
                        value={formData[field.id as keyof typeof formData]}
                        onChange={(e) => handleChange(field.id, e.target.value)}
                        className="h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white focus:ring-[#7CB7C5] font-bold text-lg"
                      />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* ADDITIONAL INFO */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="border-none shadow-sm rounded-[2.5rem] bg-white h-full">
                <CardContent className="p-8 space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                      <ClipboardCheck size={20} />
                    </div>
                    <h3 className="font-black text-slate-800 text-xl tracking-tight">
                      {t("health.symptoms")}
                    </h3>
                  </div>
                  <Textarea
                    placeholder={t("health.symptomsPlaceholder")}
                    rows={6}
                    value={formData.symptoms}
                    onChange={(e) => handleChange("symptoms", e.target.value)}
                    className="rounded-[1.5rem] border-slate-100 bg-slate-50 focus:bg-white p-6 resize-none font-medium leading-relaxed"
                  />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="border-none shadow-sm rounded-[2.5rem] bg-white h-full">
                <CardContent className="p-8 space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center">
                      <Info size={20} />
                    </div>
                    <h3 className="font-black text-slate-800 text-xl tracking-tight">
                      {t("health.notes")}
                    </h3>
                  </div>
                  <Textarea
                    placeholder={t("health.notesPlaceholder")}
                    rows={6}
                    value={formData.notes}
                    onChange={(e) => handleChange("notes", e.target.value)}
                    className="rounded-[1.5rem] border-slate-100 bg-slate-50 focus:bg-white p-6 resize-none font-medium leading-relaxed"
                  />
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* ACTIONS */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 pt-4"
          >
            <Button
              type="submit"
              className="flex-1 h-16 rounded-[1.5rem] bg-slate-900 hover:bg-black text-white font-black text-lg shadow-xl shadow-slate-200 transition-all"
            >
              <Save className="mr-2 w-5 h-5" /> {t("health.save")}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/dashboard")}
              className="h-16 px-10 rounded-[1.5rem] border-2 border-slate-200 font-bold text-slate-500 hover:bg-slate-50 transition-all"
            >
              {t("health.discard")}
            </Button>
          </motion.div>
        </form>
      </div>
    </div>
  );
}


// import { useState } from "react";
// import { useNavigate } from "react-router";
// import { Button } from "../components/ui/button";
// import { Card, CardContent } from "../components/ui/card";
// import { Input } from "../components/ui/input";
// import { Textarea } from "../components/ui/textarea";
// import { Label } from "../components/ui/label";
// import { toast } from "sonner";
// import {
//   Heart,
//   Thermometer,
//   Activity,
//   Weight,
//   Ruler,
//   Droplet,
//   ChevronLeft,
//   Save,
//   ClipboardCheck,
//   Info,
//   Loader2,
//   AlertCircle,
// } from "lucide-react";
// import { useHealth } from "../context/HealthContext";
// import { useLanguage } from "../context/LanguageContext";
// import { motion } from "motion/react";

// // API Base URL
// const API_BASE_URL = 'https://api.medicares.site/api';

// export default function HealthCheck() {
//   const navigate = useNavigate();
//   const { addRecord } = useHealth();
//   const { t } = useLanguage();

//   const [formData, setFormData] = useState({
//     bloodPressure: "",
//     heartRate: "",
//     temperature: "",
//     weight: "",
//     height: "",
//     bloodSugar: "",
//     symptoms: "",
//     notes: "",
//   });

//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError(null);
//     setIsSubmitting(true);

//     // Check authentication
//     const token = localStorage.getItem("token");
//     if (!token) {
//       toast.error("Please login to submit health check");
//       navigate("/auth/login");
//       setIsSubmitting(false);
//       return;
//     }

//     try {
//       // 🔥 POST /api/health-check/submit
//       const response = await fetch(`${API_BASE_URL}/health-check/submit`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           'Authorization': `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           bloodPressure: formData.bloodPressure || null,
//           heartRate: formData.heartRate ? Number(formData.heartRate) : null,
//           temperature: formData.temperature ? Number(formData.temperature) : null,
//           weight: formData.weight ? Number(formData.weight) : null,
//           height: formData.height ? Number(formData.height) : null,
//           bloodSugar: formData.bloodSugar ? Number(formData.bloodSugar) : null,
//           symptoms: formData.symptoms || null,
//           notes: formData.notes || null,
//           date: new Date().toISOString().split("T")[0],
//         }),
//       });

//       // Handle 401 Unauthorized
//       if (response.status === 401) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         toast.error("Session expired. Please login again.");
//         navigate("/auth/login");
//         return;
//       }

//       if (!response.ok) {
//         const errorData = await response.json().catch(() => ({}));
//         throw new Error(errorData.message || errorData.error || 'Failed to submit health check');
//       }

//       const result = await response.json();
//       const data = result.data || result;

//       // ✅ Save to local context as backup
//       const newRecord = {
//         id: data.id || Date.now(),
//         date: data.date || new Date().toISOString().split("T")[0],
//         type: "Self Check",
//         ...formData,
//       };
//       addRecord(newRecord);

//       toast.success("Health record submitted successfully!");
//       navigate("/health-records");

//     } catch (err: any) {
//       console.error("Submit error:", err);
//       setError(err.message || "Failed to submit health check");
//       toast.error(err.message || "Failed to submit health check");
      
//       // Fallback: Save locally even if API fails
//       const newRecord = {
//         id: Date.now(),
//         date: new Date().toISOString().split("T")[0],
//         type: "Self Check",
//         ...formData,
//       };
//       addRecord(newRecord);
//       toast.warning("Saved locally - Server connection failed");
//       navigate("/health-records");
      
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const handleChange = (field: string, value: string) => {
//     setFormData((prev) => ({ ...prev, [field]: value }));
//   };

//   const inputFields = [
//     {
//       id: "bloodPressure",
//       label: "Blood Pressure",
//       unit: "mmHg",
//       icon: Heart,
//       color: "text-rose-500",
//       bg: "bg-rose-50",
//       placeholder: "120/80",
//     },
//     {
//       id: "heartRate",
//       label: "Heart Rate",
//       unit: "bpm",
//       icon: Activity,
//       color: "text-blue-500",
//       bg: "bg-blue-50",
//       placeholder: "75",
//     },
//     {
//       id: "temperature",
//       label: "Temperature",
//       unit: "°C",
//       icon: Thermometer,
//       color: "text-orange-500",
//       bg: "bg-orange-50",
//       placeholder: "36.5",
//     },
//     {
//       id: "bloodSugar",
//       label: "Blood Sugar",
//       unit: "mg/dL",
//       icon: Droplet,
//       color: "text-cyan-500",
//       bg: "bg-cyan-50",
//       placeholder: "100",
//     },
//     {
//       id: "weight",
//       label: "Weight",
//       unit: "kg",
//       icon: Weight,
//       color: "text-indigo-500",
//       bg: "bg-indigo-50",
//       placeholder: "70",
//     },
//     {
//       id: "height",
//       label: "Height",
//       unit: "cm",
//       icon: Ruler,
//       color: "text-emerald-500",
//       bg: "bg-emerald-50",
//       placeholder: "170",
//     },
//   ];

//   return (
//     <div className="min-h-screen bg-[#F8FAFC] pb-20">
//       {/* HEADER SECTION */}
//       <div className="bg-white border-b border-slate-200 pt-12 pb-16 px-4 mb-[-4rem]">
//         <div className="max-w-5xl mx-auto space-y-4">
//           <Button
//             variant="ghost"
//             onClick={() => navigate("/dashboard")}
//             className="p-0 h-auto text-slate-400 hover:text-[#7CB7C5] hover:bg-transparent gap-2 font-bold transition-colors"
//           >
//             <ChevronLeft size={18} /> Back to Dashboard
//           </Button>
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//           >
//             <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
//               Health <span className="text-[#7CB7C5]">Check.</span>
//             </h1>
//             <p className="text-slate-500 font-medium max-w-2xl mt-2">
//               Log your daily vitals to keep track of your wellness journey. Data
//               will be securely saved to your medical history.
//             </p>
//           </motion.div>
//         </div>
//       </div>

//       <div className="max-w-5xl mx-auto px-4 mt-20">
//         {/* Error Display */}
//         {error && (
//           <motion.div
//             initial={{ opacity: 0, y: -10 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2"
//           >
//             <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
//             <p className="text-sm text-red-700">{error}</p>
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={() => setError(null)}
//               className="ml-auto text-red-600 hover:text-red-700"
//             >
//               Dismiss
//             </Button>
//           </motion.div>
//         )}

//         <form onSubmit={handleSubmit} className="space-y-8">
//           {/* VITALS GRID */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {inputFields.map((field, idx) => (
//               <motion.div
//                 key={field.id}
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ delay: idx * 0.05 }}
//               >
//                 <Card className="border-none shadow-sm hover:shadow-md transition-all rounded-[2rem] overflow-hidden bg-white">
//                   <CardContent className="p-6 space-y-4">
//                     <div className="flex items-center justify-between">
//                       <div
//                         className={`p-3 rounded-2xl ${field.bg} ${field.color}`}
//                       >
//                         <field.icon size={24} />
//                       </div>
//                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
//                         {field.unit}
//                       </span>
//                     </div>
//                     <div className="space-y-1">
//                       <Label
//                         htmlFor={field.id}
//                         className="font-bold text-slate-700 ml-1"
//                       >
//                         {field.label}
//                       </Label>
//                       <Input
//                         id={field.id}
//                         type={field.id === "bloodPressure" ? "text" : "number"}
//                         step="0.1"
//                         placeholder={field.placeholder}
//                         value={formData[field.id as keyof typeof formData]}
//                         onChange={(e) => handleChange(field.id, e.target.value)}
//                         className="h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white focus:ring-[#7CB7C5] font-bold text-lg"
//                         disabled={isSubmitting}
//                       />
//                     </div>
//                   </CardContent>
//                 </Card>
//               </motion.div>
//             ))}
//           </div>

//           {/* ADDITIONAL INFO */}
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
//             <motion.div
//               initial={{ opacity: 0, x: -20 }}
//               animate={{ opacity: 1, x: 0 }}
//               transition={{ delay: 0.4 }}
//             >
//               <Card className="border-none shadow-sm rounded-[2.5rem] bg-white h-full">
//                 <CardContent className="p-8 space-y-4">
//                   <div className="flex items-center gap-3 mb-2">
//                     <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
//                       <ClipboardCheck size={20} />
//                     </div>
//                     <h3 className="font-black text-slate-800 text-xl tracking-tight">
//                       Symptoms & Feelings
//                     </h3>
//                   </div>
//                   <Textarea
//                     placeholder="Describe any symptoms or discomfort you are experiencing today..."
//                     rows={6}
//                     value={formData.symptoms}
//                     onChange={(e) => handleChange("symptoms", e.target.value)}
//                     className="rounded-[1.5rem] border-slate-100 bg-slate-50 focus:bg-white p-6 resize-none font-medium leading-relaxed"
//                     disabled={isSubmitting}
//                   />
//                 </CardContent>
//               </Card>
//             </motion.div>

//             <motion.div
//               initial={{ opacity: 0, x: 20 }}
//               animate={{ opacity: 1, x: 0 }}
//               transition={{ delay: 0.5 }}
//             >
//               <Card className="border-none shadow-sm rounded-[2.5rem] bg-white h-full">
//                 <CardContent className="p-8 space-y-4">
//                   <div className="flex items-center gap-3 mb-2">
//                     <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center">
//                       <Info size={20} />
//                     </div>
//                     <h3 className="font-black text-slate-800 text-xl tracking-tight">
//                       Additional Notes
//                     </h3>
//                   </div>
//                   <Textarea
//                     placeholder="Any specific notes from your home device or doctor's previous advice..."
//                     rows={6}
//                     value={formData.notes}
//                     onChange={(e) => handleChange("notes", e.target.value)}
//                     className="rounded-[1.5rem] border-slate-100 bg-slate-50 focus:bg-white p-6 resize-none font-medium leading-relaxed"
//                     disabled={isSubmitting}
//                   />
//                 </CardContent>
//               </Card>
//             </motion.div>
//           </div>

//           {/* ACTIONS */}
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.6 }}
//             className="flex flex-col sm:flex-row gap-4 pt-4"
//           >
//             <Button
//               type="submit"
//               disabled={isSubmitting}
//               className="flex-1 h-16 rounded-[1.5rem] bg-slate-900 hover:bg-black text-white font-black text-lg shadow-xl shadow-slate-200 transition-all disabled:opacity-50"
//             >
//               {isSubmitting ? (
//                 <>
//                   <Loader2 className="mr-2 w-5 h-5 animate-spin" />
//                   Submitting...
//                 </>
//               ) : (
//                 <>
//                   <Save className="mr-2 w-5 h-5" /> Save to Health Records
//                 </>
//               )}
//             </Button>
//             <Button
//               type="button"
//               variant="outline"
//               onClick={() => navigate("/dashboard")}
//               className="h-16 px-10 rounded-[1.5rem] border-2 border-slate-200 font-bold text-slate-500 hover:bg-slate-50 transition-all"
//               disabled={isSubmitting}
//             >
//               Discard
//             </Button>
//           </motion.div>
//         </form>
//       </div>
//     </div>
//   );
// }