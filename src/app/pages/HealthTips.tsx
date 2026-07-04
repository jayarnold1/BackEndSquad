import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import {
  Heart,
  Activity,
  Utensils,
  Brain,
  Eye,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';

// Key yang sama dengan AdminTipsManagement
const ADMIN_STORAGE_KEY = 'healthTipsAdmin';

// Data default (fallback) – sama seperti sebelumnya
const DEFAULT_TIPS = [
  {
    id: '1',
    title: '8 Foods to Prevent Anemia',
    category: 'Nutrition',
    image:
      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600',
    date: '9 Nov 2023',
    icon: Utensils,
    link: 'https://geetanjalimedicalnutritionclinic.com/foods-to-help-you-fight-anemia/',
  },
  {
    id: '2',
    title: 'Healthy Diet for Hepatitis',
    category: 'Nutrition',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
    date: '9 Nov 2023',
    icon: Utensils,
    link: 'https://www.medicalnewstoday.com/articles/diet-for-hepatitis-b',
  },
  {
    id: '3',
    title: 'Protein-Rich Foods for Your Body',
    category: 'Nutrition',
    image:
      'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600',
    date: '9 Nov 2023',
    icon: Utensils,
    link: 'https://www.healthline.com/nutrition/high-protein-foods',
  },
  {
    id: '4',
    title: '10 Tips for Better Sleep',
    category: 'Lifestyle',
    image:
      'https://images.unsplash.com/photo-1541480601022-2308c0f02487?w=600',
    date: '8 Nov 2023',
    icon: Brain,
    link: 'https://blog.calm.com/blog/tips-for-better-sleep',
  },
  {
    id: '5',
    title: 'Exercise for Diabetes Management',
    category: 'Exercise',
    image:
      'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=600',
    date: '7 Nov 2023',
    icon: Activity,
    recommended: true,
    link: 'https://diabetes.org/health-wellness/fitness',
  },
  {
    id: '6',
    title: 'Heart Health Care Tips',
    category: 'Cardiology',
    image:
      'https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=600',
    date: '6 Nov 2023',
    icon: Heart,
    link: 'https://www.healthline.com/health/healthy-heart-tips',
  },
  {
    id: '7',
    title: 'Blood Pressure Management',
    category: 'Cardiology',
    image:
      'https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=600',
    date: '5 Nov 2023',
    icon: Heart,
    recommended: true,
    link: 'https://www.mayoclinic.org/diseases-conditions/high-blood-pressure/in-depth/high-blood-pressure/art-20046974',
  },
  {
    id: '8',
    title: 'Eye Health in Digital Era',
    category: 'Vision',
    image:
      'https://images.unsplash.com/photo-1574068468668-a05a11f871da?w=600',
    date: '4 Nov 2023',
    icon: Eye,
    link: 'https://www.emc.id/en/care-plus/eye-health-in-the-digital-work-era-what-tips-should-you-follow',
  },
];

// Mapping kategori ke ikon (untuk tips dari admin yang tidak punya properti icon)
const CATEGORY_ICON_MAP: Record<string, any> = {
  Nutrition: Utensils,
  Lifestyle: Brain,
  Exercise: Activity,
  Cardiology: Heart,
  Vision: Eye,
  'Mental Health': Brain,
  default: Heart,
};

export default function HealthTips() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [tips, setTips] = useState(DEFAULT_TIPS);
  const [loading, setLoading] = useState(true);

  // Fungsi untuk mengambil dan menggabungkan data
  const loadTips = () => {
    try {
      // Ambil data admin dari localStorage
      const stored = localStorage.getItem(ADMIN_STORAGE_KEY);
      let adminTips: any[] = [];
      if (stored) {
        adminTips = JSON.parse(stored);
      }

      // Gabungkan dengan default (admin lebih diutamakan jika id sama)
      const mergedMap = new Map();
      // Masukkan default dulu
      DEFAULT_TIPS.forEach((tip) => mergedMap.set(tip.id, tip));
      // Masukkan admin (override)
      adminTips.forEach((tip) => {
        // Beri icon berdasarkan kategori jika tidak ada
        if (!tip.icon) {
          const Icon = CATEGORY_ICON_MAP[tip.category] || CATEGORY_ICON_MAP.default;
          tip.icon = Icon;
        }
        // Pastikan properti lain ada
        mergedMap.set(tip.id, { ...mergedMap.get(tip.id), ...tip });
      });

      const merged = Array.from(mergedMap.values());
      setTips(merged);
    } catch (error) {
      console.error('Gagal memuat tips:', error);
      setTips(DEFAULT_TIPS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTips();

    // Dengarkan perubahan dari tab lain
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === ADMIN_STORAGE_KEY) {
        loadTips();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Fungsi untuk membuka link
  const openLink = (url: string) => {
    if (url) window.open(url, '_blank');
  };

  // Filter rekomendasi berdasarkan medicalHistory
  const recommendedTips = tips.filter((tip) => {
    if (user?.medicalHistory?.includes('Diabetes')) {
      return tip.category === 'Exercise';
    }
    if (user?.medicalHistory?.includes('Hypertension')) {
      return tip.category === 'Cardiology';
    }
    return tip.recommended;
  });

  // Sembunyikan loading jika data sudah dimuat
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-slate-400">Memuat tips kesehatan...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 selection:bg-[#7CB7C5] selection:text-white">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 pt-16 pb-28 px-6 mb-[-6rem]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="text-[#7CB7C5] font-black text-[10px] uppercase tracking-[0.3em] mb-4 block">
              {t('healthTips.headerLabel')}
            </span>
            <h1 className="text-6xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none mb-6">
              {t('forum.title1')}{' '}
              <span className="text-[#7CB7C5]">{t('forum.title2')}.</span>
            </h1>
            <p className="text-slate-500 font-medium italic max-w-lg">
              "{t('healthTips.subtitle')}"
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 mt-20 space-y-20">
        {/* Rekomendasi */}
        {user?.medicalHistory && user.medicalHistory.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-8">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-amber-500">
                  <Sparkles size={18} fill="currentColor" />
                  <h2 className="text-2xl font-black tracking-tight text-slate-900 uppercase text-sm tracking-widest">
                    {t('healthTips.recommended')}
                  </h2>
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {t('healthTips.basedOn')}:{' '}
                  <span className="text-[#7CB7C5]">
                    {user.medicalHistory.join(' • ')}
                  </span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {recommendedTips.map((tip) => {
                const Icon = tip.icon || CATEGORY_ICON_MAP.default;
                return (
                  <motion.div
                    key={tip.id}
                    whileHover={{ y: -10 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <Card className="border-none shadow-[0_20px_50px_rgba(0,0,0,0.04)] rounded-[2.5rem] overflow-hidden bg-white group h-full flex flex-col">
                      <div className="relative h-56 overflow-hidden">
                        <img
                          src={tip.image}
                          alt={tip.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600';
                          }}
                        />
                        <div className="absolute top-4 left-4">
                          <Badge className="bg-white/90 backdrop-blur-md text-slate-900 border-none font-black text-[9px] px-4 py-1.5 rounded-full shadow-sm">
                            {tip.category.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                      <CardContent className="p-8 flex flex-col flex-1">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-[#7CB7C5] group-hover:bg-[#7CB7C5] group-hover:text-white transition-colors">
                            <Icon size={20} />
                          </div>
                          <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                            {tip.date}
                          </span>
                        </div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight leading-snug mb-8 group-hover:text-[#7CB7C5] transition-colors flex-1">
                          {tip.title}
                        </h3>
                        <Button
                          onClick={() => openLink(tip.link)}
                          className="w-full h-14 bg-slate-950 hover:bg-[#7CB7C5] text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-slate-200 transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                          {t('healthTips.readArticle')}{' '}
                          <ArrowUpRight size={14} />
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* Semua Tips */}
        <section>
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-slate-200" />
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">
              {t('healthTips.browseAll')}
            </h2>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tips.map((tip) => {
              const Icon = tip.icon || CATEGORY_ICON_MAP.default;
              return (
                <motion.div
                  key={tip.id}
                  whileHover={{ y: -5 }}
                  onClick={() => openLink(tip.link)}
                  className="cursor-pointer"
                >
                  <Card className="border-none shadow-sm hover:shadow-2xl transition-all duration-500 rounded-[2.5rem] bg-white overflow-hidden group border border-slate-50 flex flex-col h-full">
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={tip.image}
                        alt={tip.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600';
                        }}
                      />
                      <Badge
                        variant="secondary"
                        className="absolute bottom-4 left-4 bg-slate-900/10 backdrop-blur-md text-white border-none text-[8px] font-black px-3"
                      >
                        {tip.category}
                      </Badge>
                    </div>
                    <CardContent className="p-8 flex flex-col flex-1">
                      <h3 className="text-lg font-black text-slate-800 tracking-tight leading-tight mb-6 flex-1">
                        {tip.title}
                      </h3>
                      <div className="flex items-center justify-between mt-auto pt-6 border-t border-slate-50">
                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                          {tip.date}
                        </span>
                        <span className="text-[#7CB7C5] font-black text-[10px] uppercase tracking-widest flex items-center gap-1 hover:gap-2 transition-all">
                          {t('healthTips.learnMore')} <ArrowUpRight size={12} />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router";
// import { Card, CardContent } from "../components/ui/card";
// import { Button } from "../components/ui/button";
// import { Badge } from "../components/ui/badge";
// import { Input } from "../components/ui/input";
// import {
//   Search,
//   ArrowRight,
//   Heart,
//   Activity,
//   Utensils,
//   Brain,
//   Eye,
//   Loader2,
// } from "lucide-react";
// import { motion } from "motion/react";

// // API Base URL
// const API_BASE_URL = 'https://api.medicares.site/api';

// const CATEGORY_ICONS: Record<string, any> = {
//   Nutrition: Utensils,
//   Lifestyle: Brain,
//   Exercise: Activity,
//   Eye: Eye,
//   General: Heart,
//   default: Heart,
// };

// const FALLBACK_TIPS = [
//   {
//     id: 1,
//     title: "8 Foods to Prevent Anemia",
//     category: "Nutrition",
//     image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600",
//     date: "9 November 2023",
//     link: "https://geetanjalimedicalnutritionclinic.com/foods-to-help-you-fight-anemia/",
//     excerpt:
//       "Iron-rich foods that can help combat anemia and boost your energy levels naturally.",
//   },
//   {
//     id: 2,
//     title: "Healthy Diet for Hepatitis",
//     category: "Nutrition",
//     image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600",
//     date: "9 November 2023",
//     link: "https://www.medicalnewstoday.com/articles/diet-for-hepatitis-b",
//     excerpt:
//       "What to eat and avoid when managing hepatitis for better liver health.",
//   },
//   {
//     id: 3,
//     title: "Protein-Rich Foods for Your Body",
//     category: "Nutrition",
//     image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600",
//     date: "9 November 2023",
//     link: "https://www.healthline.com/nutrition/high-protein-foods",
//     excerpt:
//       "High-protein foods that support muscle growth and overall body health.",
//   },
//   {
//     id: 4,
//     title: "10 Tips for Better Sleep",
//     category: "Lifestyle",
//     image: "https://images.unsplash.com/photo-1541480601022-2308c0f02487?w=600",
//     date: "8 November 2023",
//     link: "https://blog.calm.com/blog/tips-for-better-sleep",
//     excerpt: "Science-backed strategies to improve your sleep quality tonight.",
//   },
//   {
//     id: 5,
//     title: "Exercise for Diabetes Management",
//     category: "Exercise",
//     image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600",
//     date: "7 November 2023",
//     link: "https://www.diabetes.org/healthy-living/fitness",
//     excerpt:
//       "How regular physical activity helps control blood sugar and prevent complications.",
//   },
//   {
//     id: 6,
//     title: "Protecting Your Eye Health",
//     category: "Eye",
//     image: "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=600",
//     date: "6 November 2023",
//     link: "https://www.nei.nih.gov/learn-about-eye-health/healthy-vision/keep-your-eyes-healthy",
//     excerpt:
//       "Simple daily habits that protect your vision and prevent common eye diseases.",
//   },
// ];

// export default function HealthTips() {
//   const navigate = useNavigate();
//   const [tips, setTips] = useState<any[]>(FALLBACK_TIPS);
//   const [loading, setLoading] = useState(true);
//   const [search, setSearch] = useState("");
//   const [activeCategory, setActiveCategory] = useState("All");

//   useEffect(() => {
//     const fetchTips = async () => {
//       try {
//         // 🔥 Direct fetch to public API endpoint
//         const response = await fetch(`${API_BASE_URL}/public/health-tips`, {
//           headers: {
//             'Accept': 'application/json',
//           },
//         });

//         if (!response.ok) {
//           throw new Error('Failed to fetch health tips');
//         }

//         const result = await response.json();
//         // Handle different response structures
//         let tipsData = result.data || result;
//         if (!Array.isArray(tipsData)) {
//           tipsData = [];
//         }

//         if (tipsData.length > 0) {
//           setTips(tipsData);
//         } else {
//           // Jika data kosong, gunakan fallback
//           setTips(FALLBACK_TIPS);
//         }
//       } catch (error) {
//         console.error('Error fetching health tips:', error);
//         // Use fallback
//         setTips(FALLBACK_TIPS);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchTips();
//   }, []);

//   const categories = [
//     "All",
//     ...Array.from(new Set(tips.map((t) => t.category).filter(Boolean))),
//   ];
//   const filtered = tips.filter(
//     (t) =>
//       (activeCategory === "All" || t.category === activeCategory) &&
//       (t.title || "").toLowerCase().includes(search.toLowerCase()),
//   );

//   const openLink = (url: string) => {
//     if (url?.startsWith("http")) window.open(url, "_blank");
//   };

//   return (
//     <div className="min-h-screen bg-[#F8FAFC] pb-16">
//       <div className="bg-gradient-to-b from-[#f0f9ff] to-white pt-16 pb-24 px-6 mb-[-6rem]">
//         <div className="max-w-5xl mx-auto text-center">
//           <span className="inline-block bg-[#7CB7C5]/10 text-[#7CB7C5] font-bold text-xs px-4 py-2 rounded-full uppercase tracking-widest mb-4">
//             Health Education
//           </span>
//           <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter">
//             Health <span className="text-[#7CB7C5]">Tips</span>
//           </h1>
//           <p className="text-slate-500 mt-4 text-lg max-w-xl mx-auto">
//             Evidence-based health tips to help you live better every day
//           </p>
//         </div>
//       </div>

//       <div className="max-w-5xl mx-auto px-6 relative z-10">
//         {/* Search + Category Filter */}
//         <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 mb-8 flex flex-col sm:flex-row gap-3">
//           <div className="relative flex-1">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
//             <Input
//               placeholder="Search health tips..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               className="pl-9 h-11 bg-slate-50"
//             />
//           </div>
//           <div className="flex gap-2 flex-wrap">
//             {categories.map((c) => (
//               <button
//                 key={c}
//                 onClick={() => setActiveCategory(c)}
//                 className={`px-4 py-2 rounded-xl text-sm font-bold transition ${activeCategory === c ? "bg-[#7CB7C5] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
//               >
//                 {c}
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* Tips Grid */}
//         {loading ? (
//           <div className="flex items-center justify-center py-20">
//             <Loader2 className="w-7 h-7 text-[#7CB7C5] animate-spin mr-3" />
//             <span className="text-slate-500">Loading tips...</span>
//           </div>
//         ) : (
//           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {filtered.map((tip, i) => {
//               const Icon =
//                 CATEGORY_ICONS[tip.category] || CATEGORY_ICONS.default;
//               return (
//                 <motion.div
//                   key={tip.id || i}
//                   initial={{ opacity: 0, y: 20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   transition={{ delay: i * 0.05 }}
//                   onClick={() =>
//                     tip.link
//                       ? openLink(tip.link)
//                       : navigate(`/health-tips/${tip.id}`)
//                   }
//                   className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-slate-100 hover:shadow-xl transition-all duration-300"
//                 >
//                   <div className="relative h-48 overflow-hidden">
//                     <img
//                       src={tip.image}
//                       alt={tip.title}
//                       className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
//                       onError={(e) => {
//                         (e.target as HTMLImageElement).src =
//                           "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600";
//                       }}
//                     />
//                     <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
//                     <Badge className="absolute top-3 left-3 bg-white/90 text-slate-700 text-xs font-bold backdrop-blur-sm border-0 gap-1">
//                       <Icon className="w-3 h-3" /> {tip.category}
//                     </Badge>
//                   </div>
//                   <div className="p-5">
//                     <p className="text-[#7CB7C5] text-xs font-bold uppercase tracking-wider mb-2">
//                       {tip.date}
//                     </p>
//                     <h3 className="font-black text-slate-900 text-base leading-tight group-hover:text-[#7CB7C5] transition-colors mb-2">
//                       {tip.title}
//                     </h3>
//                     {tip.excerpt && (
//                       <p className="text-sm text-slate-500 line-clamp-2">
//                         {tip.excerpt}
//                       </p>
//                     )}
//                     <div className="flex items-center text-slate-400 text-xs font-bold mt-3 group-hover:text-[#7CB7C5] transition-colors">
//                       Read More{" "}
//                       <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
//                     </div>
//                   </div>
//                 </motion.div>
//               );
//             })}
//           </div>
//         )}
//         {!loading && filtered.length === 0 && (
//           <div className="text-center py-16">
//             <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
//             <p className="text-slate-500 font-medium">
//               No tips found. Try different search terms.
//             </p>
//             <Button
//               onClick={() => {
//                 setSearch("");
//                 setActiveCategory("All");
//               }}
//               variant="outline"
//               className="mt-4"
//             >
//               Reset
//             </Button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }