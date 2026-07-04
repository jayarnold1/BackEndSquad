import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  Users,
  MessageSquare,
  Sparkles,
  ShieldPlus,
  Activity,
  Heart,
  Plus,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";

interface Community {
  id: string;
  name: string;
  members: number;
  category: string;
  description: string;
  icon: string;
  color: string;
  bg: string;
  bannerImage: string;
}

const defaultCommunities: Community[] = [
  {
    id: "1",
    name: "Diabetes Support",
    members: 234,
    category: "Diabetes",
    description:
      "Practical tips for blood sugar management and daily nutrition.",
    icon: "Activity",
    color: "text-blue-600",
    bg: "bg-blue-50",
    bannerImage:
      "https://images.pexels.com/photos/3683041/pexels-photo-3683041.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
  },
  {
    id: "2",
    name: "Heart Health",
    members: 189,
    category: "Cardiology",
    description: "Everything about cardio exercises and heart-friendly diets.",
    icon: "Heart",
    color: "text-rose-600",
    bg: "bg-rose-50",
    bannerImage:
      "https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
  },
  {
    id: "3",
    name: "Mental Wellness",
    members: 445,
    category: "Mental Health",
    description: "A safe space to discuss mindfulness and emotional balance.",
    icon: "Sparkles",
    color: "text-purple-600",
    bg: "bg-purple-50",
    bannerImage:
      "https://images.pexels.com/photos/4101555/pexels-photo-4101555.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
  },
  {
    id: "4",
    name: "Cancer Survivors",
    members: 156,
    category: "Oncology",
    description: "Strength and recovery stories from our brave community.",
    icon: "ShieldPlus",
    color: "text-amber-600",
    bg: "bg-amber-50",
    bannerImage:
      "https://images.pexels.com/photos/6129508/pexels-photo-6129508.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
  },
];

const iconMap: Record<string, any> = {
  Activity: Activity,
  Heart: Heart,
  Sparkles: Sparkles,
  ShieldPlus: ShieldPlus,
};

// Helper: mapping kategori ke properti default
const getDefaultsForCategory = (category: string) => {
  const lower = category.toLowerCase();
  if (lower.includes("diabetes")) {
    return {
      icon: "Activity",
      color: "text-blue-600",
      bg: "bg-blue-50",
      bannerImage:
        "https://images.pexels.com/photos/3683041/pexels-photo-3683041.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
    };
  }
  if (lower.includes("cardio") || lower.includes("heart")) {
    return {
      icon: "Heart",
      color: "text-rose-600",
      bg: "bg-rose-50",
      bannerImage:
        "https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
    };
  }
  if (lower.includes("mental") || lower.includes("wellness")) {
    return {
      icon: "Sparkles",
      color: "text-purple-600",
      bg: "bg-purple-50",
      bannerImage:
        "https://images.pexels.com/photos/4101555/pexels-photo-4101555.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
    };
  }
  if (lower.includes("cancer") || lower.includes("oncology")) {
    return {
      icon: "ShieldPlus",
      color: "text-amber-600",
      bg: "bg-amber-50",
      bannerImage:
        "https://images.pexels.com/photos/6129508/pexels-photo-6129508.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
    };
  }
  // default fallback
  return {
    icon: "Activity",
    color: "text-slate-600",
    bg: "bg-slate-50",
    bannerImage:
      "https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
  };
};

export default function CommunityForum() {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { t } = useLanguage();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [isPushing, setIsPushing] = useState(false);
  const [pushMessage, setPushMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Load data from API, default, and admin storage
  useEffect(() => {
    const fetchCommunities = async () => {
      let apiCommunities: Community[] = [];

      // 1. Coba ambil dari API
      try {
        const response = await fetch("https://api.medicares.site/api/forums");
        if (response.ok) {
          const data = await response.json();
          // Asumsikan data adalah array, ubah ke Community
          apiCommunities = data.map((item: any) => ({
            id: item.id,
            name: item.name,
            description: item.description || "",
            category: item.category || "General",
            members: item.members || 0,
            ...getDefaultsForCategory(item.category || "General"),
          }));
        } else {
          apiCommunities = defaultCommunities;
        }
      } catch (err) {
        console.warn("Could not fetch from API, using default data", err);
        apiCommunities = defaultCommunities;
      }

      // 2. Ambil komunitas buatan admin dari localStorage
      const adminCommunitiesRaw = localStorage.getItem("admin_communities");
      let adminCommunities: Community[] = [];
      if (adminCommunitiesRaw) {
        try {
          const parsed = JSON.parse(adminCommunitiesRaw);
          adminCommunities = parsed.map((item: any) => ({
            id: item.id,
            name: item.name,
            description: item.description || "",
            category: item.category || "General",
            members: item._count?.messages || 0,
            ...getDefaultsForCategory(item.category || "General"),
          }));
        } catch (e) {
          console.warn("Failed to parse admin communities", e);
        }
      }

      // 3. Gabungkan: API communities + admin communities (admin lebih prioritas jika ada id sama)
      const adminIds = new Set(adminCommunities.map((c) => c.id));
      const filteredApi = apiCommunities.filter((c) => !adminIds.has(c.id));
      const merged = [...filteredApi, ...adminCommunities];

      // 4. Simpan ke state dan localStorage 'communities'
      setCommunities(merged);
      localStorage.setItem("communities", JSON.stringify(merged));
    };

    fetchCommunities();
  }, []);

  const getIconComponent = (iconName: string) => {
    const Icon = iconMap[iconName] || Activity;
    return <Icon size={24} />;
  };

  const handleImageError = (id: string) => {
    setImgErrors((prev) => ({ ...prev, [id]: true }));
  };

  const pushToAPI = async () => {
    if (user?.role !== "admin") {
      setPushMessage({ type: "error", text: t("community.forum.onlyAdmin") });
      return;
    }
    setIsPushing(true);
    setPushMessage(null);
    try {
      const response = await fetch("https://api.medicares.site/api/forums", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(communities),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      setPushMessage({
        type: "success",
        text: t("community.forum.pushSuccess"),
      });
      console.log("API response:", result);
    } catch (error: any) {
      console.error("Push error:", error);
      setPushMessage({
        type: "error",
        text: t("community.forum.pushFailed").replace("{error}", error.message),
      });
    } finally {
      setIsPushing(false);
      setTimeout(() => setPushMessage(null), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Hero Section */}
      <section className="relative pt-24 pb-44 overflow-hidden bg-slate-950">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=2000&fit=crop"
            className="w-full h-full object-cover opacity-20 grayscale"
            alt="Health Community"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#F8FAFC] via-transparent to-transparent" />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            <span className="inline-block bg-[#7CB7C5] text-white px-4 py-1.5 rounded-full font-black text-[10px] tracking-[0.2em] mb-6">
              {t("community.forum.badge")}
            </span>
            <h1 className="text-6xl md:text-8xl font-black text-white">
              {t("community.forum.title")}
            </h1>
            <p className="text-slate-300 text-xl mt-4">
              {t("community.forum.subtitle")}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 -mt-20 relative z-20 pb-20">
        {/* Admin actions row */}
        <div className="flex justify-between items-center mb-6">
          {user?.role === "admin" && (
            <div className="flex gap-3">
              <Button
                onClick={() => navigate("/admin/communities")}
                className="bg-[#7CB7C5] hover:bg-[#6AA6B4] gap-2"
              >
                <Plus size={16} /> {t("community.forum.manage")}
              </Button>
              <Button
                onClick={pushToAPI}
                disabled={isPushing}
                variant="outline"
                className="border-[#7CB7C5] text-[#7CB7C5] hover:bg-[#7CB7C5]/10 gap-2"
              >
                <Upload size={16} />
                {isPushing ? t("community.forum.pushing") : t("community.forum.pushToAPI")}
              </Button>
            </div>
          )}
          {pushMessage && (
            <div
              className={`text-sm px-3 py-1 rounded-full ${
                pushMessage.type === "success"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {pushMessage.text}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {communities.map((community) => (
            <motion.div
              key={community.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              onClick={() =>
                navigate(`/community/${community.id}`, {
                  state: { community },
                })
              }
              className="cursor-pointer group"
            >
              <Card className="border-none shadow-sm hover:shadow-2xl transition-all duration-500 rounded-[2rem] overflow-hidden bg-white h-full">
                <div className="relative w-full pt-[33.33%] bg-gradient-to-r from-slate-200 to-slate-300 overflow-hidden">
                  {!imgErrors[community.id] ? (
                    <img
                      src={community.bannerImage}
                      alt={community.name}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      onError={() => handleImageError(community.id)}
                      loading="eager"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-slate-400 bg-slate-100">
                      <Heart size={48} className="opacity-40" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                </div>
                <CardContent className="p-6 relative">
                  <div className="flex items-center gap-4 -mt-12 relative z-10">
                    <div
                      className={`w-16 h-16 rounded-2xl ${community.bg} ${community.color} flex items-center justify-center shadow-lg border-4 border-white group-hover:scale-110 transition-transform`}
                    >
                      {getIconComponent(community.icon)}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-black text-slate-900 tracking-tight group-hover:text-[#7CB7C5] transition-colors line-clamp-1">
                        {community.name}
                      </h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          {community.category}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-xs flex items-center gap-1 text-slate-500">
                          <Users size={12} /> {community.members} {t("community.forum.members")}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-slate-500 text-sm leading-relaxed mt-4 line-clamp-2">
                    {community.description}
                  </p>
                  <div className="flex justify-between items-center mt-5 pt-4 border-t border-slate-100">
                    <span className="text-[10px] font-black text-[#7CB7C5] uppercase tracking-widest flex items-center gap-1">
                      <MessageSquare size={12} /> {t("community.forum.activeDiscussions")}
                    </span>
                    <span className="text-[#7CB7C5] text-sm font-bold group-hover:translate-x-1 transition-transform">
                      {t("community.forum.join")}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router";
// import { Card, CardContent } from "../components/ui/card";
// import { Button } from "../components/ui/button";
// import { useAuth } from "../context/AuthContext";
// import {
//   Users,
//   MessageSquare,
//   Sparkles,
//   ShieldPlus,
//   Activity,
//   Heart,
//   Plus,
//   Upload,
//   Loader2,
//   AlertCircle,
// } from "lucide-react";
// import { motion } from "motion/react";
// import { toast } from "sonner";

// // API Base URL
// const API_BASE_URL = 'https://api.medicares.site/api';

// interface Community {
//   id: string;
//   name: string;
//   members: number;
//   category: string;
//   description: string;
//   icon: string;
//   color: string;
//   bg: string;
//   bannerImage: string;
//   createdBy?: string;
//   createdAt?: string;
//   isPrivate?: boolean;
//   rules?: string[];
//   tags?: string[];
// }

// interface ForumResponse {
//   success: boolean;
//   data?: {
//     forums: Community[];
//     total: number;
//   };
//   message?: string;
//   error?: string;
// }

// const defaultCommunities: Community[] = [
//   {
//     id: "1",
//     name: "Diabetes Support",
//     members: 234,
//     category: "Diabetes",
//     description:
//       "Practical tips for blood sugar management and daily nutrition.",
//     icon: "Activity",
//     color: "text-blue-600",
//     bg: "bg-blue-50",
//     bannerImage:
//       "https://images.pexels.com/photos/3683041/pexels-photo-3683041.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
//   },
//   {
//     id: "2",
//     name: "Heart Health",
//     members: 189,
//     category: "Cardiology",
//     description: "Everything about cardio exercises and heart-friendly diets.",
//     icon: "Heart",
//     color: "text-rose-600",
//     bg: "bg-rose-50",
//     bannerImage:
//       "https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
//   },
//   {
//     id: "3",
//     name: "Mental Wellness",
//     members: 445,
//     category: "Mental Health",
//     description: "A safe space to discuss mindfulness and emotional balance.",
//     icon: "Sparkles",
//     color: "text-purple-600",
//     bg: "bg-purple-50",
//     bannerImage:
//       "https://images.pexels.com/photos/4101555/pexels-photo-4101555.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
//   },
//   {
//     id: "4",
//     name: "Cancer Survivors",
//     members: 156,
//     category: "Oncology",
//     description: "Strength and recovery stories from our brave community.",
//     icon: "ShieldPlus",
//     color: "text-amber-600",
//     bg: "bg-amber-50",
//     bannerImage:
//       "https://images.pexels.com/photos/6129508/pexels-photo-6129508.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop",
//   },
// ];

// const iconMap: Record<string, any> = {
//   Activity: Activity,
//   Heart: Heart,
//   Sparkles: Sparkles,
//   ShieldPlus: ShieldPlus,
// };

// export default function CommunityForum() {
//   const navigate = useNavigate();
//   const { user } = useAuth();
//   const [communities, setCommunities] = useState<Community[]>([]);
//   const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [isPushing, setIsPushing] = useState(false);
//   const [pushMessage, setPushMessage] = useState<{
//     type: "success" | "error";
//     text: string;
//   } | null>(null);

//   // 🔥 GET /api/forums - Fetch all forums
//   useEffect(() => {
//     const fetchCommunities = async () => {
//       setIsLoading(true);
//       setError(null);

//       try {
//         const token = localStorage.getItem('token');
        
//         const response = await fetch(`${API_BASE_URL}/forums`, {
//           method: 'GET',
//           headers: {
//             'Content-Type': 'application/json',
//             'Accept': 'application/json',
//             ...(token && { Authorization: `Bearer ${token}` }),
//           },
//         });

//         if (response.status === 401) {
//           localStorage.removeItem('token');
//           localStorage.removeItem('user');
//           toast.error('Session expired. Please login again.');
//           navigate('/auth/login');
//           return;
//         }

//         if (!response.ok) {
//           const errorData = await response.json().catch(() => ({}));
//           throw new Error(errorData.message || errorData.error || 'Failed to fetch forums');
//         }

//         const result: ForumResponse = await response.json();
//         const data = result.data || result;

//         let forumsData: Community[] = [];
//         if (data.forums && Array.isArray(data.forums)) {
//           forumsData = data.forums;
//         } else if (Array.isArray(data)) {
//           forumsData = data;
//         } else if (data.data && Array.isArray(data.data)) {
//           forumsData = data.data;
//         }

//         if (forumsData.length > 0) {
//           setCommunities(forumsData);
//           toast.success(`Loaded ${forumsData.length} communities`);
//         } else {
//           // Fallback to default data
//           setCommunities(defaultCommunities);
//           toast.warning('Using default communities - No data from API');
//         }

//       } catch (err: any) {
//         console.error('Error fetching communities:', err);
//         setError(err.message || 'Failed to load communities');
//         toast.error(err.message || 'Failed to load communities');
//         setCommunities(defaultCommunities);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchCommunities();
//   }, [navigate]);

//   // 🔥 POST /api/forums - Create new forum (admin only)
//   const handleCreateForum = async () => {
//     if (user?.role !== "admin") {
//       toast.error("Only admin can create forums");
//       return;
//     }
//     navigate("/admin/communities/create");
//   };

//   // 🔥 POST /api/forums - Push communities to API (admin only)
//   const pushToAPI = async () => {
//     if (user?.role !== "admin") {
//       setPushMessage({ type: "error", text: "Only admin can push data." });
//       toast.error("Only admin can push data");
//       return;
//     }

//     setIsPushing(true);
//     setPushMessage(null);

//     try {
//       const token = localStorage.getItem('token');
      
//       // 🔥 POST /api/forums - Create forum
//       const response = await fetch(`${API_BASE_URL}/forums`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           "Accept": "application/json",
//           ...(token && { Authorization: `Bearer ${token}` }),
//         },
//         body: JSON.stringify({
//           forums: communities,
//           action: 'bulk_create',
//         }),
//       });

//       if (response.status === 401) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         toast.error('Session expired. Please login again.');
//         navigate('/auth/login');
//         return;
//       }

//       if (!response.ok) {
//         const errorData = await response.json().catch(() => ({}));
//         throw new Error(errorData.message || errorData.error || `HTTP ${response.status}`);
//       }

//       const result = await response.json();
//       setPushMessage({
//         type: "success",
//         text: "Communities successfully pushed to API!",
//       });
//       toast.success("Communities pushed successfully");
//       console.log("API response:", result);

//     } catch (error: any) {
//       console.error("Push error:", error);
//       setPushMessage({ type: "error", text: `Push failed: ${error.message}` });
//       toast.error(`Push failed: ${error.message}`);
//     } finally {
//       setIsPushing(false);
//       setTimeout(() => setPushMessage(null), 5000);
//     }
//   };

//   const getIconComponent = (iconName: string) => {
//     const Icon = iconMap[iconName] || Activity;
//     return <Icon size={24} />;
//   };

//   const handleImageError = (id: string) => {
//     setImgErrors((prev) => ({ ...prev, [id]: true }));
//   };

//   if (isLoading) {
//     return (
//       <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
//         <div className="text-center space-y-4">
//           <Loader2 className="w-12 h-12 animate-spin text-[#7CB7C5] mx-auto" />
//           <p className="text-slate-500 font-medium">Loading communities...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-[#F8FAFC] pb-20">
//       {/* Hero Section */}
//       <section className="relative pt-24 pb-44 overflow-hidden bg-slate-950">
//         <div className="absolute inset-0 z-0">
//           <img
//             src="https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=2000&fit=crop"
//             className="w-full h-full object-cover opacity-20 grayscale"
//             alt="Health Community"
//           />
//           <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
//           <div className="absolute inset-0 bg-gradient-to-t from-[#F8FAFC] via-transparent to-transparent" />
//         </div>
//         <div className="container mx-auto px-6 relative z-10">
//           <motion.div
//             initial={{ opacity: 0, x: -30 }}
//             animate={{ opacity: 1, x: 0 }}
//             transition={{ duration: 0.8 }}
//             className="max-w-4xl"
//           >
//             <span className="inline-block bg-[#7CB7C5] text-white px-4 py-1.5 rounded-full font-black text-[10px] tracking-[0.2em] mb-6">
//               COMMUNITY HUB
//             </span>
//             <h1 className="text-6xl md:text-8xl font-black text-white">
//               Health <span className="text-[#7CB7C5]">Pulse.</span>
//             </h1>
//             <p className="text-slate-300 text-xl mt-4">
//               Connect with others who share similar health journeys.
//             </p>
//           </motion.div>
//         </div>
//       </section>

//       {/* Content */}
//       <div className="max-w-6xl mx-auto px-6 -mt-20 relative z-20 pb-20">
//         {/* Error Display */}
//         {error && (
//           <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
//             <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
//             <p className="text-sm text-red-700">{error}</p>
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => window.location.reload()}
//               className="ml-auto border-red-300 text-red-600 hover:bg-red-50"
//             >
//               Retry
//             </Button>
//           </div>
//         )}

//         {/* Admin actions row */}
//         <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
//           {user?.role === "admin" && (
//             <div className="flex flex-wrap gap-3">
//               <Button
//                 onClick={handleCreateForum}
//                 className="bg-[#7CB7C5] hover:bg-[#6AA6B4] gap-2"
//               >
//                 <Plus size={16} /> Create Forum
//               </Button>
//               <Button
//                 onClick={pushToAPI}
//                 disabled={isPushing}
//                 variant="outline"
//                 className="border-[#7CB7C5] text-[#7CB7C5] hover:bg-[#7CB7C5]/10 gap-2"
//               >
//                 <Upload size={16} />
//                 {isPushing ? "Pushing..." : "Push to API"}
//               </Button>
//             </div>
//           )}
//           {pushMessage && (
//             <div
//               className={`text-sm px-4 py-2 rounded-full ${
//                 pushMessage.type === "success"
//                   ? "bg-green-100 text-green-700"
//                   : "bg-red-100 text-red-700"
//               }`}
//             >
//               {pushMessage.text}
//             </div>
//           )}
//           <span className="text-sm text-slate-400">
//             {communities.length} communities
//           </span>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//           {communities.map((community) => (
//             <motion.div
//               key={community.id}
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ duration: 0.5 }}
//               onClick={() => navigate(`/community/${community.id}`)}
//               className="cursor-pointer group"
//             >
//               <Card className="border-none shadow-sm hover:shadow-2xl transition-all duration-500 rounded-[2rem] overflow-hidden bg-white h-full">
//                 {/* Banner Image */}
//                 <div className="relative w-full pt-[33.33%] bg-gradient-to-r from-slate-200 to-slate-300 overflow-hidden">
//                   {!imgErrors[community.id] ? (
//                     <img
//                       src={community.bannerImage}
//                       alt={community.name}
//                       className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
//                       onError={() => handleImageError(community.id)}
//                       loading="eager"
//                     />
//                   ) : (
//                     <div className="absolute inset-0 flex items-center justify-center text-slate-400 bg-slate-100">
//                       <Heart size={48} className="opacity-40" />
//                     </div>
//                   )}
//                   <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
//                 </div>
//                 <CardContent className="p-6 relative">
//                   <div className="flex items-center gap-4 -mt-12 relative z-10">
//                     <div
//                       className={`w-16 h-16 rounded-2xl ${community.bg} ${community.color} flex items-center justify-center shadow-lg border-4 border-white group-hover:scale-110 transition-transform`}
//                     >
//                       {getIconComponent(community.icon)}
//                     </div>
//                     <div className="flex-1">
//                       <h3 className="text-xl font-black text-slate-900 tracking-tight group-hover:text-[#7CB7C5] transition-colors line-clamp-1">
//                         {community.name}
//                       </h3>
//                       <div className="flex items-center gap-3 mt-1">
//                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
//                           {community.category}
//                         </span>
//                         <span className="text-slate-300">•</span>
//                         <span className="text-xs flex items-center gap-1 text-slate-500">
//                           <Users size={12} /> {community.members} members
//                         </span>
//                       </div>
//                     </div>
//                   </div>
//                   <p className="text-slate-500 text-sm leading-relaxed mt-4 line-clamp-2">
//                     {community.description}
//                   </p>
//                   <div className="flex justify-between items-center mt-5 pt-4 border-t border-slate-100">
//                     <span className="text-[10px] font-black text-[#7CB7C5] uppercase tracking-widest flex items-center gap-1">
//                       <MessageSquare size={12} /> Active Discussions
//                     </span>
//                     <span className="text-[#7CB7C5] text-sm font-bold group-hover:translate-x-1 transition-transform">
//                       Join →
//                     </span>
//                   </div>
//                 </CardContent>
//               </Card>
//             </motion.div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }