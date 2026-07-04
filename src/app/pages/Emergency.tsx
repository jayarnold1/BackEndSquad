import { useNavigate } from "react-router";
import { useState } from "react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Ambulance, Phone, X } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "../context/LanguageContext";
import { motion } from "motion/react";

export default function EmergencyPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [isCalling, setIsCalling] = useState(false);

  const handleEmergencyCall = () => {
    setIsCalling(true);
    toast.success("Ambulans sedang dalam perjalanan!", {
      description: "Perkiraan waktu tiba: 8-12 menit",
    });
    setTimeout(() => {
      setIsCalling(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <Card className="border-0 shadow-2xl rounded-3xl overflow-hidden">
          {/* Header */}
          <div className="bg-red-600 px-6 py-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ambulance className="h-6 w-6" />
              <h2 className="text-xl font-bold">Emergency Call</h2>
            </div>
            <button
              onClick={() => navigate("/")}
              className="p-1 hover:bg-red-500 rounded-full transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <CardContent className="p-6 space-y-5">
            <p className="text-gray-600 text-sm">
              Klik tombol di bawah untuk memanggil ambulans darurat. Unit
              terdekat akan segera dikirim ke lokasi Anda.
            </p>

            {/* Informasi Penting */}
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <h4 className="font-semibold text-red-900 mb-2">
                Informasi Penting:
              </h4>
              <ul className="text-sm text-red-800 space-y-1">
                <li>• Ambulans akan tiba dalam 8-12 menit</li>
                <li>• Tetap tenang dan tunggu di lokasi yang aman</li>
                <li>• Siapkan informasi medis yang diperlukan</li>
                <li>• Hubungi 119 jika darurat mengancam jiwa</li>
              </ul>
            </div>

            {/* Tombol Aksi */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => navigate("/")}
                disabled={isCalling}
                className="border-gray-300 text-gray-700"
              >
                <X className="h-4 w-4 mr-2" />
                Batal
              </Button>
              <Button
                onClick={handleEmergencyCall}
                disabled={isCalling}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {isCalling ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Memanggil...
                  </>
                ) : (
                  <>
                    <Ambulance className="h-4 w-4 mr-2" />
                    Panggil Ambulans
                  </>
                )}
              </Button>
            </div>

            {/* Kontak langsung */}
            <div className="text-center text-sm text-gray-600 pt-2">
              <p>Atau hubungi langsung:</p>
              <a
                href="tel:119"
                className="text-red-600 font-semibold text-lg inline-block mt-1"
              >
                119
              </a>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}


// import { useNavigate } from "react-router";
// import { useState, useEffect } from "react";
// import { Button } from "../components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardHeader,
//   CardTitle,
// } from "../components/ui/card";
// import { Ambulance, Phone, X, Loader2, MapPin, Clock, AlertTriangle } from "lucide-react";
// import { toast } from "sonner";
// import { useLanguage } from "../context/LanguageContext";
// import { motion, AnimatePresence } from "motion/react";

// // API Base URL
// const API_BASE_URL = 'https://api.medicares.site/api';

// interface EmergencyResponse {
//   id: string;
//   status: 'pending' | 'dispatched' | 'arrived' | 'completed';
//   estimatedArrival: number; // in minutes
//   ambulanceId: string;
//   location: {
//     latitude: number;
//     longitude: number;
//     address: string;
//   };
//   message?: string;
//   createdAt?: string;
//   updatedAt?: string;
// }

// export default function EmergencyPage() {
//   const navigate = useNavigate();
//   const { t } = useLanguage();
//   const [isCalling, setIsCalling] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [emergencyData, setEmergencyData] = useState<EmergencyResponse | null>(null);
//   const [countdown, setCountdown] = useState<number | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
//   const [address, setAddress] = useState<string>("");

//   // Get user location on component mount
//   useEffect(() => {
//     if (navigator.geolocation) {
//       navigator.geolocation.getCurrentPosition(
//         (position) => {
//           setLocation({
//             latitude: position.coords.latitude,
//             longitude: position.coords.longitude,
//           });
//           getAddressFromCoords(position.coords.latitude, position.coords.longitude);
//         },
//         (error) => {
//           console.error("Error getting location:", error);
//           toast.warning("Unable to get your location. Please ensure location services are enabled.");
//         }
//       );
//     } else {
//       toast.warning("Geolocation is not supported by your browser.");
//     }
//   }, []);

//   // Get address from coordinates using reverse geocoding
//   const getAddressFromCoords = async (lat: number, lng: number) => {
//     try {
//       const response = await fetch(
//         `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
//       );
//       const data = await response.json();
//       if (data && data.display_name) {
//         setAddress(data.display_name);
//       }
//     } catch (error) {
//       console.error("Error getting address:", error);
//     }
//   };

//   // Handle countdown timer
//   useEffect(() => {
//     if (countdown !== null && countdown > 0) {
//       const timer = setTimeout(() => {
//         setCountdown(countdown - 1);
//       }, 60000);
//       return () => clearTimeout(timer);
//     }
//   }, [countdown]);

//   // Check if user is authenticated
//   const checkAuth = () => {
//     const token = localStorage.getItem("token");
//     if (!token) {
//       toast.error("Please login to use emergency services");
//       navigate("/auth/login");
//       return false;
//     }
//     return true;
//   };

//   // 🔥 TRIGGER EMERGENCY - POST /api/emergency/trigger
//   const handleEmergencyCall = async () => {
//     if (!checkAuth()) return;

//     setIsCalling(true);
//     setIsLoading(true);
//     setError(null);

//     try {
//       const token = localStorage.getItem("token");
      
//       const requestData = {
//         location: location ? {
//           latitude: location.latitude,
//           longitude: location.longitude,
//           address: address || "Unknown location",
//         } : {
//           latitude: 0,
//           longitude: 0,
//           address: "Location not available",
//         },
//         timestamp: new Date().toISOString(),
//       };

//       // 🔥 POST /api/emergency/trigger
//       const response = await fetch(`${API_BASE_URL}/emergency/trigger`, {
//         method: 'POST',
//         headers: {
//           "Content-Type": "application/json",
//           "Accept": "application/json",
//           "Authorization": `Bearer ${token}`,
//         },
//         body: JSON.stringify(requestData),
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
//         throw new Error(errorData.message || errorData.error || 'Failed to call emergency service');
//       }

//       const result = await response.json();
      
//       // Handle different response structures
//       let data: EmergencyResponse;
//       if (result.data) {
//         data = result.data;
//       } else if (result.success && result.data) {
//         data = result.data;
//       } else {
//         data = result as EmergencyResponse;
//       }

//       setEmergencyData(data);
      
//       // Start countdown timer for estimated arrival
//       if (data.estimatedArrival) {
//         setCountdown(data.estimatedArrival);
//       }

//       toast.success("🚑 Ambulance dispatched!", {
//         description: `Estimated arrival in ${data.estimatedArrival || 8-12} minutes`,
//         duration: 5000,
//       });

//     } catch (err: any) {
//       console.error("Emergency call error:", err);
//       setError(err.message || "Failed to call emergency service");
      
//       toast.error("Emergency service unavailable", {
//         description: "Please call 119 immediately for emergency assistance.",
//         duration: 6000,
//       });
      
//       // Fallback: Show local response
//       setEmergencyData({
//         id: `emergency-${Date.now()}`,
//         status: 'pending',
//         estimatedArrival: 10,
//         ambulanceId: 'ambulance-001',
//         location: {
//           latitude: location?.latitude || 0,
//           longitude: location?.longitude || 0,
//           address: address || "Unknown location",
//         },
//         message: "Emergency services have been notified. Please call 119 if this is life-threatening.",
//       });
//       setCountdown(10);
      
//     } finally {
//       setIsLoading(false);
//       setIsCalling(false);
//     }
//   };

//   // 🔥 UPDATE STATUS - PATCH /api/emergency/:id/status
//   const updateEmergencyStatus = async (id: string, status: string) => {
//     try {
//       const token = localStorage.getItem("token");
//       const response = await fetch(`${API_BASE_URL}/emergency/${id}/status`, {
//         method: 'PATCH',
//         headers: {
//           "Content-Type": "application/json",
//           "Accept": "application/json",
//           "Authorization": `Bearer ${token}`,
//         },
//         body: JSON.stringify({ status }),
//       });

//       if (response.ok) {
//         const result = await response.json();
//         const data = result.data || result;
//         setEmergencyData(prev => prev ? { ...prev, status: data.status } : null);
//         return data;
//       }
//     } catch (error) {
//       console.error("Error updating status:", error);
//     }
//     return null;
//   };

//   // Handle cancel emergency - Update status to 'cancelled'
//   const handleCancelEmergency = async () => {
//     if (!emergencyData) return;
    
//     try {
//       const token = localStorage.getItem("token");
      
//       if (!token) {
//         toast.error("Please login to cancel emergency");
//         navigate("/auth/login");
//         return;
//       }

//       // 🔥 PATCH /api/emergency/:id/status - Set status to cancelled
//       const response = await fetch(`${API_BASE_URL}/emergency/${emergencyData.id}/status`, {
//         method: 'PATCH',
//         headers: {
//           "Content-Type": "application/json",
//           "Accept": "application/json",
//           "Authorization": `Bearer ${token}`,
//         },
//         body: JSON.stringify({ status: 'cancelled' }),
//       });

//       if (response.status === 401) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         toast.error("Session expired. Please login again.");
//         navigate("/auth/login");
//         return;
//       }

//       if (response.ok) {
//         toast.info("Emergency call cancelled");
//         setEmergencyData(null);
//         setCountdown(null);
//         navigate("/");
//       } else {
//         const errorData = await response.json().catch(() => ({}));
//         toast.error(errorData.message || "Failed to cancel emergency call");
//       }
//     } catch (error) {
//       console.error("Error cancelling emergency:", error);
//       toast.error("Failed to cancel emergency call");
//     }
//   };

//   // Format countdown time
//   const formatTime = (minutes: number) => {
//     if (minutes < 1) return "Less than a minute";
//     if (minutes === 1) return "1 minute";
//     return `${minutes} minutes`;
//   };

//   // Get status color
//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case 'completed': return 'bg-green-600';
//       case 'dispatched': return 'bg-blue-600';
//       case 'arrived': return 'bg-purple-600';
//       case 'pending': return 'bg-yellow-600';
//       default: return 'bg-red-600';
//     }
//   };

//   // Get status text
//   const getStatusText = (status: string) => {
//     switch (status) {
//       case 'completed': return '✅ Completed';
//       case 'dispatched': return '🚑 Dispatched';
//       case 'arrived': return '📍 Arrived';
//       case 'pending': return '⏳ Pending';
//       case 'cancelled': return '❌ Cancelled';
//       default: return status;
//     }
//   };

//   return (
//     <div className="min-h-screen bg-white flex items-center justify-center p-4">
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.4 }}
//         className="w-full max-w-md"
//       >
//         <Card className="border-0 shadow-2xl rounded-3xl overflow-hidden">
//           {/* Header */}
//           <div className={`px-6 py-4 text-white flex items-center justify-between ${emergencyData ? getStatusColor(emergencyData.status) : 'bg-red-600'}`}>
//             <div className="flex items-center gap-2">
//               {emergencyData ? (
//                 <Ambulance className="h-6 w-6 animate-pulse" />
//               ) : (
//                 <Ambulance className="h-6 w-6" />
//               )}
//               <h2 className="text-xl font-bold">
//                 {emergencyData ? getStatusText(emergencyData.status) : 'Emergency Call'}
//               </h2>
//             </div>
//             <button
//               onClick={() => navigate("/")}
//               className="p-1 hover:bg-white/20 rounded-full transition"
//             >
//               <X className="h-5 w-5" />
//             </button>
//           </div>

//           <CardContent className="p-6 space-y-5">
//             {/* Error Display */}
//             {error && (
//               <motion.div
//                 initial={{ opacity: 0, y: -10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 className="bg-red-50 border border-red-200 rounded-xl p-4"
//               >
//                 <div className="flex items-start gap-3">
//                   <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
//                   <div>
//                     <p className="text-sm font-semibold text-red-800">Error</p>
//                     <p className="text-sm text-red-700">{error}</p>
//                   </div>
//                 </div>
//               </motion.div>
//             )}

//             {/* Emergency Status */}
//             {emergencyData ? (
//               <AnimatePresence>
//                 <motion.div
//                   initial={{ opacity: 0, scale: 0.9 }}
//                   animate={{ opacity: 1, scale: 1 }}
//                   className="space-y-4"
//                 >
//                   <div className={`border rounded-xl p-4 ${
//                     emergencyData.status === 'completed' ? 'bg-green-50 border-green-200' :
//                     emergencyData.status === 'dispatched' ? 'bg-blue-50 border-blue-200' :
//                     emergencyData.status === 'arrived' ? 'bg-purple-50 border-purple-200' :
//                     emergencyData.status === 'cancelled' ? 'bg-gray-50 border-gray-200' :
//                     'bg-yellow-50 border-yellow-200'
//                   }`}>
//                     <h4 className={`font-semibold mb-2 flex items-center gap-2 ${
//                       emergencyData.status === 'completed' ? 'text-green-900' :
//                       emergencyData.status === 'dispatched' ? 'text-blue-900' :
//                       emergencyData.status === 'arrived' ? 'text-purple-900' :
//                       emergencyData.status === 'cancelled' ? 'text-gray-900' :
//                       'text-yellow-900'
//                     }`}>
//                       <div className={`w-3 h-3 rounded-full animate-pulse ${
//                         emergencyData.status === 'completed' ? 'bg-green-500' :
//                         emergencyData.status === 'dispatched' ? 'bg-blue-500' :
//                         emergencyData.status === 'arrived' ? 'bg-purple-500' :
//                         emergencyData.status === 'cancelled' ? 'bg-gray-500' :
//                         'bg-yellow-500'
//                       }`} />
//                       {getStatusText(emergencyData.status)}
//                     </h4>
//                     <ul className="text-sm space-y-2">
//                       {emergencyData.status !== 'cancelled' && emergencyData.status !== 'completed' && (
//                         <li className="flex items-center gap-2">
//                           <Clock className="w-4 h-4" />
//                           {countdown !== null && countdown > 0 ? (
//                             <span>Arriving in approximately <strong>{formatTime(countdown)}</strong></span>
//                           ) : (
//                             <span>Ambulance is arriving shortly</span>
//                           )}
//                         </li>
//                       )}
//                       {emergencyData.ambulanceId && (
//                         <li className="flex items-center gap-2">
//                           <Ambulance className="w-4 h-4" />
//                           <span>Ambulance ID: <strong>{emergencyData.ambulanceId}</strong></span>
//                         </li>
//                       )}
//                       <li className="flex items-center gap-2">
//                         <MapPin className="w-4 h-4" />
//                         <span className="truncate">Location: {address || emergencyData.location?.address || "Your location"}</span>
//                       </li>
//                       {emergencyData.createdAt && (
//                         <li className="flex items-center gap-2 text-xs text-gray-500">
//                           <Clock className="w-3 h-3" />
//                           <span>Called at: {new Date(emergencyData.createdAt).toLocaleTimeString()}</span>
//                         </li>
//                       )}
//                     </ul>
//                   </div>

//                   {emergencyData.message && (
//                     <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
//                       <p className="text-sm text-blue-800 font-medium">
//                         ℹ️ {emergencyData.message}
//                       </p>
//                     </div>
//                   )}

//                   {(emergencyData.status === 'pending' || emergencyData.status === 'dispatched') && (
//                     <Button
//                       onClick={handleCancelEmergency}
//                       variant="outline"
//                       className="w-full border-red-300 text-red-600 hover:bg-red-50"
//                     >
//                       <X className="h-4 w-4 mr-2" />
//                       Cancel Emergency Call
//                     </Button>
//                   )}

//                   {emergencyData.status === 'completed' && (
//                     <Button
//                       onClick={() => navigate("/")}
//                       className="w-full bg-green-600 hover:bg-green-700 text-white"
//                     >
//                       Return Home
//                     </Button>
//                   )}
//                 </motion.div>
//               </AnimatePresence>
//             ) : (
//               <>
//                 {/* Normal State */}
//                 <p className="text-gray-600 text-sm">
//                   Klik tombol di bawah untuk memanggil ambulans darurat. Unit
//                   terdekat akan segera dikirim ke lokasi Anda.
//                 </p>

//                 {/* Location Status */}
//                 {location ? (
//                   <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center gap-2">
//                     <MapPin className="w-4 h-4 text-green-600" />
//                     <span className="text-sm text-green-800 truncate">
//                       {address || "Location detected"}
//                     </span>
//                   </div>
//                 ) : (
//                   <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 flex items-center gap-2">
//                     <Loader2 className="w-4 h-4 text-yellow-600 animate-spin" />
//                     <span className="text-sm text-yellow-800">
//                       Detecting your location...
//                     </span>
//                   </div>
//                 )}

//                 {/* Informasi Penting */}
//                 <div className="bg-red-50 border border-red-200 rounded-xl p-4">
//                   <h4 className="font-semibold text-red-900 mb-2">
//                     Informasi Penting:
//                   </h4>
//                   <ul className="text-sm text-red-800 space-y-1">
//                     <li>• Ambulans akan tiba dalam 8-12 menit</li>
//                     <li>• Tetap tenang dan tunggu di lokasi yang aman</li>
//                     <li>• Siapkan informasi medis yang diperlukan</li>
//                     <li>• Hubungi 119 jika darurat mengancam jiwa</li>
//                   </ul>
//                 </div>

//                 {/* Tombol Aksi */}
//                 <div className="grid grid-cols-2 gap-3">
//                   <Button
//                     variant="outline"
//                     onClick={() => navigate("/")}
//                     disabled={isCalling || isLoading}
//                     className="border-gray-300 text-gray-700"
//                   >
//                     <X className="h-4 w-4 mr-2" />
//                     Batal
//                   </Button>
//                   <Button
//                     onClick={handleEmergencyCall}
//                     disabled={isCalling || isLoading}
//                     className="bg-red-600 hover:bg-red-700 text-white"
//                   >
//                     {isCalling || isLoading ? (
//                       <>
//                         <Loader2 className="h-4 w-4 mr-2 animate-spin" />
//                         Memanggil...
//                       </>
//                     ) : (
//                       <>
//                         <Ambulance className="h-4 w-4 mr-2" />
//                         Panggil Ambulans
//                       </>
//                     )}
//                   </Button>
//                 </div>
//               </>
//             )}

//             {/* Kontak langsung */}
//             <div className="text-center text-sm text-gray-600 pt-2 border-t border-gray-100">
//               <p>Atau hubungi langsung:</p>
//               <a
//                 href="tel:119"
//                 className="text-red-600 font-semibold text-lg inline-block mt-1 hover:underline"
//               >
//                 119
//               </a>
//             </div>
//           </CardContent>
//         </Card>
//       </motion.div>
//     </div>
//   );
// }