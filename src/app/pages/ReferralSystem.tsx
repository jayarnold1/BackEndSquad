import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { RefreshCw } from 'lucide-react';

/* =========================
   CONFIG
========================= */
const API_BASE = 'https://api.medicares.site/api';

const getAuthToken = () => localStorage.getItem('token');

/* =========================
   FETCH HELPER (DEBUG + SAFE)
========================= */
const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken();

  if (!token) {
    toast.error('Token tidak ditemukan, silakan login');
    throw new Error('No token');
  }

  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const raw = await res.text();

  console.log('======================');
  console.log('URL:', url);
  console.log('STATUS:', res.status);
  console.log('RAW RESPONSE:', raw);
  console.log('======================');

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error('Response bukan JSON:\n' + raw);
  }

  if (!res.ok) {
    throw new Error(data.message || 'Terjadi kesalahan API');
  }

  return data;
};

/* =========================
   TYPE
========================= */
interface Referral {
  id: number;
  specialistType: string;
  reason: string;
  urgency: string;
  status: string;
  expiryDate: string;
  createdAt: string;
}

/* =========================
   COMPONENT
========================= */
export default function ReferralSystem() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    specialistType: '',
    reason: '',
    urgency: 'routine',
  });

  /* =========================
     LOAD DATA
  ========================= */
  useEffect(() => {
    loadReferrals();
  }, []);

  const loadReferrals = async () => {
    try {
      setLoading(true);

      // ✅ FIX: plural endpoint
      const res = await fetchWithAuth(`${API_BASE}/referrals`);

      setReferrals(res.data || []);

    } catch (err: any) {
      console.error(err);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     EXTEND (PATCH)
  ========================= */
  const handleRenew = async (id: number) => {
    try {
      await fetchWithAuth(`${API_BASE}/referrals/${id}/extend`, {
        method: 'PATCH',
      });

      toast.success('Rujukan berhasil diperpanjang');
      loadReferrals();

    } catch (err: any) {
      toast.error(err.message);
    }
  };

  /* =========================
     CREATE
  ========================= */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await fetchWithAuth(`${API_BASE}/referrals`, {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      toast.success('Rujukan berhasil dibuat');

      setFormData({
        specialistType: '',
        reason: '',
        urgency: 'routine',
      });

      loadReferrals();

    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  /* =========================
     LOADING UI
  ========================= */
  if (loading) {
    return (
      <div className="flex justify-center mt-20">
        <RefreshCw className="animate-spin" />
      </div>
    );
  }

  /* =========================
     MAIN UI
  ========================= */
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">

      <h1 className="text-2xl font-bold">Referral System</h1>

      {/* LIST */}
      <Card>
        <CardHeader>
          <CardTitle>Rujukan Saya</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">

          {referrals.length === 0 && (
            <p className="text-gray-500">Belum ada rujukan</p>
          )}

          {referrals.map((r) => (
            <div key={r.id} className="border p-4 rounded">

              <p className="font-bold">{r.specialistType}</p>
              <p className="text-sm text-gray-600">{r.reason}</p>

              <p className="text-sm">Status: {r.status}</p>
              <p className="text-sm">
                Expired: {new Date(r.expiryDate).toLocaleDateString()}
              </p>

              {r.status === 'ACTIVE' && (
                <Button
                  onClick={() => handleRenew(r.id)}
                  className="mt-2"
                >
                  Perpanjang
                </Button>
              )}

            </div>
          ))}

        </CardContent>
      </Card>

      {/* FORM */}
      <Card>
        <CardHeader>
          <CardTitle>Buat Rujukan</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <Label>Spesialis</Label>
              <select
                className="w-full border p-2 rounded"
                value={formData.specialistType}
                onChange={(e) =>
                  setFormData({ ...formData, specialistType: e.target.value })
                }
                required
              >
                <option value="">Pilih Spesialis</option>
                <option>Kardiologi</option>
                <option>Neurologi</option>
                <option>Ortopedi</option>
              </select>
            </div>

            <div>
              <Label>Alasan</Label>
              <Textarea
                value={formData.reason}
                onChange={(e) =>
                  setFormData({ ...formData, reason: e.target.value })
                }
                required
              />
            </div>

            <div>
              <Label>Urgensi</Label>
              <select
                className="w-full border p-2 rounded"
                value={formData.urgency}
                onChange={(e) =>
                  setFormData({ ...formData, urgency: e.target.value })
                }
              >
                <option value="routine">Routine</option>
                <option value="urgent">Urgent</option>
                <option value="emergency">Emergency</option>
              </select>
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Mengirim...' : 'Kirim Rujukan'}
            </Button>

          </form>
        </CardContent>
      </Card>

    </div>
  );
}

// import { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router';
// import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
// import { Button } from '../components/ui/button';
// import { Label } from '../components/ui/label';
// import { Textarea } from '../components/ui/textarea';
// import { Input } from '../components/ui/input';
// import { toast } from 'sonner';
// import { 
//   RefreshCw, 
//   Loader2, 
//   AlertCircle, 
//   CheckCircle2, 
//   Clock, 
//   User, 
//   Stethoscope, 
//   Calendar, 
//   FileText,
//   Plus,
//   ChevronRight,
//   Search,
//   Filter,
//   X,
//   Edit,
//   Trash2
// } from 'lucide-react';
// import { motion, AnimatePresence } from 'motion/react';

// /* =========================
//    CONFIG
// ========================= */
// const API_BASE = 'https://api.medicares.site/api';

// const getAuthToken = () => localStorage.getItem('token');

// /* =========================
//    FETCH HELPER (DEBUG + SAFE)
// ========================= */
// const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
//   const token = getAuthToken();

//   if (!token) {
//     toast.error('Token tidak ditemukan, silakan login');
//     navigate('/auth/login');
//     throw new Error('No token');
//   }

//   const res = await fetch(url, {
//     ...options,
//     headers: {
//       'Content-Type': 'application/json',
//       Authorization: `Bearer ${token}`,
//       Accept: 'application/json',
//       ...options.headers,
//     },
//   });

//   // Handle 401 Unauthorized
//   if (res.status === 401) {
//     localStorage.removeItem('token');
//     localStorage.removeItem('user');
//     toast.error('Session expired. Please login again.');
//     navigate('/auth/login');
//     throw new Error('Unauthorized');
//   }

//   const raw = await res.text();

//   console.log('======================');
//   console.log('URL:', url);
//   console.log('STATUS:', res.status);
//   console.log('RAW RESPONSE:', raw);
//   console.log('======================');

//   let data;
//   try {
//     data = JSON.parse(raw);
//   } catch {
//     throw new Error('Response bukan JSON:\n' + raw);
//   }

//   if (!res.ok) {
//     throw new Error(data.message || data.error || 'Terjadi kesalahan API');
//   }

//   return data;
// };

// /* =========================
//    TYPE
// ========================= */
// interface Referral {
//   id: number;
//   specialistType: string;
//   specialist?: string;
//   reason: string;
//   urgency: string;
//   status: string;
//   expiryDate: string;
//   createdAt: string;
//   patientId?: string;
//   patientName?: string;
//   doctorId?: string;
//   doctorName?: string;
//   notes?: string;
// }

// interface ReferralResponse {
//   success: boolean;
//   data?: Referral[];
//   message?: string;
//   error?: string;
//   pagination?: {
//     total: number;
//     page: number;
//     limit: number;
//     totalPages: number;
//   };
// }

// /* =========================
//    COMPONENT
// ========================= */
// export default function ReferralSystem() {
//   const navigate = useNavigate();
//   const [referrals, setReferrals] = useState<Referral[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [filter, setFilter] = useState<'all' | 'active' | 'expired' | 'completed'>('all');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedReferral, setSelectedReferral] = useState<Referral | null>(null);
//   const [showDetail, setShowDetail] = useState(false);
//   const [editingReferral, setEditingReferral] = useState<Referral | null>(null);
//   const [showEditForm, setShowEditForm] = useState(false);

//   const [formData, setFormData] = useState({
//     specialistType: '',
//     reason: '',
//     urgency: 'routine',
//     patientName: '',
//     patientId: '',
//     notes: '',
//   });

//   // Edit form state
//   const [editFormData, setEditFormData] = useState({
//     specialistType: '',
//     reason: '',
//     urgency: 'routine',
//     patientName: '',
//     notes: '',
//   });

//   /* =========================
//      LOAD DATA - GET /api/referrals
//   ========================= */
//   useEffect(() => {
//     loadReferrals();
//   }, []);

//   const loadReferrals = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       // 🔥 GET /api/referrals - Fetch all referrals for user
//       const res = await fetchWithAuth(`${API_BASE}/referrals`);

//       // Handle different response structures
//       let referralsData = res.data || res;
//       if (referralsData && Array.isArray(referralsData)) {
//         setReferrals(referralsData);
//       } else if (referralsData && referralsData.referrals && Array.isArray(referralsData.referrals)) {
//         setReferrals(referralsData.referrals);
//       } else {
//         setReferrals([]);
//       }

//       // Save to localStorage as backup
//       saveToLocalStorage(referralsData);

//       toast.success(`Loaded ${referrals.length} referrals`);

//     } catch (err: any) {
//       console.error(err);
//       setError(err.message || 'Failed to load referrals');
//       toast.error(err.message || 'Failed to load referrals');
      
//       // 🔥 Fallback: Load from localStorage
//       loadFromLocalStorage();
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Load from localStorage as fallback
//   const loadFromLocalStorage = () => {
//     try {
//       const saved = localStorage.getItem('referrals');
//       if (saved) {
//         const parsed = JSON.parse(saved);
//         setReferrals(Array.isArray(parsed) ? parsed : []);
//       }
//     } catch (error) {
//       console.error('Error loading from localStorage:', error);
//     }
//   };

//   // Save to localStorage as backup
//   const saveToLocalStorage = (data: any) => {
//     try {
//       if (Array.isArray(data)) {
//         localStorage.setItem('referrals', JSON.stringify(data));
//       }
//     } catch (error) {
//       console.error('Error saving to localStorage:', error);
//     }
//   };

//   /* =========================
//      CREATE REFERRAL - POST /api/referrals
//   ========================= */
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setSubmitting(true);
//     setError(null);

//     try {
//       const payload = {
//         specialistType: formData.specialistType,
//         reason: formData.reason,
//         urgency: formData.urgency,
//         patientName: formData.patientName || undefined,
//         patientId: formData.patientId || undefined,
//         notes: formData.notes || undefined,
//       };

//       // 🔥 POST /api/referrals - Create new referral
//       const result = await fetchWithAuth(`${API_BASE}/referrals`, {
//         method: 'POST',
//         body: JSON.stringify(payload),
//       });

//       toast.success('Referral created successfully');

//       // Reset form
//       setFormData({
//         specialistType: '',
//         reason: '',
//         urgency: 'routine',
//         patientName: '',
//         patientId: '',
//         notes: '',
//       });

//       loadReferrals();

//     } catch (err: any) {
//       setError(err.message || 'Failed to create referral');
//       toast.error(err.message || 'Failed to create referral');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   /* =========================
//      UPDATE REFERRAL - PATCH /api/referrals/:id
//   ========================= */
//   const handleUpdateReferral = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!editingReferral) return;

//     setSubmitting(true);
//     setError(null);

//     try {
//       const payload = {
//         specialistType: editFormData.specialistType,
//         reason: editFormData.reason,
//         urgency: editFormData.urgency,
//         patientName: editFormData.patientName || undefined,
//         notes: editFormData.notes || undefined,
//       };

//       // 🔥 PATCH /api/referrals/:id - Update referral
//       const result = await fetchWithAuth(`${API_BASE}/referrals/${editingReferral.id}`, {
//         method: 'PATCH',
//         body: JSON.stringify(payload),
//       });

//       toast.success('Referral updated successfully');
//       setShowEditForm(false);
//       setEditingReferral(null);
//       loadReferrals();

//     } catch (err: any) {
//       setError(err.message || 'Failed to update referral');
//       toast.error(err.message || 'Failed to update referral');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   /* =========================
//      EXTEND REFERRAL - PATCH /api/referrals/:id/extend
//   ========================= */
//   const handleRenew = async (id: number) => {
//     try {
//       // 🔥 PATCH /api/referrals/:id/extend - Extend referral
//       const result = await fetchWithAuth(`${API_BASE}/referrals/${id}/extend`, {
//         method: 'PATCH',
//         body: JSON.stringify({
//           extensionDays: 30,
//         }),
//       });

//       toast.success('Referral extended successfully');
//       loadReferrals();

//     } catch (err: any) {
//       toast.error(err.message || 'Failed to extend referral');
//     }
//   };

//   /* =========================
//      DELETE REFERRAL - DELETE /api/referrals/:id
//   ========================= */
//   const handleDeleteReferral = async (id: number) => {
//     if (!confirm('Are you sure you want to delete this referral?')) return;

//     try {
//       // 🔥 DELETE /api/referrals/:id - Delete referral
//       await fetchWithAuth(`${API_BASE}/referrals/${id}`, {
//         method: 'DELETE',
//       });

//       toast.success('Referral deleted successfully');
//       setShowDetail(false);
//       loadReferrals();

//     } catch (err: any) {
//       toast.error(err.message || 'Failed to delete referral');
//     }
//   };

//   /* =========================
//      CANCEL REFERRAL (Update status to cancelled)
//   ========================= */
//   const handleCancel = async (id: number) => {
//     if (!confirm('Are you sure you want to cancel this referral?')) return;

//     try {
//       // 🔥 PATCH /api/referrals/:id - Update status to cancelled
//       await fetchWithAuth(`${API_BASE}/referrals/${id}`, {
//         method: 'PATCH',
//         body: JSON.stringify({
//           status: 'cancelled',
//         }),
//       });

//       toast.success('Referral cancelled');
//       setShowDetail(false);
//       loadReferrals();

//     } catch (err: any) {
//       toast.error(err.message || 'Failed to cancel referral');
//     }
//   };

//   /* =========================
//      VIEW DETAIL
//   ========================= */
//   const handleViewDetail = (referral: Referral) => {
//     setSelectedReferral(referral);
//     setShowDetail(true);
//   };

//   /* =========================
//      OPEN EDIT FORM
//   ========================= */
//   const handleEditClick = (referral: Referral) => {
//     setEditingReferral(referral);
//     setEditFormData({
//       specialistType: referral.specialistType || referral.specialist || '',
//       reason: referral.reason || '',
//       urgency: referral.urgency || 'routine',
//       patientName: referral.patientName || '',
//       notes: referral.notes || '',
//     });
//     setShowEditForm(true);
//     setShowDetail(false);
//   };

//   /* =========================
//      GET STATUS COLOR
//   ========================= */
//   const getStatusColor = (status: string) => {
//     const s = status.toLowerCase();
//     if (s === 'active') return 'bg-green-100 text-green-700 border-green-200';
//     if (s === 'expired') return 'bg-red-100 text-red-700 border-red-200';
//     if (s === 'completed') return 'bg-blue-100 text-blue-700 border-blue-200';
//     if (s === 'cancelled') return 'bg-gray-100 text-gray-700 border-gray-200';
//     return 'bg-yellow-100 text-yellow-700 border-yellow-200';
//   };

//   /* =========================
//      GET URGENCY COLOR
//   ========================= */
//   const getUrgencyColor = (urgency: string) => {
//     const u = urgency.toLowerCase();
//     if (u === 'emergency') return 'text-red-600 font-bold';
//     if (u === 'urgent') return 'text-orange-600 font-bold';
//     return 'text-blue-600';
//   };

//   /* =========================
//      GET STATUS ICON
//   ========================= */
//   const getStatusIcon = (status: string) => {
//     const s = status.toLowerCase();
//     if (s === 'active') return <CheckCircle2 className="w-4 h-4" />;
//     if (s === 'expired') return <AlertCircle className="w-4 h-4" />;
//     if (s === 'completed') return <CheckCircle2 className="w-4 h-4" />;
//     if (s === 'cancelled') return <X className="w-4 h-4" />;
//     return <Clock className="w-4 h-4" />;
//   };

//   // Filter referrals
//   const filteredReferrals = referrals.filter(r => {
//     // Status filter
//     if (filter === 'active' && r.status.toLowerCase() !== 'active') return false;
//     if (filter === 'expired' && r.status.toLowerCase() !== 'expired') return false;
//     if (filter === 'completed' && r.status.toLowerCase() !== 'completed') return false;

//     // Search filter
//     if (searchTerm) {
//       const search = searchTerm.toLowerCase();
//       const matchName = (r.patientName || r.specialistType || '').toLowerCase().includes(search);
//       const matchSpecialist = (r.specialistType || r.specialist || '').toLowerCase().includes(search);
//       const matchReason = (r.reason || '').toLowerCase().includes(search);
//       return matchName || matchSpecialist || matchReason;
//     }

//     return true;
//   });

//   /* =========================
//      LOADING UI
//   ========================= */
//   if (loading) {
//     return (
//       <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[400px]">
//         <div className="text-center space-y-4">
//           <Loader2 className="w-12 h-12 animate-spin text-[#7CB7C5] mx-auto" />
//           <p className="text-slate-500 font-medium">Loading referrals...</p>
//         </div>
//       </div>
//     );
//   }

//   /* =========================
//      MAIN UI
//   ========================= */
//   return (
//     <div className="container mx-auto px-4 py-8">
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="max-w-5xl mx-auto"
//       >
//         {/* Header */}
//         <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
//           <div>
//             <h1 className="text-3xl font-bold text-gray-800">Referral System</h1>
//             <p className="text-gray-600 text-sm">Manage your patient referrals</p>
//           </div>
//           <div className="flex items-center gap-3">
//             <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
//               {referrals.length} total
//             </span>
//             <Button
//               onClick={loadReferrals}
//               variant="outline"
//               size="sm"
//               className="text-xs"
//             >
//               <RefreshCw className="w-3 h-3 mr-1" />
//               Refresh
//             </Button>
//           </div>
//         </div>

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
//               onClick={() => loadReferrals()}
//               className="ml-auto text-red-600 hover:text-red-700"
//             >
//               Retry
//             </Button>
//           </motion.div>
//         )}

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           {/* LEFT: Form */}
//           <div className="lg:col-span-1">
//             <Card>
//               <CardHeader>
//                 <CardTitle className="flex items-center gap-2 text-base">
//                   <Plus className="w-4 h-4 text-[#7CB7C5]" />
//                   Create Referral
//                 </CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <form onSubmit={handleSubmit} className="space-y-4">
//                   {/* Specialist */}
//                   <div>
//                     <Label className="text-sm font-bold">Specialist</Label>
//                     <select
//                       className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-[#7CB7C5] focus:border-[#7CB7C5] outline-none transition"
//                       value={formData.specialistType}
//                       onChange={(e) =>
//                         setFormData({ ...formData, specialistType: e.target.value })
//                       }
//                       required
//                     >
//                       <option value="">Select Specialist</option>
//                       <option value="Kardiologi">Kardiologi</option>
//                       <option value="Neurologi">Neurologi</option>
//                       <option value="Ortopedi">Ortopedi</option>
//                       <option value="Dermatologi">Dermatologi</option>
//                       <option value="Gastroenterologi">Gastroenterologi</option>
//                       <option value="Oftalmologi">Oftalmologi</option>
//                       <option value="THT">THT</option>
//                       <option value="Psikiatri">Psikiatri</option>
//                       <option value="Radiologi">Radiologi</option>
//                     </select>
//                   </div>

//                   {/* Patient Name */}
//                   <div>
//                     <Label className="text-sm font-bold">Patient Name (Optional)</Label>
//                     <Input
//                       value={formData.patientName}
//                       onChange={(e) =>
//                         setFormData({ ...formData, patientName: e.target.value })
//                       }
//                       placeholder="Patient name"
//                       className="rounded-xl"
//                     />
//                   </div>

//                   {/* Reason */}
//                   <div>
//                     <Label className="text-sm font-bold">Reason</Label>
//                     <Textarea
//                       value={formData.reason}
//                       onChange={(e) =>
//                         setFormData({ ...formData, reason: e.target.value })
//                       }
//                       placeholder="Reason for referral..."
//                       className="rounded-xl min-h-[80px]"
//                       required
//                     />
//                   </div>

//                   {/* Urgency */}
//                   <div>
//                     <Label className="text-sm font-bold">Urgency</Label>
//                     <select
//                       className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-[#7CB7C5] focus:border-[#7CB7C5] outline-none transition"
//                       value={formData.urgency}
//                       onChange={(e) =>
//                         setFormData({ ...formData, urgency: e.target.value })
//                       }
//                     >
//                       <option value="routine">Routine</option>
//                       <option value="urgent">Urgent</option>
//                       <option value="emergency">Emergency</option>
//                     </select>
//                   </div>

//                   {/* Notes */}
//                   <div>
//                     <Label className="text-sm font-bold">Notes (Optional)</Label>
//                     <Textarea
//                       value={formData.notes}
//                       onChange={(e) =>
//                         setFormData({ ...formData, notes: e.target.value })
//                       }
//                       placeholder="Additional notes..."
//                       className="rounded-xl min-h-[60px]"
//                     />
//                   </div>

//                   <Button 
//                     type="submit" 
//                     disabled={submitting} 
//                     className="w-full bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white font-bold h-12 rounded-xl"
//                   >
//                     {submitting ? (
//                       <>
//                         <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                         Creating...
//                       </>
//                     ) : (
//                       <>
//                         <Plus className="w-4 h-4 mr-2" />
//                         Create Referral
//                       </>
//                     )}
//                   </Button>
//                 </form>
//               </CardContent>
//             </Card>
//           </div>

//           {/* RIGHT: List */}
//           <div className="lg:col-span-2">
//             <Card>
//               <CardHeader>
//                 <CardTitle className="flex items-center justify-between">
//                   <span className="flex items-center gap-2">
//                     <FileText className="w-4 h-4 text-[#7CB7C5]" />
//                     My Referrals
//                   </span>
//                   <div className="flex items-center gap-2">
//                     <div className="relative">
//                       <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//                       <Input
//                         placeholder="Search..."
//                         value={searchTerm}
//                         onChange={(e) => setSearchTerm(e.target.value)}
//                         className="pl-9 h-8 text-xs rounded-xl w-40"
//                       />
//                     </div>
//                   </div>
//                 </CardTitle>
//               </CardHeader>
//               <CardContent>
//                 {/* Filter Tabs */}
//                 <div className="flex flex-wrap gap-2 mb-4">
//                   {['all', 'active', 'expired', 'completed'].map((f) => (
//                     <Button
//                       key={f}
//                       variant={filter === f ? 'default' : 'outline'}
//                       size="sm"
//                       onClick={() => setFilter(f as any)}
//                       className={`text-xs rounded-full px-4 ${
//                         filter === f ? 'bg-[#7CB7C5] hover:bg-[#6AA6B4]' : ''
//                       }`}
//                     >
//                       {f.charAt(0).toUpperCase() + f.slice(1)}
//                       {f !== 'all' && (
//                         <span className="ml-1 text-[8px] opacity-70">
//                           ({referrals.filter(r => r.status.toLowerCase() === f).length})
//                         </span>
//                       )}
//                     </Button>
//                   ))}
//                 </div>

//                 {/* Referral List */}
//                 {filteredReferrals.length === 0 ? (
//                   <div className="text-center py-12 text-gray-500">
//                     <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
//                     <p className="font-medium">No referrals found</p>
//                     <p className="text-sm">Create a new referral or adjust your filters</p>
//                   </div>
//                 ) : (
//                   <div className="space-y-3">
//                     <AnimatePresence>
//                       {filteredReferrals.map((r) => (
//                         <motion.div
//                           key={r.id}
//                           initial={{ opacity: 0, y: 10 }}
//                           animate={{ opacity: 1, y: 0 }}
//                           exit={{ opacity: 0, y: -10 }}
//                           className="border rounded-xl p-4 hover:shadow-md transition cursor-pointer"
//                           onClick={() => handleViewDetail(r)}
//                         >
//                           <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
//                             <div className="flex-1">
//                               <div className="flex items-center gap-2 flex-wrap">
//                                 <span className="font-bold text-gray-800">
//                                   {r.specialistType || r.specialist || 'Unknown Specialist'}
//                                 </span>
//                                 <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusColor(r.status)} flex items-center gap-1`}>
//                                   {getStatusIcon(r.status)}
//                                   {r.status}
//                                 </span>
//                                 <span className={`text-[10px] font-bold ${getUrgencyColor(r.urgency)}`}>
//                                   • {r.urgency}
//                                 </span>
//                               </div>
//                               <p className="text-sm text-gray-600 mt-1 line-clamp-2">
//                                 {r.reason}
//                               </p>
//                               <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-400">
//                                 <span className="flex items-center gap-1">
//                                   <Calendar className="w-3 h-3" />
//                                   Created: {new Date(r.createdAt).toLocaleDateString()}
//                                 </span>
//                                 <span className="flex items-center gap-1">
//                                   <Clock className="w-3 h-3" />
//                                   Expires: {new Date(r.expiryDate).toLocaleDateString()}
//                                 </span>
//                                 {r.patientName && (
//                                   <span className="flex items-center gap-1">
//                                     <User className="w-3 h-3" />
//                                     Patient: {r.patientName}
//                                   </span>
//                                 )}
//                               </div>
//                             </div>
//                             <div className="flex items-center gap-2 flex-shrink-0">
//                               {r.status.toLowerCase() === 'active' && (
//                                 <>
//                                   <Button
//                                     size="sm"
//                                     variant="outline"
//                                     onClick={(e) => {
//                                       e.stopPropagation();
//                                       handleEditClick(r);
//                                     }}
//                                     className="text-xs border-blue-500 text-blue-500 hover:bg-blue-50"
//                                   >
//                                     <Edit className="w-3 h-3 mr-1" />
//                                     Edit
//                                   </Button>
//                                   <Button
//                                     size="sm"
//                                     variant="outline"
//                                     onClick={(e) => {
//                                       e.stopPropagation();
//                                       handleRenew(r.id);
//                                     }}
//                                     className="text-xs border-[#7CB7C5] text-[#7CB7C5] hover:bg-[#7CB7C5] hover:text-white"
//                                   >
//                                     <RefreshCw className="w-3 h-3 mr-1" />
//                                     Extend
//                                   </Button>
//                                   <Button
//                                     size="sm"
//                                     variant="ghost"
//                                     onClick={(e) => {
//                                       e.stopPropagation();
//                                       handleCancel(r.id);
//                                     }}
//                                     className="text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
//                                   >
//                                     <X className="w-3 h-3" />
//                                   </Button>
//                                 </>
//                               )}
//                               {r.status.toLowerCase() !== 'active' && (
//                                 <Button
//                                   size="sm"
//                                   variant="ghost"
//                                   onClick={(e) => {
//                                     e.stopPropagation();
//                                     handleDeleteReferral(r.id);
//                                   }}
//                                   className="text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
//                                 >
//                                   <Trash2 className="w-3 h-3" />
//                                 </Button>
//                               )}
//                               <ChevronRight className="w-4 h-4 text-gray-400" />
//                             </div>
//                           </div>
//                         </motion.div>
//                       ))}
//                     </AnimatePresence>
//                   </div>
//                 )}

//                 {/* Stats */}
//                 <div className="mt-4 pt-4 border-t text-xs text-gray-400 flex items-center justify-between">
//                   <span>
//                     Showing {filteredReferrals.length} of {referrals.length} referrals
//                   </span>
//                   <span className="flex items-center gap-2">
//                     <span className="flex items-center gap-1">
//                       <span className="w-2 h-2 rounded-full bg-green-500" />
//                       Active: {referrals.filter(r => r.status.toLowerCase() === 'active').length}
//                     </span>
//                     <span className="flex items-center gap-1">
//                       <span className="w-2 h-2 rounded-full bg-red-500" />
//                       Expired: {referrals.filter(r => r.status.toLowerCase() === 'expired').length}
//                     </span>
//                   </span>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       </motion.div>

//       {/* Detail Dialog */}
//       <AnimatePresence>
//         {showDetail && selectedReferral && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
//             onClick={() => setShowDetail(false)}
//           >
//             <motion.div
//               initial={{ scale: 0.9, opacity: 0 }}
//               animate={{ scale: 1, opacity: 1 }}
//               exit={{ scale: 0.9, opacity: 0 }}
//               className="bg-white rounded-3xl max-w-md w-full p-6 max-h-[80vh] overflow-y-auto"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <div className="flex items-center justify-between mb-4">
//                 <h3 className="text-xl font-bold">Referral Details</h3>
//                 <div className="flex items-center gap-2">
//                   {selectedReferral.status.toLowerCase() === 'active' && (
//                     <Button
//                       variant="ghost"
//                       size="sm"
//                       onClick={() => {
//                         setShowDetail(false);
//                         handleEditClick(selectedReferral);
//                       }}
//                       className="text-blue-500 hover:text-blue-600"
//                     >
//                       <Edit className="w-4 h-4" />
//                     </Button>
//                   )}
//                   <Button
//                     variant="ghost"
//                     size="icon"
//                     onClick={() => setShowDetail(false)}
//                     className="rounded-full"
//                   >
//                     <X className="w-5 h-5" />
//                   </Button>
//                 </div>
//               </div>

//               <div className="space-y-4">
//                 <div>
//                   <Label className="text-xs text-gray-400">Specialist</Label>
//                   <p className="font-bold">{selectedReferral.specialistType || selectedReferral.specialist}</p>
//                 </div>
//                 <div>
//                   <Label className="text-xs text-gray-400">Status</Label>
//                   <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(selectedReferral.status)}`}>
//                     {getStatusIcon(selectedReferral.status)}
//                     {selectedReferral.status}
//                   </div>
//                 </div>
//                 <div>
//                   <Label className="text-xs text-gray-400">Urgency</Label>
//                   <p className={`font-bold ${getUrgencyColor(selectedReferral.urgency)}`}>
//                     {selectedReferral.urgency}
//                   </p>
//                 </div>
//                 <div>
//                   <Label className="text-xs text-gray-400">Reason</Label>
//                   <p className="text-gray-700">{selectedReferral.reason}</p>
//                 </div>
//                 {selectedReferral.notes && (
//                   <div>
//                     <Label className="text-xs text-gray-400">Notes</Label>
//                     <p className="text-gray-700 text-sm">{selectedReferral.notes}</p>
//                   </div>
//                 )}
//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <Label className="text-xs text-gray-400">Created</Label>
//                     <p className="text-sm">{new Date(selectedReferral.createdAt).toLocaleDateString()}</p>
//                   </div>
//                   <div>
//                     <Label className="text-xs text-gray-400">Expires</Label>
//                     <p className={`text-sm ${new Date(selectedReferral.expiryDate) < new Date() ? 'text-red-500 font-bold' : ''}`}>
//                       {new Date(selectedReferral.expiryDate).toLocaleDateString()}
//                     </p>
//                   </div>
//                 </div>
//                 {selectedReferral.patientName && (
//                   <div>
//                     <Label className="text-xs text-gray-400">Patient</Label>
//                     <p className="font-medium">{selectedReferral.patientName}</p>
//                   </div>
//                 )}
//                 <div className="pt-4 border-t flex gap-2">
//                   {selectedReferral.status.toLowerCase() === 'active' && (
//                     <>
//                       <Button
//                         onClick={() => {
//                           setShowDetail(false);
//                           handleRenew(selectedReferral.id);
//                         }}
//                         className="flex-1 bg-[#7CB7C5] hover:bg-[#6AA6B4]"
//                       >
//                         <RefreshCw className="w-4 h-4 mr-2" />
//                         Extend
//                       </Button>
//                       <Button
//                         variant="outline"
//                         onClick={() => {
//                           setShowDetail(false);
//                           handleCancel(selectedReferral.id);
//                         }}
//                         className="flex-1 text-red-500 border-red-200 hover:bg-red-50"
//                       >
//                         <X className="w-4 h-4 mr-2" />
//                         Cancel
//                       </Button>
//                     </>
//                   )}
//                   {selectedReferral.status.toLowerCase() !== 'active' && (
//                     <Button
//                       variant="outline"
//                       onClick={() => {
//                         setShowDetail(false);
//                         handleDeleteReferral(selectedReferral.id);
//                       }}
//                       className="flex-1 text-red-500 border-red-200 hover:bg-red-50"
//                     >
//                       <Trash2 className="w-4 h-4 mr-2" />
//                       Delete
//                     </Button>
//                   )}
//                   <Button
//                     variant="outline"
//                     onClick={() => setShowDetail(false)}
//                     className="flex-1"
//                   >
//                     Close
//                   </Button>
//                 </div>
//               </div>
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* Edit Form Dialog */}
//       <AnimatePresence>
//         {showEditForm && editingReferral && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
//             onClick={() => setShowEditForm(false)}
//           >
//             <motion.div
//               initial={{ scale: 0.9, opacity: 0 }}
//               animate={{ scale: 1, opacity: 1 }}
//               exit={{ scale: 0.9, opacity: 0 }}
//               className="bg-white rounded-3xl max-w-md w-full p-6 max-h-[80vh] overflow-y-auto"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <div className="flex items-center justify-between mb-4">
//                 <h3 className="text-xl font-bold">Edit Referral</h3>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   onClick={() => setShowEditForm(false)}
//                   className="rounded-full"
//                 >
//                   <X className="w-5 h-5" />
//                 </Button>
//               </div>

//               <form onSubmit={handleUpdateReferral} className="space-y-4">
//                 <div>
//                   <Label className="text-sm font-bold">Specialist</Label>
//                   <select
//                     className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-[#7CB7C5] focus:border-[#7CB7C5] outline-none transition"
//                     value={editFormData.specialistType}
//                     onChange={(e) =>
//                       setEditFormData({ ...editFormData, specialistType: e.target.value })
//                     }
//                     required
//                   >
//                     <option value="">Select Specialist</option>
//                     <option value="Kardiologi">Kardiologi</option>
//                     <option value="Neurologi">Neurologi</option>
//                     <option value="Ortopedi">Ortopedi</option>
//                     <option value="Dermatologi">Dermatologi</option>
//                     <option value="Gastroenterologi">Gastroenterologi</option>
//                     <option value="Oftalmologi">Oftalmologi</option>
//                     <option value="THT">THT</option>
//                     <option value="Psikiatri">Psikiatri</option>
//                     <option value="Radiologi">Radiologi</option>
//                   </select>
//                 </div>

//                 <div>
//                   <Label className="text-sm font-bold">Patient Name (Optional)</Label>
//                   <Input
//                     value={editFormData.patientName}
//                     onChange={(e) =>
//                       setEditFormData({ ...editFormData, patientName: e.target.value })
//                     }
//                     placeholder="Patient name"
//                     className="rounded-xl"
//                   />
//                 </div>

//                 <div>
//                   <Label className="text-sm font-bold">Reason</Label>
//                   <Textarea
//                     value={editFormData.reason}
//                     onChange={(e) =>
//                       setEditFormData({ ...editFormData, reason: e.target.value })
//                     }
//                     placeholder="Reason for referral..."
//                     className="rounded-xl min-h-[80px]"
//                     required
//                   />
//                 </div>

//                 <div>
//                   <Label className="text-sm font-bold">Urgency</Label>
//                   <select
//                     className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-[#7CB7C5] focus:border-[#7CB7C5] outline-none transition"
//                     value={editFormData.urgency}
//                     onChange={(e) =>
//                       setEditFormData({ ...editFormData, urgency: e.target.value })
//                     }
//                   >
//                     <option value="routine">Routine</option>
//                     <option value="urgent">Urgent</option>
//                     <option value="emergency">Emergency</option>
//                   </select>
//                 </div>

//                 <div>
//                   <Label className="text-sm font-bold">Notes (Optional)</Label>
//                   <Textarea
//                     value={editFormData.notes}
//                     onChange={(e) =>
//                       setEditFormData({ ...editFormData, notes: e.target.value })
//                     }
//                     placeholder="Additional notes..."
//                     className="rounded-xl min-h-[60px]"
//                   />
//                 </div>

//                 <div className="flex gap-2 pt-2">
//                   <Button
//                     type="submit"
//                     disabled={submitting}
//                     className="flex-1 bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white font-bold h-12 rounded-xl"
//                   >
//                     {submitting ? (
//                       <>
//                         <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                         Updating...
//                       </>
//                     ) : (
//                       'Update Referral'
//                     )}
//                   </Button>
//                   <Button
//                     type="button"
//                     variant="outline"
//                     onClick={() => setShowEditForm(false)}
//                     className="flex-1"
//                   >
//                     Cancel
//                   </Button>
//                 </div>
//               </form>
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }