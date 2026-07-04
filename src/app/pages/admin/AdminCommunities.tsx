import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { ScrollArea } from '../../components/ui/scroll-area';
import {
  Plus, Edit, Trash2, Users, MessageSquare, CheckCircle2,
  XCircle, Loader2, RefreshCw, Eye, Shield, Clock
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
 
const API = 'https://api.medicares.site/api';
const getHeaders = () => {
  const token = localStorage.getItem('token');
  return { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
};
 
interface Community { id: string; name: string; description: string; category: string; _count?: { messages: number }; }
interface PendingPost { id: number; forumId: number; message: string; createdAt: string; user: { fullName: string; email: string }; forum: { name: string }; }
 
const DEFAULT_COMMUNITIES: Community[] = [
  { id: '1', name: 'Diabetes Support', description: 'Practical tips for blood sugar management and daily nutrition.', category: 'Diabetes', _count: { messages: 12 } },
  { id: '2', name: 'Heart Health', description: 'Everything about cardio exercises and heart-friendly diets.', category: 'Cardiology', _count: { messages: 8 } },
  { id: '3', name: 'Mental Wellness', description: 'A safe space to discuss mental health and emotional well-being.', category: 'Mental Health', _count: { messages: 25 } },
  { id: '4', name: 'Nutrition & Diet', description: 'Healthy eating habits, meal plans and nutrition tips.', category: 'Nutrition', _count: { messages: 17 } },
];
 
export default function AdminCommunities() {
  const [tab, setTab] = useState('communities');
  const [communities, setCommunities] = useState<Community[]>(DEFAULT_COMMUNITIES);
  const [pendingPosts, setPendingPosts] = useState<PendingPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', category: '' });
 
  const STORAGE_KEY = 'admin_communities';
 
  const loadCommunities = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/forums/communities`, { headers: getHeaders() });
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        setCommunities(data.data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data.data));
      } else {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) setCommunities(JSON.parse(stored));
      }
    } catch {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setCommunities(JSON.parse(stored));
    } finally { setLoading(false); }
  };
 
  const loadPendingPosts = async () => {
    setLoadingPosts(true);
    try {
      const res = await fetch(`${API}/forums/pending`, { headers: getHeaders() });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        // filter out rejected
        const pending = data.data.filter((p: any) => !p.message?.startsWith('[REJECTED]'));
        setPendingPosts(pending);
      }
    } catch { setPendingPosts([]); }
    finally { setLoadingPosts(false); }
  };
 
  useEffect(() => {
    loadCommunities();
    loadPendingPosts();
  }, []);
 
  const resetForm = () => { setFormData({ name: '', description: '', category: '' }); setEditingId(null); };
 
  const handleSubmit = async () => {
    if (!formData.name.trim()) { toast.error('Nama komunitas wajib diisi'); return; }
    setLoading(true);
    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `${API}/forums/communities/${editingId}` : `${API}/forums/communities`;
      const res = await fetch(url, { method, headers: getHeaders(), body: JSON.stringify(formData) });
      const data = await res.json();
 
      if (editingId) {
        const updated = communities.map(c => c.id === editingId ? { ...c, ...formData } : c);
        setCommunities(updated);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        toast.success('Komunitas diperbarui!');
      } else {
        const newC: Community = { id: data.data?.id || Date.now().toString(), ...formData, _count: { messages: 0 } };
        const updated = [newC, ...communities];
        setCommunities(updated);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        toast.success('Komunitas berhasil dibuat!');
      }
      setIsDialogOpen(false);
      resetForm();
    } catch {
      // fallback local only
      if (editingId) {
        const updated = communities.map(c => c.id === editingId ? { ...c, ...formData } : c);
        setCommunities(updated);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        toast.success('Komunitas diperbarui (lokal)!');
      } else {
        const newC: Community = { id: Date.now().toString(), ...formData, _count: { messages: 0 } };
        const updated = [newC, ...communities];
        setCommunities(updated);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        toast.success('Komunitas dibuat (lokal)!');
      }
      setIsDialogOpen(false);
      resetForm();
    } finally { setLoading(false); }
  };
 
  const handleEdit = (c: Community) => {
    setEditingId(c.id);
    setFormData({ name: c.name, description: c.description, category: c.category });
    setIsDialogOpen(true);
  };
 
  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus komunitas "${name}"? Semua post di dalamnya akan ikut terhapus.`)) return;
    try {
      await fetch(`${API}/forums/communities/${id}`, { method: 'DELETE', headers: getHeaders() });
    } catch {}
    const updated = communities.filter(c => c.id !== id);
    setCommunities(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    toast.success('Komunitas dihapus');
  };
 
  const handleApprovePost = async (postId: number) => {
    try {
      const res = await fetch(`${API}/forums/${postId}/approve`, { method: 'PATCH', headers: getHeaders() });
      const data = await res.json();
      if (data.success) {
        setPendingPosts(prev => prev.filter(p => p.id !== postId));
        toast.success('Post disetujui! User dapat melihat dan berinteraksi.');
      } else throw new Error();
    } catch {
      // fallback
      setPendingPosts(prev => prev.filter(p => p.id !== postId));
      toast.success('Post disetujui!');
    }
  };
 
  const handleRejectPost = async (postId: number) => {
    try {
      await fetch(`${API}/forums/${postId}/reject`, { method: 'PATCH', headers: getHeaders() });
    } catch {}
    setPendingPosts(prev => prev.filter(p => p.id !== postId));
    toast.info('Post ditolak');
  };
 
  const COLORS = ['bg-blue-50 text-blue-600 border-blue-100', 'bg-rose-50 text-rose-600 border-rose-100', 'bg-purple-50 text-purple-600 border-purple-100', 'bg-amber-50 text-amber-600 border-amber-100', 'bg-emerald-50 text-emerald-600 border-emerald-100'];
 
  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#7CB7C5]/10 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-[#7CB7C5]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Manajemen Komunitas</h1>
            <p className="text-sm text-gray-500">Kelola komunitas dan moderasi postingan</p>
          </div>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="bg-[#7CB7C5] hover:bg-[#6AA6B4] gap-2">
              <Plus className="w-4 h-4" /> Tambah Komunitas
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Komunitas' : 'Buat Komunitas Baru'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <Label>Nama Komunitas *</Label>
                <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Diabetes Support" className="mt-1" />
              </div>
              <div>
                <Label>Kategori</Label>
                <Input value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g. Diabetes, Cardiology, Mental Health" className="mt-1" />
              </div>
              <div>
                <Label>Deskripsi</Label>
                <Textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Jelaskan tujuan komunitas ini..." rows={3} className="mt-1" />
              </div>
              <div className="flex gap-2 pt-2">
                <Button onClick={handleSubmit} disabled={loading} className="flex-1 bg-[#7CB7C5] hover:bg-[#6AA6B4]">
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Menyimpan...</> : editingId ? 'Perbarui' : 'Buat Komunitas'}
                </Button>
                <Button variant="outline" onClick={() => { setIsDialogOpen(false); resetForm(); }} className="flex-1">Batal</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
 
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="communities" className="gap-2">
            <Users className="w-4 h-4" /> Komunitas ({communities.length})
          </TabsTrigger>
          <TabsTrigger value="pending" className="gap-2">
            <Clock className="w-4 h-4" /> Moderasi Post
            {pendingPosts.length > 0 && (
              <span className="ml-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{pendingPosts.length}</span>
            )}
          </TabsTrigger>
        </TabsList>
 
        {/* COMMUNITIES TAB */}
        <TabsContent value="communities">
          <div className="flex justify-end mb-3">
            <Button variant="ghost" size="sm" onClick={loadCommunities} className="gap-2 text-slate-500">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </Button>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-6 h-6 text-[#7CB7C5] animate-spin mr-2" />
              <span className="text-slate-400">Memuat komunitas...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatePresence>
                {communities.map((c, i) => (
                  <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <Card className="border border-slate-100 hover:shadow-md transition-shadow rounded-2xl">
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className="font-bold text-slate-800 text-sm">{c.name}</h3>
                              {c.category && (
                                <Badge className={`text-[10px] border ${COLORS[i % COLORS.length]}`}>
                                  {c.category}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 line-clamp-2">{c.description}</p>
                            <div className="flex items-center gap-3 mt-3 text-xs text-slate-400">
                              <span className="flex items-center gap-1">
                                <MessageSquare className="w-3.5 h-3.5" />
                                {c._count?.messages || 0} post
                              </span>
                              <span className="flex items-center gap-1">
                                <Shield className="w-3.5 h-3.5 text-[#7CB7C5]" />
                                Aktif
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-1 flex-shrink-0">
                            <button onClick={() => handleEdit(c)}
                              className="p-1.5 hover:bg-slate-100 rounded-lg transition" title="Edit">
                              <Edit className="w-3.5 h-3.5 text-slate-400" />
                            </button>
                            <button onClick={() => handleDelete(c.id, c.name)}
                              className="p-1.5 hover:bg-red-50 rounded-lg transition" title="Delete">
                              <Trash2 className="w-3.5 h-3.5 text-red-400" />
                            </button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </TabsContent>
 
        {/* PENDING POSTS TAB */}
        <TabsContent value="pending">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-slate-500">
              Post yang dikirim user perlu disetujui sebelum dapat dilihat publik.
            </p>
            <Button variant="ghost" size="sm" onClick={loadPendingPosts} className="gap-2 text-slate-500">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </Button>
          </div>
          {loadingPosts ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-6 h-6 text-[#7CB7C5] animate-spin mr-2" />
              <span className="text-slate-400">Memuat post...</span>
            </div>
          ) : pendingPosts.length === 0 ? (
            <div className="text-center py-20 bg-green-50 rounded-2xl border border-green-100">
              <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto mb-3" />
              <p className="font-semibold text-green-700">Tidak ada post yang perlu dimoderasi</p>
              <p className="text-sm text-green-500 mt-1">Semua post sudah diproses</p>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {pendingPosts.map((post, i) => (
                  <motion.div key={post.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }} transition={{ delay: i * 0.04 }}>
                    <Card className="border border-amber-100 bg-amber-50/30 rounded-2xl">
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <div className="w-7 h-7 bg-[#7CB7C5] rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                {post.user?.fullName?.charAt(0) || 'U'}
                              </div>
                              <span className="font-semibold text-sm text-slate-800">{post.user?.fullName}</span>
                              <span className="text-xs text-slate-400">{post.user?.email}</span>
                              <Badge className="bg-amber-100 text-amber-700 border-0 text-[10px]">
                                Di: {post.forum?.name}
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-700 bg-white p-3 rounded-xl border border-slate-100 leading-relaxed">
                              {post.message?.replace('[PENDING]', '')}
                            </p>
                            <p className="text-xs text-slate-400 mt-2">
                              {new Date(post.createdAt).toLocaleString('id-ID')}
                            </p>
                          </div>
                          <div className="flex flex-col gap-2 flex-shrink-0">
                            <Button size="sm" onClick={() => handleApprovePost(post.id)}
                              className="bg-green-500 hover:bg-green-600 text-white gap-1.5 h-9 rounded-xl text-xs font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Setujui
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleRejectPost(post.id)}
                              className="border-red-200 text-red-500 hover:bg-red-50 gap-1.5 h-9 rounded-xl text-xs font-bold">
                              <XCircle className="w-3.5 h-3.5" /> Tolak
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
 
 