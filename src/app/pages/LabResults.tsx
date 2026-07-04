import { useState, useEffect } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  FileText,
  Download,
  Eye,
  Search,
  TestTube,
  Loader2,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { labResultApi } from "../../Services/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext"; // <-- import
import { motion } from "motion/react";

const FALLBACK_RESULTS = [
  {
    id: 1,
    test: "Complete Blood Count (CBC)",
    date: "2026-04-20",
    status: "Normal",
    category: "Hematology",
    file: "cbc_april_2026.pdf",
    doctor: "Dr. Sarah Johnson",
    notes: "All values within normal range",
  },
  {
    id: 2,
    test: "Lipid Profile",
    date: "2026-04-15",
    status: "Normal",
    category: "Biochemistry",
    file: "lipid_april_2026.pdf",
    doctor: "Dr. Michael Chen",
    notes: "Cholesterol levels acceptable",
  },
  {
    id: 3,
    test: "Blood Glucose",
    date: "2026-04-10",
    status: "Slightly Elevated",
    category: "Biochemistry",
    file: "glucose_april_2026.pdf",
    doctor: "Dr. Sarah Johnson",
    notes: "Fasting glucose 115 mg/dL — monitor diet",
  },
  {
    id: 4,
    test: "Liver Function Test",
    date: "2026-03-25",
    status: "Normal",
    category: "Biochemistry",
    file: "lft_march_2026.pdf",
    doctor: "Dr. Emily Davis",
    notes: "Liver enzymes normal",
  },
  {
    id: 5,
    test: "Kidney Function Test",
    date: "2026-03-20",
    status: "Normal",
    category: "Biochemistry",
    file: "kft_march_2026.pdf",
    doctor: "Dr. James Wilson",
    notes: "Creatinine and BUN normal",
  },
  {
    id: 6,
    test: "Thyroid Function Test",
    date: "2026-03-10",
    status: "Normal",
    category: "Endocrinology",
    file: "thyroid_march_2026.pdf",
    doctor: "Dr. Michael Chen",
    notes: "TSH, T3, T4 all within range",
  },
];

// Mapping status ke kunci terjemahan
const statusKeys: Record<string, string> = {
  Normal: "lab.status.normal",
  "Slightly Elevated": "lab.status.elevated",
  Elevated: "lab.status.elevated",
  Low: "lab.status.low",
  Abnormal: "lab.status.abnormal",
  Critical: "lab.status.critical",
};

// Mapping kategori ke kunci terjemahan
const categoryKeys: Record<string, string> = {
  Hematology: "lab.category.hematology",
  Biochemistry: "lab.category.biochemistry",
  Endocrinology: "lab.category.endocrinology",
};

export default function LabResults() {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage(); // <-- ambil fungsi t
  const [results, setResults] = useState<any[]>(FALLBACK_RESULTS);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    const fetchResults = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }
      try {
        const res = await labResultApi.getAll();
        if (
          res.success &&
          res.data &&
          Array.isArray(res.data) &&
          res.data.length > 0
        ) {
          setResults(res.data);
        }
      } catch {
        /* use fallback */
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [isAuthenticated]);

  // Fungsi untuk menerjemahkan status
  const getTranslatedStatus = (status: string) => {
    const key = statusKeys[status];
    return key ? t(key) : status;
  };

  // Fungsi untuk menerjemahkan kategori
  const getTranslatedCategory = (category: string) => {
    const key = categoryKeys[category];
    return key ? t(key) : category;
  };

  const getStatusColor = (status: string) => {
    if (status === "Normal") return "bg-green-100 text-green-700";
    if (status?.includes("Elevated") || status?.includes("Low"))
      return "bg-yellow-100 text-yellow-700";
    if (status === "Abnormal" || status === "Critical")
      return "bg-red-100 text-red-700";
    return "bg-gray-100 text-gray-700";
  };

  const categories = [
    "all",
    ...Array.from(new Set(results.map((r) => r.category).filter(Boolean))),
  ];
  const filtered = results.filter(
    (r) =>
      (r.test || r.name || "").toLowerCase().includes(search.toLowerCase()) &&
      (categoryFilter === "all" || r.category === categoryFilter),
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16">
      <div className="bg-white border-b pt-16 pb-20 px-6 mb-[-4rem]">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-[#7CB7C5]/10 rounded-xl flex items-center justify-center">
              <TestTube className="w-5 h-5 text-[#7CB7C5]" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-900">
                {t("lab.results.title")}
              </h1>
              <p className="text-slate-500 text-sm">
                {t("lab.results.subtitle")}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder={t("lab.results.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-11 bg-slate-50"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="h-11 w-full sm:w-44 bg-slate-50">
              <Filter className="w-4 h-4 mr-2 text-slate-400" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c === "all"
                    ? t("lab.results.allCategories")
                    : getTranslatedCategory(c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-7 h-7 text-[#7CB7C5] animate-spin mr-3" />
            <span className="text-slate-500">{t("lab.results.loading")}</span>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <TestTube className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">{t("lab.results.noResults")}</p>
              </div>
            ) : (
              filtered.map((result, i) => (
                <motion.div
                  key={result.id || i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="border border-slate-100 rounded-2xl hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                            <FileText className="w-6 h-6 text-blue-500" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900">
                              {result.test || result.name}
                            </h3>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className="text-sm text-slate-500">
                                {result.date}
                              </span>
                              {result.category && (
                                <>
                                  <span className="text-slate-300">•</span>
                                  <span className="text-sm text-slate-500">
                                    {getTranslatedCategory(result.category)}
                                  </span>
                                </>
                              )}
                              {result.doctor && (
                                <>
                                  <span className="text-slate-300">•</span>
                                  <span className="text-sm text-[#7CB7C5] font-medium">
                                    {result.doctor}
                                  </span>
                                </>
                              )}
                            </div>
                            {result.notes && (
                              <p className="text-xs text-slate-400 mt-1 italic">
                                {result.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={getStatusColor(result.status)}>
                            {getTranslatedStatus(result.status)}
                          </Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 h-9 rounded-xl text-xs"
                            onClick={() => {
                              const name = result.test || result.name;
                              toast.info(
                                t("lab.results.viewing").replace(
                                  "{name}",
                                  name,
                                ),
                              );
                            }}
                          >
                            <Eye className="w-3.5 h-3.5" /> {t("lab.results.view")}
                          </Button>
                          <Button
                            size="sm"
                            className="gap-1.5 h-9 rounded-xl text-xs bg-[#7CB7C5] hover:bg-[#6AA6B4]"
                            onClick={() => {
                              const name = result.file || result.test || "file";
                              toast.success(
                                t("lab.results.downloading").replace(
                                  "{name}",
                                  name,
                                ),
                              );
                            }}
                          >
                            <Download className="w-3.5 h-3.5" />{" "}
                            {t("lab.results.download")}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}


// import { useState, useEffect } from "react";
// import { Card, CardContent } from "../components/ui/card";
// import { Button } from "../components/ui/button";
// import { Badge } from "../components/ui/badge";
// import { Input } from "../components/ui/input";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "../components/ui/select";
// import {
//   FileText,
//   Download,
//   Eye,
//   Search,
//   TestTube,
//   Loader2,
//   Filter,
//   Trash2,
//   RefreshCw,
//   AlertCircle,
//   X,
// } from "lucide-react";
// import { toast } from "sonner";
// import { useAuth } from "../context/AuthContext";
// import { motion, AnimatePresence } from "motion/react";

// // API Base URL
// const API_BASE_URL = 'https://api.medicares.site/api';

// // Fallback data
// const FALLBACK_RESULTS = [
//   {
//     id: "1",
//     test: "Complete Blood Count (CBC)",
//     date: "2026-04-20",
//     status: "Normal",
//     category: "Hematology",
//     file: "cbc_april_2026.pdf",
//     doctor: "Dr. Sarah Johnson",
//     notes: "All values within normal range",
//   },
//   {
//     id: "2",
//     test: "Lipid Profile",
//     date: "2026-04-15",
//     status: "Normal",
//     category: "Biochemistry",
//     file: "lipid_april_2026.pdf",
//     doctor: "Dr. Michael Chen",
//     notes: "Cholesterol levels acceptable",
//   },
//   {
//     id: "3",
//     test: "Blood Glucose",
//     date: "2026-04-10",
//     status: "Slightly Elevated",
//     category: "Biochemistry",
//     file: "glucose_april_2026.pdf",
//     doctor: "Dr. Sarah Johnson",
//     notes: "Fasting glucose 115 mg/dL — monitor diet",
//   },
//   {
//     id: "4",
//     test: "Liver Function Test",
//     date: "2026-03-25",
//     status: "Normal",
//     category: "Biochemistry",
//     file: "lft_march_2026.pdf",
//     doctor: "Dr. Emily Davis",
//     notes: "Liver enzymes normal",
//   },
//   {
//     id: "5",
//     test: "Kidney Function Test",
//     date: "2026-03-20",
//     status: "Normal",
//     category: "Biochemistry",
//     file: "kft_march_2026.pdf",
//     doctor: "Dr. James Wilson",
//     notes: "Creatinine and BUN normal",
//   },
//   {
//     id: "6",
//     test: "Thyroid Function Test",
//     date: "2026-03-10",
//     status: "Normal",
//     category: "Endocrinology",
//     file: "thyroid_march_2026.pdf",
//     doctor: "Dr. Michael Chen",
//     notes: "TSH, T3, T4 all within range",
//   },
// ];

// export default function LabResults() {
//   const { isAuthenticated } = useAuth();
//   const [results, setResults] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [search, setSearch] = useState("");
//   const [categoryFilter, setCategoryFilter] = useState("all");
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [isRefreshing, setIsRefreshing] = useState(false);
//   const [selectedResult, setSelectedResult] = useState<any | null>(null);
//   const [showDetailModal, setShowDetailModal] = useState(false);

//   // Fetch lab results from API
//   const fetchLabResults = async (showLoading = true) => {
//     if (showLoading) {
//       setLoading(true);
//     } else {
//       setIsRefreshing(true);
//     }
//     setError(null);

//     try {
//       const token = localStorage.getItem("token");
//       if (!token) {
//         setError("Please login to view lab results");
//         setLoading(false);
//         setIsRefreshing(false);
//         return;
//       }

//       // 🔥 GET /api/lab-results
//       const response = await fetch(`${API_BASE_URL}/lab-results`, {
//         method: 'GET',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           'Authorization': `Bearer ${token}`,
//         },
//       });

//       if (response.status === 401) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         toast.error("Session expired. Please login again.");
//         window.location.href = '/auth/login';
//         return;
//       }

//       if (!response.ok) {
//         const errorData = await response.json().catch(() => ({}));
//         throw new Error(errorData.message || errorData.error || 'Failed to fetch lab results');
//       }

//       const result = await response.json();
//       let data = result.data || result;

//       // Ensure data is array
//       if (!Array.isArray(data)) {
//         if (data.results && Array.isArray(data.results)) {
//           data = data.results;
//         } else {
//           data = [];
//         }
//       }

//       // Format data for consistency
//       const formattedData = data.map((item: any) => ({
//         id: item.id || item._id,
//         test: item.test || item.name || 'Lab Test',
//         date: item.date || item.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
//         status: item.status || 'Pending',
//         category: item.category || 'General',
//         file: item.file || item.filename || 'report.pdf',
//         doctor: item.doctor || item.doctorName || 'Unknown',
//         notes: item.notes || item.description || '',
//         createdAt: item.createdAt,
//         updatedAt: item.updatedAt,
//         ...item,
//       }));

//       setResults(formattedData);
//       toast.success(`Loaded ${formattedData.length} lab results`);

//     } catch (err: any) {
//       console.error('Error fetching lab results:', err);
//       setError(err.message || 'Failed to load lab results');
//       toast.error(err.message || 'Failed to load lab results');
      
//       // Fallback: use static data
//       setResults(FALLBACK_RESULTS);
//       toast.warning('Using fallback data - Server connection failed');
//     } finally {
//       setLoading(false);
//       setIsRefreshing(false);
//     }
//   };

//   // Delete lab result
//   const handleDeleteResult = async (id: string) => {
//     if (!confirm('Are you sure you want to delete this lab result?')) return;

//     setIsDeleting(true);
//     try {
//       const token = localStorage.getItem("token");
//       if (!token) {
//         toast.error("Please login to delete lab results");
//         return;
//       }

//       // 🔥 DELETE /api/lab-results/:id
//       const response = await fetch(`${API_BASE_URL}/lab-results/${id}`, {
//         method: 'DELETE',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           'Authorization': `Bearer ${token}`,
//         },
//       });

//       if (response.status === 401) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         toast.error("Session expired. Please login again.");
//         window.location.href = '/auth/login';
//         return;
//       }

//       if (!response.ok) {
//         const errorData = await response.json().catch(() => ({}));
//         throw new Error(errorData.message || errorData.error || 'Failed to delete lab result');
//       }

//       // Remove from local state
//       setResults(prev => prev.filter(r => r.id !== id));
//       toast.success('Lab result deleted successfully');

//     } catch (err: any) {
//       console.error('Error deleting lab result:', err);
//       toast.error(err.message || 'Failed to delete lab result');
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   // View detail
//   const handleViewDetail = (result: any) => {
//     setSelectedResult(result);
//     setShowDetailModal(true);
//   };

//   // Download result (simulate)
//   const handleDownload = (result: any) => {
//     toast.success(`Downloading: ${result.file || result.test}`);
//     // You can implement actual download here
//   };

//   // Load data on mount
//   useEffect(() => {
//     fetchLabResults();
//   }, []);

//   const getStatusColor = (status: string) => {
//     if (status === "Normal") return "bg-green-100 text-green-700";
//     if (status?.includes("Elevated") || status?.includes("Low"))
//       return "bg-yellow-100 text-yellow-700";
//     if (status === "Abnormal" || status === "Critical")
//       return "bg-red-100 text-red-700";
//     return "bg-gray-100 text-gray-700";
//   };

//   const categories = [
//     "all",
//     ...Array.from(new Set(results.map((r) => r.category).filter(Boolean))),
//   ];
  
//   const filtered = results.filter(
//     (r) =>
//       (r.test || r.name || "").toLowerCase().includes(search.toLowerCase()) &&
//       (categoryFilter === "all" || r.category === categoryFilter),
//   );

//   return (
//     <div className="min-h-screen bg-[#F8FAFC] pb-16">
//       {/* HEADER */}
//       <div className="bg-white border-b pt-16 pb-20 px-6 mb-[-4rem]">
//         <div className="max-w-5xl mx-auto">
//           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//             <div className="flex items-center gap-3">
//               <div className="w-10 h-10 bg-[#7CB7C5]/10 rounded-xl flex items-center justify-center">
//                 <TestTube className="w-5 h-5 text-[#7CB7C5]" />
//               </div>
//               <div>
//                 <h1 className="text-4xl font-black text-slate-900">
//                   Lab Results
//                 </h1>
//                 <p className="text-slate-500 text-sm">
//                   View and download your laboratory test results
//                 </p>
//               </div>
//             </div>
//             <div className="flex items-center gap-2">
//               <Button
//                 variant="outline"
//                 size="sm"
//                 onClick={() => fetchLabResults(false)}
//                 disabled={isRefreshing}
//                 className="rounded-xl"
//               >
//                 {isRefreshing ? (
//                   <Loader2 className="w-4 h-4 animate-spin mr-1" />
//                 ) : (
//                   <RefreshCw className="w-4 h-4 mr-1" />
//                 )}
//                 Refresh
//               </Button>
//             </div>
//           </div>
//           {error && (
//             <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700">
//               <AlertCircle className="w-4 h-4 flex-shrink-0" />
//               <span>{error}</span>
//               <Button
//                 variant="ghost"
//                 size="sm"
//                 onClick={() => fetchLabResults(true)}
//                 className="ml-auto text-red-600 hover:text-red-700"
//               >
//                 Retry
//               </Button>
//             </div>
//           )}
//         </div>
//       </div>

//       <div className="max-w-5xl mx-auto px-6 relative z-10">
//         {/* Filter Bar */}
//         <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 flex flex-col sm:flex-row gap-3 mb-8">
//           <div className="relative flex-1">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
//             <Input
//               placeholder="Search tests..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               className="pl-9 h-11 bg-slate-50"
//             />
//           </div>
//           <Select value={categoryFilter} onValueChange={setCategoryFilter}>
//             <SelectTrigger className="h-11 w-full sm:w-44 bg-slate-50">
//               <Filter className="w-4 h-4 mr-2 text-slate-400" />
//               <SelectValue placeholder="Category" />
//             </SelectTrigger>
//             <SelectContent>
//               {categories.map((c) => (
//                 <SelectItem key={c} value={c}>
//                   {c === "all" ? "All Categories" : c}
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//         </div>

//         {/* Results List */}
//         {loading ? (
//           <div className="flex items-center justify-center py-20">
//             <Loader2 className="w-7 h-7 text-[#7CB7C5] animate-spin mr-3" />
//             <span className="text-slate-500">Loading results...</span>
//           </div>
//         ) : (
//           <div className="space-y-4">
//             {filtered.length === 0 ? (
//               <div className="text-center py-16 text-slate-400">
//                 <TestTube className="w-12 h-12 mx-auto mb-3 opacity-30" />
//                 <p className="font-medium">No lab results found</p>
//                 <p className="text-sm">Try adjusting your search or filters</p>
//               </div>
//             ) : (
//               <AnimatePresence>
//                 {filtered.map((result, i) => (
//                   <motion.div
//                     key={result.id || i}
//                     initial={{ opacity: 0, y: 10 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     exit={{ opacity: 0, scale: 0.95 }}
//                     transition={{ delay: i * 0.05 }}
//                   >
//                     <Card className="border border-slate-100 rounded-2xl hover:shadow-md transition-shadow">
//                       <CardContent className="p-5">
//                         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//                           <div className="flex items-start gap-4 flex-1">
//                             <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
//                               <FileText className="w-6 h-6 text-blue-500" />
//                             </div>
//                             <div className="flex-1 min-w-0">
//                               <h3 className="font-bold text-slate-900 truncate">
//                                 {result.test || result.name}
//                               </h3>
//                               <div className="flex flex-wrap items-center gap-2 mt-1">
//                                 <span className="text-sm text-slate-500">
//                                   {result.date}
//                                 </span>
//                                 {result.category && (
//                                   <>
//                                     <span className="text-slate-300">•</span>
//                                     <span className="text-sm text-slate-500">
//                                       {result.category}
//                                     </span>
//                                   </>
//                                 )}
//                                 {result.doctor && (
//                                   <>
//                                     <span className="text-slate-300">•</span>
//                                     <span className="text-sm text-[#7CB7C5] font-medium">
//                                       {result.doctor}
//                                     </span>
//                                   </>
//                                 )}
//                               </div>
//                               {result.notes && (
//                                 <p className="text-xs text-slate-400 mt-1 italic line-clamp-2">
//                                   {result.notes}
//                                 </p>
//                               )}
//                             </div>
//                           </div>
//                           <div className="flex items-center gap-2 flex-wrap">
//                             <Badge className={getStatusColor(result.status)}>
//                               {result.status}
//                             </Badge>
//                             <Button
//                               size="sm"
//                               variant="outline"
//                               className="gap-1.5 h-9 rounded-xl text-xs"
//                               onClick={() => handleViewDetail(result)}
//                             >
//                               <Eye className="w-3.5 h-3.5" /> View
//                             </Button>
//                             <Button
//                               size="sm"
//                               className="gap-1.5 h-9 rounded-xl text-xs bg-[#7CB7C5] hover:bg-[#6AA6B4]"
//                               onClick={() => handleDownload(result)}
//                             >
//                               <Download className="w-3.5 h-3.5" /> Download
//                             </Button>
//                             {/* Delete button - hanya untuk hasil dari API (bukan fallback) */}
//                             {!FALLBACK_RESULTS.some(f => f.id === result.id) && (
//                               <Button
//                                 size="sm"
//                                 variant="ghost"
//                                 className="h-9 w-9 rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50"
//                                 onClick={() => handleDeleteResult(result.id)}
//                                 disabled={isDeleting}
//                               >
//                                 <Trash2 className="w-4 h-4" />
//                               </Button>
//                             )}
//                           </div>
//                         </div>
//                       </CardContent>
//                     </Card>
//                   </motion.div>
//                 ))}
//               </AnimatePresence>
//             )}
//           </div>
//         )}
//       </div>

//       {/* Detail Modal */}
//       <AnimatePresence>
//         {showDetailModal && selectedResult && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
//             onClick={() => setShowDetailModal(false)}
//           >
//             <motion.div
//               initial={{ scale: 0.9, opacity: 0 }}
//               animate={{ scale: 1, opacity: 1 }}
//               exit={{ scale: 0.9, opacity: 0 }}
//               className="bg-white rounded-3xl max-w-lg w-full p-6 max-h-[80vh] overflow-y-auto"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <div className="flex items-center justify-between mb-4">
//                 <h3 className="text-xl font-bold">Lab Result Details</h3>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   onClick={() => setShowDetailModal(false)}
//                   className="rounded-full"
//                 >
//                   <X className="w-5 h-5" />
//                 </Button>
//               </div>

//               <div className="space-y-4">
//                 <div>
//                   <p className="text-xs text-gray-400">Test</p>
//                   <p className="font-bold">{selectedResult.test || selectedResult.name}</p>
//                 </div>
//                 <div>
//                   <p className="text-xs text-gray-400">Date</p>
//                   <p>{selectedResult.date}</p>
//                 </div>
//                 <div>
//                   <p className="text-xs text-gray-400">Status</p>
//                   <Badge className={getStatusColor(selectedResult.status)}>
//                     {selectedResult.status}
//                   </Badge>
//                 </div>
//                 <div>
//                   <p className="text-xs text-gray-400">Category</p>
//                   <p>{selectedResult.category || 'General'}</p>
//                 </div>
//                 <div>
//                   <p className="text-xs text-gray-400">Doctor</p>
//                   <p className="text-[#7CB7C5] font-medium">{selectedResult.doctor || 'Unknown'}</p>
//                 </div>
//                 {selectedResult.notes && (
//                   <div>
//                     <p className="text-xs text-gray-400">Notes</p>
//                     <p className="text-sm text-slate-600 italic">{selectedResult.notes}</p>
//                   </div>
//                 )}
//                 {selectedResult.file && (
//                   <div>
//                     <p className="text-xs text-gray-400">File</p>
//                     <p className="text-sm text-blue-500">{selectedResult.file}</p>
//                   </div>
//                 )}
//                 <div className="flex gap-2 pt-4 border-t">
//                   <Button
//                     className="flex-1 bg-[#7CB7C5] hover:bg-[#6AA6B4]"
//                     onClick={() => handleDownload(selectedResult)}
//                   >
//                     <Download className="w-4 h-4 mr-2" /> Download
//                   </Button>
//                   <Button
//                     variant="outline"
//                     className="flex-1"
//                     onClick={() => setShowDetailModal(false)}
//                   >
//                     Close
//                   </Button>
//                 </div>
//               </div>
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }