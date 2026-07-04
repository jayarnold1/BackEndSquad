import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext"; // <-- import
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import {
  Heart,
  MessageCircle,
  Send,
  ChevronLeft,
  User,
  Shield,
  Stethoscope,
  Trash2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";

interface Post {
  id: string;
  author: string;
  authorId: string;
  authorRole: "user" | "admin" | "doctor";
  content: string;
  timestamp: string;
  likes: number;
  likedBy: string[];
  replies: Reply[];
}

interface Reply {
  id: string;
  author: string;
  authorId: string;
  authorRole: "user" | "admin" | "doctor";
  content: string;
  timestamp: string;
}

// Mapping role ke kunci terjemahan
const roleKeys: Record<string, string> = {
  user: "community.detail.role.user",
  admin: "community.detail.role.admin",
  doctor: "community.detail.role.doctor",
};

export default function CommunityDetail() {
  const { communityId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage(); // <-- ambil fungsi t
  const [community, setCommunity] = useState<any>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState(false);

  useEffect(() => {
    const getCommunity = async () => {
      if (location.state && (location.state as any).community) {
        const communityFromState = (location.state as any).community;
        if (communityFromState.id === communityId) {
          setCommunity(communityFromState);
          setError(null);
          return communityFromState;
        }
      }

      const stored = localStorage.getItem("communities");
      if (stored) {
        const communities = JSON.parse(stored);
        const found = communities.find((c: any) => c.id === communityId);
        if (found) {
          setCommunity(found);
          setError(null);
          return found;
        }
      }

      try {
        const response = await fetch("https://api.medicares.site/api/forums");
        if (response.ok) {
          const data = await response.json();
          const found = data.find((c: any) => c.id === communityId);
          if (found) {
            setCommunity(found);
            localStorage.setItem("communities", JSON.stringify(data));
            setError(null);
            return found;
          }
        }
        setError("Community not found");
        return null;
      } catch (err) {
        console.error("Error fetching community:", err);
        setError("Community not found");
        return null;
      }
    };

    getCommunity().then((comm) => {
      if (!comm) return;

      const postsKey = `communityPosts_${communityId}`;
      const storedPosts = localStorage.getItem(postsKey);
      if (storedPosts) {
        let parsedPosts = JSON.parse(storedPosts);
        parsedPosts = parsedPosts.map((post: any) => ({
          ...post,
          likedBy: post.likedBy || [],
          replies: (post.replies || []).map((reply: any) => ({ ...reply })),
        }));
        setPosts(parsedPosts);
      } else {
        const samplePosts: Post[] = [
          {
            id: "1",
            author: "John D.",
            authorId: "user1",
            authorRole: "user",
            content:
              "Just wanted to share my progress - blood sugar levels have been stable for 2 weeks!",
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            likes: 12,
            likedBy: ["doc1"],
            replies: [
              {
                id: "r1",
                author: "Dr. Sarah Johnson",
                authorId: "doc1",
                authorRole: "doctor",
                content:
                  "Great progress! Keep maintaining your diet and exercise routine.",
                timestamp: new Date(
                  Date.now() - 1 * 60 * 60 * 1000,
                ).toISOString(),
              },
            ],
          },
          {
            id: "2",
            author: "Sarah M.",
            authorId: "user2",
            authorRole: "user",
            content: "Does anyone have tips for managing medication schedules?",
            timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
            likes: 8,
            likedBy: [],
            replies: [],
          },
        ];
        setPosts(samplePosts);
        localStorage.setItem(postsKey, JSON.stringify(samplePosts));
      }
    });
  }, [communityId, location.state]);

  const savePosts = (newPosts: Post[]) => {
    setPosts(newPosts);
    localStorage.setItem(
      `communityPosts_${communityId}`,
      JSON.stringify(newPosts),
    );
  };

  const getTranslatedRole = (role: string) => {
    const key = roleKeys[role];
    return key ? t(key) : role;
  };

  const handleAddPost = () => {
    if (!newPost.trim()) {
      toast.error(t("community.detail.postError"));
      return;
    }
    if (!user) {
      toast.error(t("community.detail.loginRequired"));
      return;
    }
    setIsLoading(true);
    const newPostObj: Post = {
      id: Date.now().toString(),
      author: user.fullName || user.email,
      authorId: user.id,
      authorRole: user.role as any,
      content: newPost,
      timestamp: new Date().toISOString(),
      likes: 0,
      likedBy: [],
      replies: [],
    };
    savePosts([newPostObj, ...posts]);
    setNewPost("");
    toast.success(t("community.detail.postPublished"));
    setIsLoading(false);
  };

  const handleAddReply = (postId: string) => {
    if (!replyContent.trim()) {
      toast.error(t("community.detail.replyError"));
      return;
    }
    if (!user) {
      toast.error(t("community.detail.loginRequiredReply"));
      return;
    }
    if (user.role !== "admin" && user.role !== "doctor") {
      toast.error(t("community.detail.replyPermission"));
      return;
    }
    const updatedPosts = posts.map((post) => {
      if (post.id === postId) {
        const newReply: Reply = {
          id: Date.now().toString(),
          author: user.fullName || user.email,
          authorId: user.id,
          authorRole: user.role as any,
          content: replyContent,
          timestamp: new Date().toISOString(),
        };
        return { ...post, replies: [...post.replies, newReply] };
      }
      return post;
    });
    savePosts(updatedPosts);
    setReplyContent("");
    setReplyingTo(null);
    toast.success(t("community.detail.replyAdded"));
  };

  const handleLike = (postId: string) => {
    if (!user) {
      toast.error(t("community.detail.likeError"));
      return;
    }
    const updatedPosts = posts.map((post) => {
      if (post.id === postId) {
        const currentLikedBy = post.likedBy || [];
        if (currentLikedBy.includes(user.id)) {
          toast.info(t("community.detail.alreadyLiked"));
          return post;
        }
        return {
          ...post,
          likes: (post.likes || 0) + 1,
          likedBy: [...currentLikedBy, user.id],
        };
      }
      return post;
    });
    savePosts(updatedPosts);
  };

  const handleDeletePost = (postId: string, postAuthorId: string) => {
    if (!user) {
      toast.error(t("community.detail.deleteError"));
      return;
    }
    if (user.id !== postAuthorId && user.role !== "admin") {
      toast.error(t("community.detail.deletePermission"));
      return;
    }
    if (confirm(t("community.detail.deleteConfirm"))) {
      const updatedPosts = posts.filter((post) => post.id !== postId);
      savePosts(updatedPosts);
      toast.success(t("community.detail.postDeleted"));
    }
  };

  const getRoleIcon = (role: string) => {
    if (role === "admin") return <Shield size={14} className="text-red-500" />;
    if (role === "doctor")
      return <Stethoscope size={14} className="text-green-500" />;
    return <User size={14} className="text-blue-500" />;
  };

  const hasUserLiked = (post: Post) => {
    if (!user) return false;
    return (post.likedBy || []).includes(user.id);
  };

  if (error || !community) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {t("community.detail.notFound")}
          </h2>
          <p className="text-gray-600 mb-4">
            {error || t("community.detail.notFoundDesc")}
          </p>
          <Button
            onClick={() => navigate("/community")}
            className="bg-[#7CB7C5] hover:bg-[#6AA6B4]"
          >
            {t("community.detail.back")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <section className="relative pt-24 pb-32 overflow-hidden bg-slate-950">
        {community.bannerImage && !bannerError && (
          <>
            <div className="absolute inset-0 z-0">
              <img
                src={community.bannerImage}
                className="w-full h-full object-cover opacity-40"
                alt=""
                onError={() => setBannerError(true)}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent" />
            </div>
          </>
        )}
        {(!community.bannerImage || bannerError) && (
          <div className="absolute inset-0 z-0 bg-gradient-to-r from-slate-800 to-slate-900 opacity-50" />
        )}
        <div className="container mx-auto px-6 relative z-10">
          <Button
            variant="ghost"
            onClick={() => navigate("/community")}
            className="mb-6 text-white hover:bg-white/10 gap-2"
          >
            <ChevronLeft size={18} /> {t("community.detail.back")}
          </Button>
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight">
            {community.name}
          </h1>
          <p className="text-slate-300 text-lg mt-2 max-w-2xl">
            {community.description}
          </p>
          <div className="flex items-center gap-3 mt-4">
            <Badge className="bg-[#7CB7C5]/20 text-[#7CB7C5] border-none">
              {community.category}
            </Badge>
            <span className="text-slate-400 text-sm">
              {community.members} {t("community.forum.members")}
            </span>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6 -mt-16 relative z-20">
        {/* Form Post Baru */}
        <Card className="border-none shadow-xl rounded-[2rem] bg-white mb-8">
          <CardContent className="p-6 space-y-4">
            <h2 className="text-xl font-black tracking-tight text-slate-800">
              {t("community.detail.shareExperience")}
            </h2>
            <Textarea
              placeholder={t("community.detail.placeholder")}
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              rows={3}
              className="rounded-xl border-slate-100 bg-slate-50 focus:bg-white p-4 resize-none"
            />
            <div className="flex justify-end">
              <Button
                onClick={handleAddPost}
                disabled={isLoading}
                className="bg-[#7CB7C5] hover:bg-[#6AA6B4] rounded-xl px-6"
              >
                <Send size={16} className="mr-2" /> {t("community.detail.post")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Daftar Postingan */}
        <div className="space-y-6">
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
            <MessageCircle size={20} /> {t("community.detail.discussions")}
          </h2>
          <AnimatePresence>
            {posts.map((post) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <Card className="border-none shadow-sm hover:shadow-md transition rounded-xl bg-white">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-full ${
                            post.authorRole === "doctor"
                              ? "bg-green-100"
                              : post.authorRole === "admin"
                                ? "bg-red-100"
                                : "bg-blue-100"
                          } flex items-center justify-center`}
                        >
                          {getRoleIcon(post.authorRole)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">
                            {post.author}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <span className="capitalize">
                              {getTranslatedRole(post.authorRole)}
                            </span>
                            <span>•</span>
                            <span>
                              {new Date(post.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleLike(post.id)}
                          className={`flex items-center gap-1 transition ${
                            hasUserLiked(post)
                              ? "text-rose-500"
                              : "text-slate-400 hover:text-rose-500"
                          }`}
                          disabled={hasUserLiked(post)}
                        >
                          <Heart
                            size={16}
                            className={
                              hasUserLiked(post) ? "fill-rose-500" : ""
                            }
                          />
                          <span className="text-xs">{post.likes || 0}</span>
                        </button>
                        {(user?.id === post.authorId ||
                          user?.role === "admin") && (
                          <button
                            onClick={() =>
                              handleDeletePost(post.id, post.authorId)
                            }
                            className="text-slate-400 hover:text-red-500 transition"
                            title={t("community.detail.deletePost")}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-slate-700 text-sm leading-relaxed">
                      {post.content}
                    </p>
                    <div className="flex justify-end">
                      {user &&
                        (user.role === "admin" || user.role === "doctor") && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setReplyingTo(
                                replyingTo === post.id ? null : post.id,
                              )
                            }
                            className="text-[#7CB7C5]"
                          >
                            <MessageCircle size={14} className="mr-1" />{" "}
                            {t("community.detail.reply")}
                          </Button>
                        )}
                    </div>
                  </CardContent>
                </Card>

                {/* Replies */}
                {post.replies && post.replies.length > 0 && (
                  <div className="ml-6 pl-3 border-l-2 border-slate-200 space-y-2">
                    {post.replies.map((reply) => (
                      <Card
                        key={reply.id}
                        className="border-none shadow-sm rounded-lg bg-slate-50"
                      >
                        <CardContent className="p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <div
                              className={`w-7 h-7 rounded-full ${
                                reply.authorRole === "doctor"
                                  ? "bg-green-100"
                                  : reply.authorRole === "admin"
                                    ? "bg-red-100"
                                    : "bg-blue-100"
                              } flex items-center justify-center`}
                            >
                              {getRoleIcon(reply.authorRole)}
                            </div>
                            <div>
                              <p className="font-semibold text-xs text-slate-800">
                                {reply.author}
                              </p>
                              <span className="text-[9px] text-slate-400">
                                {new Date(reply.timestamp).toLocaleTimeString(
                                  [],
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )}
                              </span>
                            </div>
                            <Badge className="ml-auto text-[8px] bg-slate-200 text-slate-600">
                              {getTranslatedRole(reply.authorRole)}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-600">
                            {reply.content}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Form Reply */}
                {replyingTo === post.id && (
                  <div className="ml-6 mt-2 p-3 bg-white rounded-lg shadow-sm border">
                    <Textarea
                      placeholder={t("community.detail.placeholder")}
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      rows={2}
                      className="rounded-lg mb-2 text-sm"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setReplyingTo(null)}
                      >
                        {t("community.detail.cancel")}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleAddReply(post.id)}
                        className="bg-[#7CB7C5] hover:bg-[#6AA6B4]"
                      >
                        {t("community.detail.reply")}
                      </Button>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// import { useState, useEffect } from "react";
// import { useParams, useNavigate } from "react-router";
// import { useAuth } from "../context/AuthContext";
// import { Card, CardContent } from "../components/ui/card";
// import { Button } from "../components/ui/button";
// import { Textarea } from "../components/ui/textarea";
// import { Badge } from "../components/ui/badge";
// import {
//   Heart,
//   MessageCircle,
//   Send,
//   ChevronLeft,
//   User,
//   Shield,
//   Stethoscope,
//   Trash2,
//   Loader2,
//   AlertCircle,
//   Users,
//   Calendar,
//   Share2,
//   Flag,
//   Pin,
//   Edit,
// } from "lucide-react";
// import { motion, AnimatePresence } from "motion/react";
// import { toast } from "sonner";

// // API Base URL
// const API_BASE_URL = 'https://api.medicares.site/api';

// interface Reply {
//   id: string;
//   author: string;
//   authorId: string;
//   authorRole: "user" | "admin" | "doctor";
//   content: string;
//   timestamp: string;
//   avatar?: string;
//   isVerified?: boolean;
// }

// interface Post {
//   id: string;
//   author: string;
//   authorId: string;
//   authorRole: "user" | "admin" | "doctor";
//   content: string;
//   timestamp: string;
//   likes: number;
//   likedBy: string[];
//   replies: Reply[];
//   isPinned?: boolean;
//   isVerified?: boolean;
//   category?: string;
//   tags?: string[];
// }

// interface Community {
//   id: string;
//   name: string;
//   description: string;
//   category: string;
//   members: number;
//   bannerImage?: string;
//   icon?: string;
//   createdBy: string;
//   createdAt: string;
//   isPrivate?: boolean;
//   rules?: string[];
//   tags?: string[];
// }

// interface ForumResponse {
//   success: boolean;
//   data?: {
//     forum: Community;
//     messages: Post[];
//     totalMembers: number;
//     totalMessages: number;
//   };
//   message?: string;
//   error?: string;
// }

// interface MessageResponse {
//   success: boolean;
//   data?: Post;
//   message?: string;
//   error?: string;
// }

// export default function CommunityDetail() {
//   const { communityId } = useParams();
//   const navigate = useNavigate();
//   const { user } = useAuth();
//   const [community, setCommunity] = useState<Community | null>(null);
//   const [posts, setPosts] = useState<Post[]>([]);
//   const [newPost, setNewPost] = useState("");
//   const [replyingTo, setReplyingTo] = useState<string | null>(null);
//   const [replyContent, setReplyContent] = useState("");
//   const [isLoading, setIsLoading] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [bannerError, setBannerError] = useState(false);
//   const [totalMembers, setTotalMembers] = useState(0);
//   const [totalPosts, setTotalPosts] = useState(0);
//   const [isJoined, setIsJoined] = useState(false);
//   const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
//   const [editContent, setEditContent] = useState("");

//   // Check authentication
//   const checkAuth = () => {
//     const token = localStorage.getItem('token');
//     if (!token) {
//       toast.error('Please login to continue');
//       navigate('/auth/login');
//       return false;
//     }
//     return true;
//   };

//   // Fetch community data from API
//   useEffect(() => {
//     const fetchCommunityData = async () => {
//       if (!communityId) {
//         setError("Community ID is required");
//         return;
//       }

//       setIsLoading(true);
//       setError(null);

//       try {
//         const token = localStorage.getItem('token');
        
//         // 🔥 GET /api/forums/:id - Fetch forum by ID
//         const response = await fetch(`${API_BASE_URL}/forums/${communityId}`, {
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
//           throw new Error(errorData.message || errorData.error || 'Failed to fetch community');
//         }

//         const result: ForumResponse = await response.json();
//         const data = result.data || result;

//         if (data.forum) {
//           setCommunity(data.forum);
//           setTotalMembers(data.totalMembers || data.forum.members || 0);
//         }

//         // 🔥 GET /api/forums/:id/messages - Fetch messages
//         const messagesResponse = await fetch(`${API_BASE_URL}/forums/${communityId}/messages`, {
//           method: 'GET',
//           headers: {
//             'Content-Type': 'application/json',
//             'Accept': 'application/json',
//             ...(token && { Authorization: `Bearer ${token}` }),
//           },
//         });

//         if (messagesResponse.ok) {
//           const messagesResult = await messagesResponse.json();
//           const messagesData = messagesResult.data || messagesResult;
          
//           if (Array.isArray(messagesData)) {
//             const formattedPosts = messagesData.map((post: any) => ({
//               ...post,
//               likedBy: post.likedBy || [],
//               replies: post.replies || [],
//             }));
//             setPosts(formattedPosts);
//             setTotalPosts(formattedPosts.length);
//           } else if (messagesData.messages && Array.isArray(messagesData.messages)) {
//             const formattedPosts = messagesData.messages.map((post: any) => ({
//               ...post,
//               likedBy: post.likedBy || [],
//               replies: post.replies || [],
//             }));
//             setPosts(formattedPosts);
//             setTotalPosts(formattedPosts.length);
//           }
//         } else {
//           // Fallback to localStorage
//           loadFromLocalStorage();
//         }

//         toast.success(`Loaded ${data.forum?.name || 'community'}`);

//       } catch (err: any) {
//         console.error('Error fetching community:', err);
//         setError(err.message || 'Failed to load community');
//         toast.error(err.message || 'Failed to load community');
        
//         // Fallback to localStorage
//         loadFromLocalStorage();
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     const loadFromLocalStorage = () => {
//       try {
//         const stored = localStorage.getItem("communities");
//         if (stored) {
//           const communities = JSON.parse(stored);
//           const found = communities.find((c: any) => c.id === communityId);
//           if (found) {
//             setCommunity(found);
//             setError(null);
//           } else {
//             setError("Community not found");
//           }
//         }

//         const postsKey = `communityPosts_${communityId}`;
//         const storedPosts = localStorage.getItem(postsKey);
//         if (storedPosts) {
//           const parsedPosts = JSON.parse(storedPosts);
//           setPosts(parsedPosts);
//         }
//       } catch (error) {
//         console.error('Error loading from localStorage:', error);
//       }
//     };

//     fetchCommunityData();
//   }, [communityId, navigate]);

//   // Save posts to localStorage as backup
//   const savePostsToLocalStorage = (newPosts: Post[]) => {
//     setPosts(newPosts);
//     localStorage.setItem(`communityPosts_${communityId}`, JSON.stringify(newPosts));
//   };

//   // 🔥 POST /api/forums/:id/messages - Send message
//   const handleAddPost = async () => {
//     if (!newPost.trim()) {
//       toast.error("Please enter some content");
//       return;
//     }
//     if (!checkAuth()) return;

//     setIsSubmitting(true);

//     try {
//       const token = localStorage.getItem('token');
      
//       const response = await fetch(`${API_BASE_URL}/forums/${communityId}/messages`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           content: newPost,
//           authorId: user?.id,
//           author: user?.fullName || user?.email,
//           authorRole: user?.role || 'user',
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
//         throw new Error(errorData.message || errorData.error || 'Failed to create post');
//       }

//       const result: MessageResponse = await response.json();
//       const newPostData = result.data || result;

//       const postWithReplies: Post = {
//         ...newPostData,
//         likedBy: newPostData.likedBy || [],
//         replies: newPostData.replies || [],
//       };

//       const updatedPosts = [postWithReplies, ...posts];
//       savePostsToLocalStorage(updatedPosts);
//       setNewPost("");
//       setTotalPosts(prev => prev + 1);
//       toast.success("Post published!");

//     } catch (err: any) {
//       console.error('Error creating post:', err);
//       toast.error(err.message || 'Failed to create post');
      
//       // Fallback: Save locally
//       const newPostObj: Post = {
//         id: `temp-${Date.now()}`,
//         author: user?.fullName || user?.email || 'User',
//         authorId: user?.id || 'temp',
//         authorRole: user?.role as any || 'user',
//         content: newPost,
//         timestamp: new Date().toISOString(),
//         likes: 0,
//         likedBy: [],
//         replies: [],
//       };
//       const updatedPosts = [newPostObj, ...posts];
//       savePostsToLocalStorage(updatedPosts);
//       setNewPost("");
//       setTotalPosts(prev => prev + 1);
//       toast.success("Post published (offline)");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // 🔥 PATCH /api/forums/messages/:messageId - Update message
//   const handleEditPost = async (messageId: string) => {
//     if (!editContent.trim()) {
//       toast.error("Please enter content");
//       return;
//     }
//     if (!checkAuth()) return;

//     try {
//       const token = localStorage.getItem('token');
      
//       const response = await fetch(`${API_BASE_URL}/forums/messages/${messageId}`, {
//         method: 'PATCH',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           content: editContent,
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
//         throw new Error(errorData.message || errorData.error || 'Failed to update message');
//       }

//       const result = await response.json();
//       const updatedMessage = result.data || result;

//       const updatedPosts = posts.map((post) => {
//         if (post.id === messageId) {
//           return { ...post, content: updatedMessage.content };
//         }
//         return post;
//       });
//       savePostsToLocalStorage(updatedPosts);
//       setEditingMessageId(null);
//       setEditContent("");
//       toast.success("Message updated");

//     } catch (err: any) {
//       console.error('Error updating message:', err);
//       toast.error(err.message || 'Failed to update message');
//     }
//   };

//   // 🔥 POST /api/forums/:id/messages - Add reply (same as post but with parentId)
//   const handleAddReply = async (postId: string) => {
//     if (!replyContent.trim()) {
//       toast.error("Please enter a reply");
//       return;
//     }
//     if (!checkAuth()) return;
//     if (user?.role !== "admin" && user?.role !== "doctor") {
//       toast.error("Only doctors and admins can reply to posts");
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       const token = localStorage.getItem('token');
      
//       const response = await fetch(`${API_BASE_URL}/forums/${communityId}/messages`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           content: replyContent,
//           authorId: user?.id,
//           author: user?.fullName || user?.email,
//           authorRole: user?.role,
//           parentId: postId, // For replies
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
//         throw new Error(errorData.message || errorData.error || 'Failed to add reply');
//       }

//       const result = await response.json();
//       const newReply = result.data || result;

//       const updatedPosts = posts.map((post) => {
//         if (post.id === postId) {
//           return { ...post, replies: [...post.replies, newReply] };
//         }
//         return post;
//       });
//       savePostsToLocalStorage(updatedPosts);
//       setReplyContent("");
//       setReplyingTo(null);
//       toast.success("Reply added");

//     } catch (err: any) {
//       console.error('Error adding reply:', err);
//       toast.error(err.message || 'Failed to add reply');
      
//       // Fallback
//       const newReply: Reply = {
//         id: `temp-${Date.now()}`,
//         author: user?.fullName || user?.email || 'User',
//         authorId: user?.id || 'temp',
//         authorRole: user?.role as any || 'user',
//         content: replyContent,
//         timestamp: new Date().toISOString(),
//       };
//       const updatedPosts = posts.map((post) => {
//         if (post.id === postId) {
//           return { ...post, replies: [...post.replies, newReply] };
//         }
//         return post;
//       });
//       savePostsToLocalStorage(updatedPosts);
//       setReplyContent("");
//       setReplyingTo(null);
//       toast.success("Reply added (offline)");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // 🔥 POST /api/forums/messages/:messageId/like - Toggle like
//   const handleLike = async (messageId: string) => {
//     if (!checkAuth()) return;

//     const post = posts.find(p => p.id === messageId);
//     if (!post) return;

//     if (post.likedBy?.includes(user?.id || '')) {
//       toast.info("You have already liked this post");
//       return;
//     }

//     try {
//       const token = localStorage.getItem('token');
      
//       const response = await fetch(`${API_BASE_URL}/forums/messages/${messageId}/like`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           Authorization: `Bearer ${token}`,
//         },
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
//         throw new Error(errorData.message || errorData.error || 'Failed to like post');
//       }

//       const result = await response.json();
//       const updatedData = result.data || result;

//       const updatedPosts = posts.map((p) => {
//         if (p.id === messageId) {
//           return {
//             ...p,
//             likes: updatedData.likes || (p.likes || 0) + 1,
//             likedBy: updatedData.likedBy || [...(p.likedBy || []), user?.id],
//           };
//         }
//         return p;
//       });
//       savePostsToLocalStorage(updatedPosts);

//     } catch (err: any) {
//       console.error('Error liking post:', err);
//       toast.error(err.message || 'Failed to like post');
      
//       // Fallback
//       const updatedPosts = posts.map((p) => {
//         if (p.id === messageId) {
//           return {
//             ...p,
//             likes: (p.likes || 0) + 1,
//             likedBy: [...(p.likedBy || []), user?.id],
//           };
//         }
//         return p;
//       });
//       savePostsToLocalStorage(updatedPosts);
//     }
//   };

//   // 🔥 DELETE /api/forums/messages/:messageId - Delete message
//   const handleDeletePost = async (messageId: string, authorId: string) => {
//     if (!checkAuth()) return;
//     if (user?.id !== authorId && user?.role !== "admin") {
//       toast.error("You can only delete your own posts");
//       return;
//     }
//     if (!confirm("Are you sure you want to delete this post? All replies will also be deleted.")) {
//       return;
//     }

//     try {
//       const token = localStorage.getItem('token');
      
//       const response = await fetch(`${API_BASE_URL}/forums/messages/${messageId}`, {
//         method: 'DELETE',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           Authorization: `Bearer ${token}`,
//         },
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
//         throw new Error(errorData.message || errorData.error || 'Failed to delete post');
//       }

//       const updatedPosts = posts.filter((post) => post.id !== messageId);
//       savePostsToLocalStorage(updatedPosts);
//       setTotalPosts(prev => prev - 1);
//       toast.success("Post deleted");

//     } catch (err: any) {
//       console.error('Error deleting post:', err);
//       toast.error(err.message || 'Failed to delete post');
      
//       // Fallback
//       const updatedPosts = posts.filter((post) => post.id !== messageId);
//       savePostsToLocalStorage(updatedPosts);
//       setTotalPosts(prev => prev - 1);
//       toast.success("Post deleted (offline)");
//     }
//   };

//   // 🔥 DELETE /api/forums/messages/:messageId - Delete reply (same endpoint)
//   const handleDeleteReply = async (postId: string, replyId: string, replyAuthorId: string) => {
//     if (!checkAuth()) return;
//     if (user?.id !== replyAuthorId && user?.role !== "admin") {
//       toast.error("You can only delete your own replies");
//       return;
//     }
//     if (!confirm("Are you sure you want to delete this reply?")) {
//       return;
//     }

//     try {
//       const token = localStorage.getItem('token');
      
//       const response = await fetch(`${API_BASE_URL}/forums/messages/${replyId}`, {
//         method: 'DELETE',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           Authorization: `Bearer ${token}`,
//         },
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
//         throw new Error(errorData.message || errorData.error || 'Failed to delete reply');
//       }

//       const updatedPosts = posts.map((post) => {
//         if (post.id === postId) {
//           return {
//             ...post,
//             replies: post.replies.filter((reply) => reply.id !== replyId),
//           };
//         }
//         return post;
//       });
//       savePostsToLocalStorage(updatedPosts);
//       toast.success("Reply deleted");

//     } catch (err: any) {
//       console.error('Error deleting reply:', err);
//       toast.error(err.message || 'Failed to delete reply');
      
//       // Fallback
//       const updatedPosts = posts.map((post) => {
//         if (post.id === postId) {
//           return {
//             ...post,
//             replies: post.replies.filter((reply) => reply.id !== replyId),
//           };
//         }
//         return post;
//       });
//       savePostsToLocalStorage(updatedPosts);
//       toast.success("Reply deleted (offline)");
//     }
//   };

//   const getRoleIcon = (role: string) => {
//     if (role === "admin") return <Shield size={14} className="text-red-500" />;
//     if (role === "doctor") return <Stethoscope size={14} className="text-green-500" />;
//     return <User size={14} className="text-blue-500" />;
//   };

//   const getRoleColor = (role: string) => {
//     if (role === "admin") return "bg-red-100 text-red-700";
//     if (role === "doctor") return "bg-green-100 text-green-700";
//     return "bg-blue-100 text-blue-700";
//   };

//   const hasUserLiked = (post: Post) => {
//     if (!user) return false;
//     return (post.likedBy || []).includes(user.id);
//   };

//   if (isLoading) {
//     return (
//       <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
//         <div className="text-center space-y-4">
//           <Loader2 className="w-12 h-12 animate-spin text-[#7CB7C5] mx-auto" />
//           <p className="text-slate-500 font-medium">Loading community...</p>
//         </div>
//       </div>
//     );
//   }

//   if (error || !community) {
//     return (
//       <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
//         <div className="text-center max-w-md px-6">
//           <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
//             <AlertCircle className="w-10 h-10 text-red-500" />
//           </div>
//           <h2 className="text-2xl font-bold text-gray-800 mb-2">
//             Community Not Found
//           </h2>
//           <p className="text-gray-600 mb-4">
//             {error || "The community you are looking for does not exist."}
//           </p>
//           <Button
//             onClick={() => navigate("/community")}
//             className="bg-[#7CB7C5] hover:bg-[#6AA6B4]"
//           >
//             Back to Communities
//           </Button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-[#F8FAFC] pb-20">
//       {/* Banner */}
//       <section className="relative pt-24 pb-32 overflow-hidden bg-slate-950">
//         {community.bannerImage && !bannerError && (
//           <>
//             <div className="absolute inset-0 z-0">
//               <img
//                 src={community.bannerImage}
//                 className="w-full h-full object-cover opacity-40"
//                 alt=""
//                 onError={() => setBannerError(true)}
//               />
//               <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent" />
//             </div>
//           </>
//         )}
//         {(!community.bannerImage || bannerError) && (
//           <div className="absolute inset-0 z-0 bg-gradient-to-r from-slate-800 to-slate-900 opacity-50" />
//         )}
//         <div className="container mx-auto px-6 relative z-10">
//           <Button
//             variant="ghost"
//             onClick={() => navigate("/community")}
//             className="mb-6 text-white hover:bg-white/10 gap-2"
//           >
//             <ChevronLeft size={18} /> Back to Communities
//           </Button>
          
//           <div className="flex items-start justify-between">
//             <div>
//               <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight">
//                 {community.name}
//               </h1>
//               <p className="text-slate-300 text-lg mt-2 max-w-2xl">
//                 {community.description}
//               </p>
//               <div className="flex flex-wrap items-center gap-3 mt-4">
//                 <Badge className="bg-[#7CB7C5]/20 text-[#7CB7C5] border-none">
//                   {community.category}
//                 </Badge>
//                 <span className="text-slate-400 text-sm flex items-center gap-1">
//                   <Users size={14} />
//                   {totalMembers} members
//                 </span>
//                 <span className="text-slate-400 text-sm flex items-center gap-1">
//                   <MessageCircle size={14} />
//                   {totalPosts} posts
//                 </span>
//                 {community.isPrivate && (
//                   <Badge variant="outline" className="text-yellow-400 border-yellow-400">
//                     Private
//                   </Badge>
//                 )}
//               </div>
//             </div>
//             <Button
//               variant={isJoined ? "outline" : "default"}
//               className={isJoined ? "bg-transparent border-white text-white hover:bg-white/10" : "bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white"}
//               onClick={() => setIsJoined(!isJoined)}
//             >
//               {isJoined ? "Joined ✓" : "Join Community"}
//             </Button>
//           </div>
//         </div>
//       </section>

//       <div className="max-w-4xl mx-auto px-6 -mt-16 relative z-20">
//         {/* Form Post Baru */}
//         <Card className="border-none shadow-xl rounded-[2rem] bg-white mb-8">
//           <CardContent className="p-6 space-y-4">
//             <div className="flex items-center justify-between">
//               <h2 className="text-xl font-black tracking-tight text-slate-800">
//                 Share your experience
//               </h2>
//               {user && (
//                 <Badge className={`${getRoleColor(user.role || 'user')}`}>
//                   {user.role || 'User'}
//                 </Badge>
//               )}
//             </div>
//             <Textarea
//               placeholder="Write about your health journey, ask questions, or share tips..."
//               value={newPost}
//               onChange={(e) => setNewPost(e.target.value)}
//               rows={3}
//               className="rounded-xl border-slate-100 bg-slate-50 focus:bg-white p-4 resize-none"
//               disabled={isSubmitting}
//             />
//             <div className="flex justify-end gap-2">
//               {community.tags && community.tags.length > 0 && (
//                 <div className="flex items-center gap-1 mr-auto">
//                   {community.tags.slice(0, 3).map((tag, i) => (
//                     <span key={i} className="text-[8px] bg-slate-100 px-2 py-1 rounded-full text-slate-500">
//                       #{tag}
//                     </span>
//                   ))}
//                 </div>
//               )}
//               <Button
//                 onClick={handleAddPost}
//                 disabled={isSubmitting || !newPost.trim()}
//                 className="bg-[#7CB7C5] hover:bg-[#6AA6B4] rounded-xl px-6"
//               >
//                 {isSubmitting ? (
//                   <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                 ) : (
//                   <Send size={16} className="mr-2" />
//                 )}
//                 Post
//               </Button>
//             </div>
//           </CardContent>
//         </Card>

//         {/* Daftar Postingan */}
//         <div className="space-y-6">
//           <div className="flex items-center justify-between">
//             <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
//               <MessageCircle size={20} /> Community Discussions
//               <Badge variant="secondary" className="ml-2">
//                 {posts.length}
//               </Badge>
//             </h2>
//             <Button
//               variant="ghost"
//               size="sm"
//               onClick={() => window.location.reload()}
//               className="text-slate-400 hover:text-[#7CB7C5]"
//             >
//               <RefreshCw className="w-4 h-4" />
//             </Button>
//           </div>

//           <AnimatePresence>
//             {posts.length === 0 ? (
//               <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
//                 <MessageCircle className="w-12 h-12 mx-auto mb-4 text-slate-300" />
//                 <h3 className="text-lg font-bold text-slate-700">No posts yet</h3>
//                 <p className="text-slate-400 text-sm">Be the first to share in this community!</p>
//               </div>
//             ) : (
//               posts.map((post) => (
//                 <motion.div
//                   key={post.id}
//                   initial={{ opacity: 0, y: 20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   exit={{ opacity: 0 }}
//                   className="space-y-4"
//                 >
//                   <Card className={`border-none shadow-sm hover:shadow-md transition rounded-xl bg-white ${post.isPinned ? 'border-l-4 border-l-[#7CB7C5]' : ''}`}>
//                     <CardContent className="p-5 space-y-3">
//                       {/* Header Post */}
//                       <div className="flex justify-between items-start">
//                         <div className="flex items-center gap-3">
//                           <div
//                             className={`w-9 h-9 rounded-full ${getRoleColor(post.authorRole)} flex items-center justify-center`}
//                           >
//                             {getRoleIcon(post.authorRole)}
//                           </div>
//                           <div>
//                             <div className="flex items-center gap-2">
//                               <p className="font-bold text-slate-800 text-sm">
//                                 {post.author}
//                               </p>
//                               {post.isVerified && (
//                                 <CheckCircle2 className="w-3 h-3 text-blue-500" />
//                               )}
//                               {post.isPinned && (
//                                 <Pin className="w-3 h-3 text-amber-500" />
//                               )}
//                             </div>
//                             <div className="flex items-center gap-2 text-xs text-slate-400">
//                               <span className={`capitalize ${getRoleColor(post.authorRole)} px-1.5 py-0.5 rounded-full text-[8px] font-bold`}>
//                                 {post.authorRole}
//                               </span>
//                               <span>•</span>
//                               <span>
//                                 {new Date(post.timestamp).toLocaleDateString()}
//                               </span>
//                               {post.category && (
//                                 <>
//                                   <span>•</span>
//                                   <Badge variant="outline" className="text-[8px]">
//                                     {post.category}
//                                   </Badge>
//                                 </>
//                               )}
//                             </div>
//                           </div>
//                         </div>
//                         <div className="flex items-center gap-2">
//                           <button
//                             onClick={() => handleLike(post.id)}
//                             className={`flex items-center gap-1 transition px-2 py-1 rounded-full ${
//                               hasUserLiked(post)
//                                 ? "text-rose-500 bg-rose-50"
//                                 : "text-slate-400 hover:text-rose-500 hover:bg-rose-50"
//                             }`}
//                             disabled={hasUserLiked(post)}
//                           >
//                             <Heart
//                               size={16}
//                               className={hasUserLiked(post) ? "fill-rose-500" : ""}
//                             />
//                             <span className="text-xs">{post.likes || 0}</span>
//                           </button>
//                           {(user?.id === post.authorId || user?.role === "admin") && (
//                             <>
//                               <button
//                                 onClick={() => {
//                                   setEditingMessageId(post.id);
//                                   setEditContent(post.content);
//                                 }}
//                                 className="text-slate-400 hover:text-blue-500 transition p-1 rounded-full hover:bg-blue-50"
//                                 title="Edit post"
//                               >
//                                 <Edit size={16} />
//                               </button>
//                               <button
//                                 onClick={() => handleDeletePost(post.id, post.authorId)}
//                                 className="text-slate-400 hover:text-red-500 transition p-1 rounded-full hover:bg-red-50"
//                                 title="Delete post"
//                               >
//                                 <Trash2 size={16} />
//                               </button>
//                             </>
//                           )}
//                         </div>
//                       </div>
                      
//                       {/* Konten Post */}
//                       {editingMessageId === post.id ? (
//                         <div className="space-y-2">
//                           <Textarea
//                             value={editContent}
//                             onChange={(e) => setEditContent(e.target.value)}
//                             rows={2}
//                             className="rounded-lg text-sm"
//                           />
//                           <div className="flex gap-2 justify-end">
//                             <Button
//                               size="sm"
//                               variant="outline"
//                               onClick={() => {
//                                 setEditingMessageId(null);
//                                 setEditContent("");
//                               }}
//                             >
//                               Cancel
//                             </Button>
//                             <Button
//                               size="sm"
//                               onClick={() => handleEditPost(post.id)}
//                               className="bg-[#7CB7C5] hover:bg-[#6AA6B4]"
//                             >
//                               Save
//                             </Button>
//                           </div>
//                         </div>
//                       ) : (
//                         <p className="text-slate-700 text-sm leading-relaxed">
//                           {post.content}
//                         </p>
//                       )}
                      
//                       {post.tags && post.tags.length > 0 && (
//                         <div className="flex flex-wrap gap-1">
//                           {post.tags.map((tag, i) => (
//                             <span key={i} className="text-[8px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-500">
//                               #{tag}
//                             </span>
//                           ))}
//                         </div>
//                       )}
                      
//                       {/* Tombol Reply (hanya dokter/admin) */}
//                       <div className="flex justify-end">
//                         {user && (user.role === "admin" || user.role === "doctor") && (
//                           <Button
//                             variant="ghost"
//                             size="sm"
//                             onClick={() => setReplyingTo(replyingTo === post.id ? null : post.id)}
//                             className="text-[#7CB7C5]"
//                           >
//                             <MessageCircle size={14} className="mr-1" /> 
//                             Reply ({post.replies?.length || 0})
//                           </Button>
//                         )}
//                       </div>
//                     </CardContent>
//                   </Card>

//                   {/* Replies */}
//                   {post.replies && post.replies.length > 0 && (
//                     <div className="ml-6 pl-3 border-l-2 border-slate-200 space-y-2">
//                       {post.replies.map((reply) => (
//                         <Card
//                           key={reply.id}
//                           className="border-none shadow-sm rounded-lg bg-slate-50"
//                         >
//                           <CardContent className="p-3">
//                             <div className="flex items-center justify-between">
//                               <div className="flex items-center gap-2">
//                                 <div
//                                   className={`w-7 h-7 rounded-full ${getRoleColor(reply.authorRole)} flex items-center justify-center`}
//                                 >
//                                   {getRoleIcon(reply.authorRole)}
//                                 </div>
//                                 <div>
//                                   <p className="font-semibold text-xs text-slate-800">
//                                     {reply.author}
//                                   </p>
//                                   <span className="text-[9px] text-slate-400">
//                                     {new Date(reply.timestamp).toLocaleTimeString([], {
//                                       hour: "2-digit",
//                                       minute: "2-digit",
//                                     })}
//                                   </span>
//                                 </div>
//                                 <Badge className={`text-[8px] ${getRoleColor(reply.authorRole)}`}>
//                                   {reply.authorRole}
//                                 </Badge>
//                               </div>
//                               {(user?.id === reply.authorId || user?.role === "admin") && (
//                                 <button
//                                   onClick={() => handleDeleteReply(post.id, reply.id, reply.authorId)}
//                                   className="text-slate-400 hover:text-red-500 transition p-1 rounded-full hover:bg-red-50"
//                                   title="Delete reply"
//                                 >
//                                   <Trash2 size={12} />
//                                 </button>
//                               )}
//                             </div>
//                             <p className="text-xs text-slate-600 mt-1">
//                               {reply.content}
//                             </p>
//                           </CardContent>
//                         </Card>
//                       ))}
//                     </div>
//                   )}

//                   {/* Form Reply */}
//                   {replyingTo === post.id && (
//                     <motion.div
//                       initial={{ opacity: 0, height: 0 }}
//                       animate={{ opacity: 1, height: "auto" }}
//                       exit={{ opacity: 0, height: 0 }}
//                       className="ml-6 mt-2 p-3 bg-white rounded-lg shadow-sm border"
//                     >
//                       <Textarea
//                         placeholder="Write your reply as doctor/admin..."
//                         value={replyContent}
//                         onChange={(e) => setReplyContent(e.target.value)}
//                         rows={2}
//                         className="rounded-lg mb-2 text-sm"
//                         disabled={isSubmitting}
//                       />
//                       <div className="flex justify-end gap-2">
//                         <Button
//                           variant="outline"
//                           size="sm"
//                           onClick={() => setReplyingTo(null)}
//                         >
//                           Cancel
//                         </Button>
//                         <Button
//                           size="sm"
//                           onClick={() => handleAddReply(post.id)}
//                           disabled={isSubmitting || !replyContent.trim()}
//                           className="bg-[#7CB7C5] hover:bg-[#6AA6B4]"
//                         >
//                           {isSubmitting ? (
//                             <Loader2 className="w-3 h-3 mr-1 animate-spin" />
//                           ) : null}
//                           Reply
//                         </Button>
//                       </div>
//                     </motion.div>
//                   )}
//                 </motion.div>
//               ))
//             )}
//           </AnimatePresence>
//         </div>

//         {/* Community Rules */}
//         {community.rules && community.rules.length > 0 && (
//           <div className="mt-8 p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
//             <h3 className="font-bold text-sm text-slate-800 mb-2 flex items-center gap-2">
//               <Shield size={16} className="text-[#7CB7C5]" />
//               Community Rules
//             </h3>
//             <ul className="space-y-1">
//               {community.rules.map((rule, i) => (
//                 <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
//                   <span className="text-[#7CB7C5] font-bold">{i + 1}.</span>
//                   {rule}
//                 </li>
//               ))}
//             </ul>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// // RefreshCw icon for reload button
// function RefreshCw(props: any) {
//   return (
//     <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//       <path d="M23 4v6h-6" />
//       <path d="M1 20v-6h6" />
//       <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
//     </svg>
//   );
// }

// function CheckCircle2(props: any) {
//   return (
//     <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//       <circle cx="12" cy="12" r="10" />
//       <path d="M9 12l2 2 4-4" />
//     </svg>
//   );
// }