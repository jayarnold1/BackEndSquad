import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  ClipboardList,
  CheckCircle2,
  Truck,
  PackageSearch,
  ReceiptText,
  MapPin,
  ShoppingBag,
  Map as MapIcon,
  ArrowUpRight,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "motion/react";

declare global {
  interface Window {
    L: any;
  }
}

// ==================== DATA RUMAH SAKIT ====================
interface Hospital {
  id: string;
  name: string;
  address: string;
  phone: string;
  lat: number;
  lng: number;
}

const hospitals: Hospital[] = [
  {
    id: "rs1",
    name: "Medicare Central Hospital",
    address: "Jl. Terusan No. 4, Medan",
    phone: "+62 61 1234567",
    lat: 3.5952,
    lng: 98.6722,
  },
  {
    id: "rs2",
    name: "Medicare Branch A",
    address: "Jl. Sudirman No. 10, Medan",
    phone: "+62 61 7654321",
    lat: 3.5898,
    lng: 98.6755,
  },
  {
    id: "rs3",
    name: "Medicare Branch B",
    address: "Jl. Thamrin No. 25, Medan",
    phone: "+62 61 9876543",
    lat: 3.6005,
    lng: 98.6801,
  },
  {
    id: "rs4",
    name: "Medicare Heart Institute",
    address: "Jl. Pemuda No. 8, Jakarta",
    phone: "+62 21 5551234",
    lat: -6.2088,
    lng: 106.8456,
  },
  {
    id: "rs5",
    name: "Medicare Children Hospital",
    address: "Jl. Gatot Subroto No. 12, Surabaya",
    phone: "+62 31 7778888",
    lat: -7.2575,
    lng: 112.7521,
  },
];

// ==================== KOMPONEN PETA ====================
interface HospitalMapProps {
  onSelectHospital: (hospital: Hospital) => void;
  onClose: () => void;
}

export function HospitalMap({ onSelectHospital, onClose }: HospitalMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    // Load CSS Leaflet
    if (!document.querySelector("#leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const initMap = () => {
      if (!mapRef.current || mapInstanceRef.current) return;
      if (!window.L) {
        const script = document.createElement("script");
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.onload = () => createMap();
        document.body.appendChild(script);
      } else {
        createMap();
      }
    };

    const createMap = () => {
      const L = window.L;
      const map = L.map(mapRef.current).setView([-2.5, 118], 5);
      mapInstanceRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      const hospitalIcon = L.icon({
        iconUrl: "https://cdn-icons-png.flaticon.com/512/3733/3733132.png",
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -35],
      });

      const markers: any[] = [];
      hospitals.forEach((hospital) => {
        const marker = L.marker([hospital.lat, hospital.lng], {
          icon: hospitalIcon,
        }).addTo(map).bindPopup(`
          <div style="min-width: 200px;">
            <h4 style="margin: 0 0 5px;">${hospital.name}</h4>
            <p style="margin: 0 0 3px;"><strong>Alamat:</strong> ${hospital.address}</p>
            <p style="margin: 0 0 10px;"><strong>Telp:</strong> ${hospital.phone}</p>
            <button id="select-${hospital.id}" class="btn-map-outlet" style="background-color: #7CB7C5; border: none; padding: 5px 12px; border-radius: 8px; color: white; cursor: pointer;">View Hospital Outlet</button>
          </div>
        `);
        marker.on("popupopen", () => {
          const btn = document.getElementById(`select-${hospital.id}`);
          if (btn) {
            btn.onclick = () => {
              onSelectHospital(hospital);
              map.closePopup();
            };
          }
        });
        markers.push(marker);
      });

      const group = L.featureGroup(markers);
      map.fitBounds(group.getBounds().pad(0.2));
    };

    initMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [onSelectHospital]);

  return (
    <div className="bg-white rounded-2xl shadow-2xl overflow-hidden w-full max-w-5xl">
      <div className="bg-[#1a73e8] px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-2 text-white">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
          </svg>
          <span className="font-semibold">Hospital Outlet Locations</span>
        </div>
        <button
          onClick={onClose}
          className="text-white hover:bg-white/20 rounded-full p-1"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
      <div ref={mapRef} style={{ height: "500px", width: "100%" }} />
      <div className="px-5 py-3 text-xs text-gray-400 border-t flex justify-between items-center bg-gray-50">
        <span>📍 Klik marker rumah sakit untuk melihat detail</span>
        <span>© 2026 Medicare Maps | OpenStreetMap</span>
      </div>
      <style>{`
        .btn-map-outlet:hover {
          background-color: #6AA6B4 !important;
        }
      `}</style>
    </div>
  );
}

// ==================== KOMPONEN BADGE STATUS ====================
function BadgeStatus({ status }: { status: string }) {
  const isCompleted = status === "Completed" || status === "Success";
  return (
    <div className="flex justify-end">
      <span
        className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-tighter ${isCompleted ? "text-emerald-500" : "text-blue-500 italic"}`}
      >
        {isCompleted ? (
          <CheckCircle2 className="w-3.5 h-3.5" />
        ) : (
          <Truck className="w-3.5 h-3.5 animate-pulse" />
        )}
        {status}
      </span>
    </div>
  );
}

// ==================== HALAMAN UTAMA PRODUCTS ====================
export default function Products() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [orderHistory, setOrderHistory] = useState<any[]>([]);
  const [showMap, setShowMap] = useState(false);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);

  // Ambil riwayat pesanan dari localStorage (global)
  const loadOrderHistory = () => {
    try {
      // Coba ambil dari localStorage 'orderHistory' (global)
      const globalHistory = localStorage.getItem("orderHistory");
      if (globalHistory) {
        const parsed = JSON.parse(globalHistory);
        setOrderHistory(Array.isArray(parsed) ? parsed : []);
      } else {
        setOrderHistory([]);
      }
    } catch (err) {
      console.error("Failed to load order history:", err);
      setOrderHistory([]);
    }
  };

  // Saat dialog history dibuka, muat ulang data dari localStorage
  useEffect(() => {
    if (isHistoryDialogOpen) {
      loadOrderHistory();
    }
  }, [isHistoryDialogOpen]);

  const handleSelectHospital = (hospital: Hospital) => {
    setShowMap(false);
    navigate(`/outlet/${hospital.id}`);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 selection:bg-[#7CB7C5] selection:text-white font-sans text-left">
      {/* HEADER */}
      <div className="bg-white border-b border-slate-100 pt-16 pb-28 px-6 mb-[-6rem]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8 text-left">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <span className="text-[#7CB7C5] font-black text-[10px] uppercase tracking-[0.3em] mb-4 block underline underline-offset-8 italic">
              {t("products.headerLabel")}
            </span>
            <h1 className="text-6xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none">
              {t("products.title")}{" "}
              <span className="text-[#7CB7C5]">
                {t("products.titleAccent")}
              </span>
            </h1>
          </motion.div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={() => setShowMap(!showMap)}
              className={`h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl active:scale-95 ${
                showMap ? "bg-[#7CB7C5] text-white" : "bg-slate-950 text-white"
              }`}
            >
              <MapIcon className="w-4 h-4 mr-2" />
              {showMap ? t("products.closeMap") : t("products.viewOutlets")}
            </Button>

            <Dialog
              open={isHistoryDialogOpen}
              onOpenChange={setIsHistoryDialogOpen}
            >
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="h-14 px-6 border-slate-200 bg-white text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
                >
                  <ClipboardList className="w-4 h-4 mr-2" />
                  {t("products.history")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[700px] rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden bg-white">
                <div className="bg-slate-950 p-8 text-white relative">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-black tracking-tight flex items-center gap-3 uppercase italic text-white">
                      <PackageSearch className="w-6 h-6 text-[#7CB7C5]" />
                      {t("products.transactionLogs")}
                    </DialogTitle>
                  </DialogHeader>
                </div>
                <div className="p-6 max-h-[400px] overflow-y-auto">
                  {orderHistory.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 font-medium">
                      No orders found.
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow className="border-none hover:bg-transparent">
                          <TableHead className="text-[9px] font-black uppercase text-slate-400">
                            ID
                          </TableHead>
                          <TableHead className="text-[9px] font-black uppercase text-slate-400">
                            {t("products.table.product")}
                          </TableHead>
                          <TableHead className="text-right text-[9px] font-black uppercase text-slate-400">
                            STATUS
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orderHistory.map((order) => (
                          <TableRow key={order.id} className="border-slate-50">
                            <TableCell className="py-4 font-black text-slate-900 text-xs">
                              {order.id}
                            </TableCell>
                            <TableCell className="text-xs font-bold text-slate-600">
                              {order.item || order.productName || "Product"}
                            </TableCell>
                            <TableCell className="text-right">
                              <BadgeStatus status={order.status} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 mt-20 text-left">
        {/* MAP AREA */}
        <AnimatePresence>
          {showMap && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-12 overflow-hidden"
            >
              <HospitalMap
                onSelectHospital={handleSelectHospital}
                onClose={() => setShowMap(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* DUA KARTU */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="p-10 rounded-[3rem] bg-white shadow-xl shadow-slate-200/50 border border-slate-50 flex flex-col justify-between group text-left">
            <div>
              <div className="w-16 h-16 rounded-2xl bg-[#7CB7C5]/10 flex items-center justify-center text-[#7CB7C5] mb-8 shadow-inner transition-transform group-hover:rotate-12">
                <ShoppingBag size={32} />
              </div>
              <h3 className="text-4xl font-black text-slate-900 tracking-tighter mb-4 italic leading-none uppercase">
                {t("products.purchaseTitle")} <br />
                {t("products.table.product1")}.
              </h3>
              <p className="text-sm font-medium text-slate-400 leading-relaxed mb-10 italic">
                {t("products.purchaseDesc")}
              </p>
            </div>
            <div className="space-y-3">
              <Button
                onClick={() => navigate("/outlet")}
                className="w-full h-16 bg-slate-950 hover:bg-[#7CB7C5] text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
              >
                {t("products.browse")} <ArrowUpRight size={16} />
              </Button>
            </div>
          </div>

          <div className="p-10 rounded-[3rem] bg-slate-50 border border-slate-100 flex flex-col justify-center relative overflow-hidden group text-left">
            <div className="absolute -right-10 -bottom-10 opacity-5 rotate-12 transition-transform group-hover:rotate-0 duration-700">
              <ReceiptText size={250} />
            </div>
            <div className="relative z-10 text-left">
              <h3 className="text-2xl font-black text-slate-800 tracking-tighter mb-4 uppercase leading-none">
                {t("products.transparencyTitle")} <br />
                {t("products.transparencyTitle2")}
              </h3>
              <p className="text-xs font-bold text-slate-500 leading-relaxed max-w-[250px] uppercase opacity-60">
                {t("products.transparencyDesc")}
              </p>
              <div className="mt-8 flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">
                  {t("products.encrypted")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


// import { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router";
// import { Button } from "../components/ui/button";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "../components/ui/dialog";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "../components/ui/table";
// import {
//   ClipboardList,
//   CheckCircle2,
//   Truck,
//   PackageSearch,
//   ReceiptText,
//   MapPin,
//   ShoppingBag,
//   Map as MapIcon,
//   ArrowUpRight,
//   Loader2,
//   AlertCircle,
//   Store,
//   Package,
//   RefreshCw,
//   XCircle,
//   Clock,
// } from "lucide-react";
// import { useLanguage } from "../context/LanguageContext";
// import { useAuth } from "../context/AuthContext";
// import { motion, AnimatePresence } from "motion/react";
// import { toast } from "sonner";

// // API Base URL
// const API_BASE_URL = 'https://api.medicares.site/api';

// declare global {
//   interface Window {
//     L: any;
//   }
// }

// // ==================== INTERFACES ====================
// interface Hospital {
//   id: string;
//   name: string;
//   address: string;
//   phone: string;
//   lat: number;
//   lng: number;
//   distance?: number;
//   rating?: number;
//   available_products?: number;
// }

// interface Product {
//   id: string;
//   name: string;
//   category: string;
//   price: number;
//   stock: number;
//   image: string;
//   description?: string;
//   outlet_id?: string;
//   outlet_name?: string;
// }

// interface OutletResponse {
//   success: boolean;
//   data?: {
//     outlets: Hospital[];
//     products: Product[];
//     total_products: number;
//     total_outlets: number;
//   };
//   message?: string;
//   error?: string;
// }

// interface Order {
//   id: string;
//   order_id?: string;
//   status: string;
//   total: number;
//   items: any[];
//   deliveryMethod: string;
//   paymentMethod: string;
//   createdAt: string;
//   updatedAt?: string;
// }

// interface OrderResponse {
//   success: boolean;
//   data?: {
//     orders: Order[];
//     total: number;
//     page: number;
//     limit: number;
//   };
//   message?: string;
//   error?: string;
// }

// // ==================== DATA RUMAH SAKIT (Fallback) ====================
// const FALLBACK_HOSPITALS: Hospital[] = [
//   {
//     id: "rs1",
//     name: "Medicare Central Hospital",
//     address: "Jl. Terusan No. 4, Medan",
//     phone: "+62 61 1234567",
//     lat: 3.5952,
//     lng: 98.6722,
//     rating: 4.8,
//     available_products: 156,
//   },
//   {
//     id: "rs2",
//     name: "Medicare Branch A",
//     address: "Jl. Sudirman No. 10, Medan",
//     phone: "+62 61 7654321",
//     lat: 3.5898,
//     lng: 98.6755,
//     rating: 4.6,
//     available_products: 98,
//   },
//   {
//     id: "rs3",
//     name: "Medicare Branch B",
//     address: "Jl. Thamrin No. 25, Medan",
//     phone: "+62 61 9876543",
//     lat: 3.6005,
//     lng: 98.6801,
//     rating: 4.7,
//     available_products: 124,
//   },
//   {
//     id: "rs4",
//     name: "Medicare Heart Institute",
//     address: "Jl. Pemuda No. 8, Jakarta",
//     phone: "+62 21 5551234",
//     lat: -6.2088,
//     lng: 106.8456,
//     rating: 4.9,
//     available_products: 203,
//   },
//   {
//     id: "rs5",
//     name: "Medicare Children Hospital",
//     address: "Jl. Gatot Subroto No. 12, Surabaya",
//     phone: "+62 31 7778888",
//     lat: -7.2575,
//     lng: 112.7521,
//     rating: 4.5,
//     available_products: 87,
//   },
// ];

// // ==================== KOMPONEN PETA ====================
// interface HospitalMapProps {
//   onSelectHospital: (hospital: Hospital) => void;
//   onClose: () => void;
// }

// export function HospitalMap({ onSelectHospital, onClose }: HospitalMapProps) {
//   const mapRef = useRef<HTMLDivElement>(null);
//   const mapInstanceRef = useRef<any>(null);
//   const [hospitals, setHospitals] = useState<Hospital[]>(FALLBACK_HOSPITALS);
//   const [loading, setLoading] = useState(true);

//   // Fetch hospitals for map
//   useEffect(() => {
//     const fetchHospitals = async () => {
//       try {
//         const token = localStorage.getItem('token');
//         const response = await fetch(`${API_BASE_URL}/products/outlets`, {
//           headers: {
//             'Content-Type': 'application/json',
//             'Accept': 'application/json',
//             ...(token && { Authorization: `Bearer ${token}` }),
//           },
//         });

//         if (response.ok) {
//           const result: OutletResponse = await response.json();
//           const data = result.data || result;
//           if (data.outlets && Array.isArray(data.outlets) && data.outlets.length > 0) {
//             setHospitals(data.outlets);
//           }
//         }
//       } catch (error) {
//         console.error('Error fetching hospitals:', error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchHospitals();
//   }, []);

//   useEffect(() => {
//     // Load CSS Leaflet
//     if (!document.querySelector("#leaflet-css")) {
//       const link = document.createElement("link");
//       link.id = "leaflet-css";
//       link.rel = "stylesheet";
//       link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
//       document.head.appendChild(link);
//     }

//     const initMap = () => {
//       if (!mapRef.current || mapInstanceRef.current) return;
//       if (!window.L) {
//         const script = document.createElement("script");
//         script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
//         script.onload = () => createMap();
//         document.body.appendChild(script);
//       } else {
//         createMap();
//       }
//     };

//     const createMap = () => {
//       const L = window.L;
//       const map = L.map(mapRef.current).setView([-2.5, 118], 5);
//       mapInstanceRef.current = map;

//       L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
//         attribution: "&copy; OpenStreetMap contributors",
//       }).addTo(map);

//       const hospitalIcon = L.icon({
//         iconUrl: "https://cdn-icons-png.flaticon.com/512/3733/3733132.png",
//         iconSize: [40, 40],
//         iconAnchor: [20, 40],
//         popupAnchor: [0, -35],
//       });

//       const markers: any[] = [];
//       hospitals.forEach((hospital) => {
//         const marker = L.marker([hospital.lat, hospital.lng], {
//           icon: hospitalIcon,
//         }).addTo(map).bindPopup(`
//           <div style="min-width: 200px;">
//             <h4 style="margin: 0 0 5px;">${hospital.name}</h4>
//             <p style="margin: 0 0 3px;"><strong>Alamat:</strong> ${hospital.address}</p>
//             <p style="margin: 0 0 3px;"><strong>Telp:</strong> ${hospital.phone}</p>
//             ${hospital.rating ? `<p style="margin: 0 0 3px;"><strong>⭐ Rating:</strong> ${hospital.rating}/5</p>` : ''}
//             ${hospital.available_products ? `<p style="margin: 0 0 10px;"><strong>📦 Produk:</strong> ${hospital.available_products}</p>` : ''}
//             <button id="select-${hospital.id}" class="btn-map-outlet" style="background-color: #7CB7C5; border: none; padding: 5px 12px; border-radius: 8px; color: white; cursor: pointer;">View Hospital Outlet</button>
//           </div>
//         `);
//         marker.on("popupopen", () => {
//           const btn = document.getElementById(`select-${hospital.id}`);
//           if (btn) {
//             btn.onclick = () => {
//               onSelectHospital(hospital);
//               map.closePopup();
//             };
//           }
//         });
//         markers.push(marker);
//       });

//       if (markers.length > 0) {
//         const group = L.featureGroup(markers);
//         map.fitBounds(group.getBounds().pad(0.2));
//       }
//     };

//     if (!loading) {
//       initMap();
//     }

//     return () => {
//       if (mapInstanceRef.current) {
//         mapInstanceRef.current.remove();
//         mapInstanceRef.current = null;
//       }
//     };
//   }, [hospitals, loading, onSelectHospital]);

//   if (loading) {
//     return (
//       <div className="bg-white rounded-2xl shadow-2xl overflow-hidden w-full max-w-5xl">
//         <div className="bg-[#1a73e8] px-6 py-3 flex justify-between items-center">
//           <div className="flex items-center gap-2 text-white">
//             <MapIcon className="w-5 h-5" />
//             <span className="font-semibold">Loading Hospitals...</span>
//           </div>
//           <button onClick={onClose} className="text-white hover:bg-white/20 rounded-full p-1">
//             ✕
//           </button>
//         </div>
//         <div className="flex items-center justify-center h-[500px]">
//           <Loader2 className="w-8 h-8 animate-spin text-[#7CB7C5]" />
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white rounded-2xl shadow-2xl overflow-hidden w-full max-w-5xl">
//       <div className="bg-[#1a73e8] px-6 py-3 flex justify-between items-center">
//         <div className="flex items-center gap-2 text-white">
//           <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
//             <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
//           </svg>
//           <span className="font-semibold">Hospital Outlet Locations</span>
//           <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
//             {hospitals.length} outlets
//           </span>
//         </div>
//         <button
//           onClick={onClose}
//           className="text-white hover:bg-white/20 rounded-full p-1"
//         >
//           <svg
//             className="w-5 h-5"
//             fill="none"
//             stroke="currentColor"
//             viewBox="0 0 24 24"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth={2}
//               d="M6 18L18 6M6 6l12 12"
//             />
//           </svg>
//         </button>
//       </div>
//       <div ref={mapRef} style={{ height: "500px", width: "100%" }} />
//       <div className="px-5 py-3 text-xs text-gray-400 border-t flex justify-between items-center bg-gray-50">
//         <span>📍 Klik marker rumah sakit untuk melihat detail</span>
//         <span>© 2026 Medicare Maps | OpenStreetMap</span>
//       </div>
//       <style>{`
//         .btn-map-outlet:hover {
//           background-color: #6AA6B4 !important;
//         }
//       `}</style>
//     </div>
//   );
// }

// // ==================== KOMPONEN BADGE STATUS ====================
// function BadgeStatus({ status }: { status: string }) {
//   const isCompleted = status === "Completed" || status === "Success" || status === "completed" || status === "delivered";
//   const isPending = status === "Pending" || status === "pending" || status === "processing";
//   const isCancelled = status === "Cancelled" || status === "cancelled";
  
//   return (
//     <div className="flex justify-end">
//       <span
//         className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-tighter px-2 py-1 rounded-full ${
//           isCompleted ? "text-emerald-500 bg-emerald-50" :
//           isPending ? "text-yellow-500 bg-yellow-50" :
//           isCancelled ? "text-red-500 bg-red-50" :
//           "text-slate-500 bg-slate-50"
//         }`}
//       >
//         {isCompleted ? (
//           <CheckCircle2 className="w-3.5 h-3.5" />
//         ) : isPending ? (
//           <Clock className="w-3.5 h-3.5" />
//         ) : isCancelled ? (
//           <XCircle className="w-3.5 h-3.5" />
//         ) : (
//           <Package className="w-3.5 h-3.5" />
//         )}
//         {status}
//       </span>
//     </div>
//   );
// }

// // Clock icon for pending status
// function Clock(props: any) {
//   return (
//     <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//       <circle cx="12" cy="12" r="10" />
//       <polyline points="12 6 12 12 16 14" />
//     </svg>
//   );
// }

// // ==================== HALAMAN UTAMA PRODUCTS ====================
// export default function Products() {
//   const navigate = useNavigate();
//   const { t } = useLanguage();
//   const { user } = useAuth();
//   const [orderHistory, setOrderHistory] = useState<Order[]>([]);
//   const [showMap, setShowMap] = useState(false);
//   const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [outlets, setOutlets] = useState<Hospital[]>(FALLBACK_HOSPITALS);
//   const [totalProducts, setTotalProducts] = useState(0);
//   const [totalOutlets, setTotalOutlets] = useState(0);
//   const [isUsingFallback, setIsUsingFallback] = useState(false);
//   const [totalOrders, setTotalOrders] = useState(0);

//   // Fetch products and outlets data
//   useEffect(() => {
//     const fetchData = async () => {
//       setLoading(true);
//       setError(null);
//       setIsUsingFallback(false);

//       try {
//         const token = localStorage.getItem('token');
        
//         // 🔥 Fetch products data from API
//         const response = await fetch(`${API_BASE_URL}/products`, {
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
//           throw new Error(errorData.message || errorData.error || 'Failed to fetch products');
//         }

//         const result: OutletResponse = await response.json();
//         const data = result.data || result;

//         if (data.outlets && Array.isArray(data.outlets)) {
//           setOutlets(data.outlets);
//           setTotalOutlets(data.total_outlets || data.outlets.length);
//         } else {
//           setOutlets(FALLBACK_HOSPITALS);
//           setTotalOutlets(FALLBACK_HOSPITALS.length);
//           setIsUsingFallback(true);
//         }

//         if (data.products && Array.isArray(data.products)) {
//           setTotalProducts(data.total_products || data.products.length);
//         } else {
//           const total = data.outlets?.reduce((acc: number, outlet: any) => 
//             acc + (outlet.available_products || 0), 0) || 0;
//           setTotalProducts(total);
//         }

//         toast.success(`Loaded ${data.outlets?.length || FALLBACK_HOSPITALS.length} outlets`);

//       } catch (err: any) {
//         console.error('Error fetching products:', err);
//         setError(err.message || 'Failed to load products');
//         setOutlets(FALLBACK_HOSPITALS);
//         setTotalOutlets(FALLBACK_HOSPITALS.length);
//         setIsUsingFallback(true);
//         toast.warning('Using offline data - API connection failed');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, [navigate]);

//   // 🔥 GET /api/orders/my-orders - Load order history from API
//   const loadOrderHistory = async () => {
//     setLoading(true);
//     setError(null);
    
//     try {
//       const token = localStorage.getItem('token');
      
//       if (!token) {
//         toast.error('Please login to view orders');
//         navigate('/auth/login');
//         return;
//       }

//       // 🔥 GET /api/orders/my-orders - Get user's orders
//       const response = await fetch(`${API_BASE_URL}/orders/my-orders`, {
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
//         toast.error('Session expired. Please login again.');
//         navigate('/auth/login');
//         return;
//       }

//       if (!response.ok) {
//         const errorData = await response.json().catch(() => ({}));
//         throw new Error(errorData.message || errorData.error || 'Failed to fetch orders');
//       }

//       const result: OrderResponse = await response.json();
//       const data = result.data || result;
      
//       let orders: Order[] = [];
//       if (data.orders && Array.isArray(data.orders)) {
//         orders = data.orders;
//       } else if (Array.isArray(data)) {
//         orders = data;
//       }

//       setOrderHistory(orders);
//       setTotalOrders(orders.length);
      
//       // Save to localStorage as backup
//       localStorage.setItem('orderHistory', JSON.stringify(orders));

//     } catch (error: any) {
//       console.error('Error fetching order history:', error);
//       toast.error(error.message || 'Failed to load orders');
      
//       // 🔥 Fallback: Load from localStorage
//       loadFromLocalStorage();
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Load from localStorage as fallback
//   const loadFromLocalStorage = () => {
//     try {
//       const globalHistory = localStorage.getItem("orderHistory");
//       if (globalHistory) {
//         const parsed = JSON.parse(globalHistory);
//         setOrderHistory(Array.isArray(parsed) ? parsed : []);
//         setTotalOrders(parsed.length || 0);
//       } else {
//         setOrderHistory([]);
//         setTotalOrders(0);
//       }
//     } catch (err) {
//       console.error("Failed to load order history:", err);
//       setOrderHistory([]);
//       setTotalOrders(0);
//     }
//   };

//   // 🔥 GET /api/orders/:id - View order detail
//   const viewOrderDetail = async (orderId: string) => {
//     try {
//       const token = localStorage.getItem('token');
      
//       const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
//         method: 'GET',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           'Authorization': `Bearer ${token}`,
//         },
//       });

//       if (response.ok) {
//         const result = await response.json();
//         const order = result.data || result;
//         toast.info(`Order ${orderId}: ${order.status} - Total: Rp ${order.total?.toLocaleString()}`);
//         navigate(`/orders/${orderId}`);
//       } else {
//         toast.error('Failed to load order details');
//       }
//     } catch (error) {
//       console.error('Error fetching order detail:', error);
//       toast.error('Failed to load order details');
//     }
//   };

//   // 🔥 PATCH /api/orders/:id/cancel - Cancel order
//   const handleCancelOrder = async (orderId: string, e: React.MouseEvent) => {
//     e.stopPropagation();
    
//     if (!confirm('Are you sure you want to cancel this order?')) return;

//     try {
//       const token = localStorage.getItem('token');
      
//       const response = await fetch(`${API_BASE_URL}/orders/${orderId}/cancel`, {
//         method: 'PATCH',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           'Authorization': `Bearer ${token}`,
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
//         throw new Error(errorData.message || errorData.error || 'Failed to cancel order');
//       }

//       toast.success('Order cancelled successfully');
//       loadOrderHistory(); // Refresh orders

//     } catch (error: any) {
//       console.error('Error cancelling order:', error);
//       toast.error(error.message || 'Failed to cancel order');
//     }
//   };

//   // Load history when dialog opens
//   useEffect(() => {
//     if (isHistoryDialogOpen) {
//       loadOrderHistory();
//     }
//   }, [isHistoryDialogOpen]);

//   const handleSelectHospital = (hospital: Hospital) => {
//     setShowMap(false);
//     navigate(`/outlet/${hospital.id}`);
//   };

//   if (loading && !showMap) {
//     return (
//       <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
//         <div className="text-center space-y-4">
//           <Loader2 className="w-12 h-12 animate-spin text-[#7CB7C5] mx-auto" />
//           <p className="text-slate-500 font-medium">Loading products...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-[#F8FAFC] pb-24 selection:bg-[#7CB7C5] selection:text-white font-sans text-left">
//       {/* HEADER */}
//       <div className="bg-white border-b border-slate-100 pt-16 pb-28 px-6 mb-[-6rem]">
//         <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8 text-left">
//           <motion.div
//             initial={{ opacity: 0, x: -20 }}
//             animate={{ opacity: 1, x: 0 }}
//           >
//             <span className="text-[#7CB7C5] font-black text-[10px] uppercase tracking-[0.3em] mb-4 block underline underline-offset-8 italic">
//               {t("products.headerLabel") || "Medical Store"}
//             </span>
//             <h1 className="text-6xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none">
//               {t("products.title") || "Products"}{" "}
//               <span className="text-[#7CB7C5]">
//                 {t("products.titleAccent") || "Outlet"}
//               </span>
//             </h1>
//             <div className="flex items-center gap-4 mt-4">
//               <span className="text-sm text-slate-500 font-medium">
//                 <Store className="inline w-4 h-4 mr-1 text-[#7CB7C5]" />
//                 {totalOutlets} Outlets
//               </span>
//               <span className="text-sm text-slate-500 font-medium">
//                 <Package className="inline w-4 h-4 mr-1 text-[#7CB7C5]" />
//                 {totalProducts} Products
//               </span>
//               <span className="text-sm text-slate-500 font-medium">
//                 <ClipboardList className="inline w-4 h-4 mr-1 text-[#7CB7C5]" />
//                 {totalOrders} Orders
//               </span>
//               {isUsingFallback && (
//                 <span className="text-xs text-amber-500 font-medium flex items-center gap-1">
//                   <AlertCircle className="w-3 h-3" />
//                   Offline
//                 </span>
//               )}
//             </div>
//           </motion.div>

//           <div className="flex flex-wrap items-center gap-3">
//             <Button
//               onClick={() => setShowMap(!showMap)}
//               className={`h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl active:scale-95 ${
//                 showMap ? "bg-[#7CB7C5] text-white" : "bg-slate-950 text-white"
//               }`}
//             >
//               <MapIcon className="w-4 h-4 mr-2" />
//               {showMap ? t("products.closeMap") || "Close Map" : t("products.viewOutlets") || "View Outlets"}
//             </Button>

//             <Dialog
//               open={isHistoryDialogOpen}
//               onOpenChange={(open) => {
//                 setIsHistoryDialogOpen(open);
//                 if (open) loadOrderHistory();
//               }}
//             >
//               <DialogTrigger asChild>
//                 <Button
//                   variant="outline"
//                   className="h-14 px-6 border-slate-200 bg-white text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
//                 >
//                   <ClipboardList className="w-4 h-4 mr-2" />
//                   {t("products.history") || "Orders"}
//                   {totalOrders > 0 && (
//                     <span className="ml-1 bg-[#7CB7C5] text-white text-[8px] px-2 py-0.5 rounded-full">
//                       {totalOrders}
//                     </span>
//                   )}
//                 </Button>
//               </DialogTrigger>
//               <DialogContent className="sm:max-w-[700px] rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden bg-white">
//                 <div className="bg-slate-950 p-8 text-white relative">
//                   <DialogHeader>
//                     <DialogTitle className="text-xl font-black tracking-tight flex items-center gap-3 uppercase italic text-white">
//                       <PackageSearch className="w-6 h-6 text-[#7CB7C5]" />
//                       {t("products.transactionLogs") || "My Orders"}
//                     </DialogTitle>
//                   </DialogHeader>
//                 </div>
//                 <div className="p-6 max-h-[400px] overflow-y-auto">
//                   {loading ? (
//                     <div className="flex items-center justify-center py-12">
//                       <Loader2 className="w-6 h-6 animate-spin text-[#7CB7C5]" />
//                     </div>
//                   ) : orderHistory.length === 0 ? (
//                     <div className="text-center py-12 text-slate-400 font-medium">
//                       <Package className="w-12 h-12 mx-auto mb-4 text-slate-200" />
//                       No orders found.
//                       <Button
//                         variant="link"
//                         onClick={() => navigate('/products')}
//                         className="text-[#7CB7C5]"
//                       >
//                         Start Shopping
//                       </Button>
//                     </div>
//                   ) : (
//                     <Table>
//                       <TableHeader>
//                         <TableRow className="border-none hover:bg-transparent">
//                           <TableHead className="text-[9px] font-black uppercase text-slate-400">
//                             Order ID
//                           </TableHead>
//                           <TableHead className="text-[9px] font-black uppercase text-slate-400">
//                             Items
//                           </TableHead>
//                           <TableHead className="text-[9px] font-black uppercase text-slate-400">
//                             Total
//                           </TableHead>
//                           <TableHead className="text-[9px] font-black uppercase text-slate-400">
//                             Date
//                           </TableHead>
//                           <TableHead className="text-right text-[9px] font-black uppercase text-slate-400">
//                             STATUS
//                           </TableHead>
//                         </TableRow>
//                       </TableHeader>
//                       <TableBody>
//                         {orderHistory.map((order) => (
//                           <TableRow 
//                             key={order.id} 
//                             className="border-slate-50 cursor-pointer hover:bg-slate-50 transition"
//                             onClick={() => viewOrderDetail(order.id)}
//                           >
//                             <TableCell className="py-4 font-black text-slate-900 text-xs">
//                               #{order.id?.slice(0, 8) || order.order_id?.slice(0, 8) || 'N/A'}
//                             </TableCell>
//                             <TableCell className="text-xs font-bold text-slate-600">
//                               {order.items?.length || 0} items
//                             </TableCell>
//                             <TableCell className="text-xs font-bold text-[#7CB7C5]">
//                               Rp {order.total?.toLocaleString() || 0}
//                             </TableCell>
//                             <TableCell className="text-xs text-slate-400">
//                               {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
//                             </TableCell>
//                             <TableCell className="text-right">
//                               <BadgeStatus status={order.status || "Pending"} />
//                               {order.status?.toLowerCase() === 'pending' && (
//                                 <Button
//                                   variant="ghost"
//                                   size="sm"
//                                   onClick={(e) => handleCancelOrder(order.id, e)}
//                                   className="text-xs text-red-500 hover:text-red-600 hover:bg-red-50 ml-1"
//                                 >
//                                   <XCircle className="w-3 h-3" />
//                                 </Button>
//                               )}
//                             </TableCell>
//                           </TableRow>
//                         ))}
//                       </TableBody>
//                     </Table>
//                   )}
//                   {orderHistory.length > 10 && (
//                     <div className="text-center text-xs text-slate-400 mt-4">
//                       Showing 10 of {orderHistory.length} orders
//                     </div>
//                   )}
//                 </div>
//               </DialogContent>
//             </Dialog>
//           </div>
//         </div>
//       </div>

//       <div className="max-w-6xl mx-auto px-6 mt-20 text-left">
//         {/* MAP AREA */}
//         <AnimatePresence>
//           {showMap && (
//             <motion.div
//               initial={{ opacity: 0, height: 0 }}
//               animate={{ opacity: 1, height: "auto" }}
//               exit={{ opacity: 0, height: 0 }}
//               className="mb-12 overflow-hidden"
//             >
//               <HospitalMap
//                 onSelectHospital={handleSelectHospital}
//                 onClose={() => setShowMap(false)}
//               />
//             </motion.div>
//           )}
//         </AnimatePresence>

//         {/* DUA KARTU */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.1 }}
//             className="p-10 rounded-[3rem] bg-white shadow-xl shadow-slate-200/50 border border-slate-50 flex flex-col justify-between group text-left"
//           >
//             <div>
//               <div className="w-16 h-16 rounded-2xl bg-[#7CB7C5]/10 flex items-center justify-center text-[#7CB7C5] mb-8 shadow-inner transition-transform group-hover:rotate-12">
//                 <ShoppingBag size={32} />
//               </div>
//               <h3 className="text-4xl font-black text-slate-900 tracking-tighter mb-4 italic leading-none uppercase">
//                 {t("products.purchaseTitle") || "Shop"}{" "}
//                 {t("products.table.product1") || "Products"}
//               </h3>
//               <p className="text-sm font-medium text-slate-400 leading-relaxed mb-4 italic">
//                 {t("products.purchaseDesc") || "Browse products from our hospital outlets"}
//               </p>
//               <div className="flex items-center gap-4 text-xs text-slate-400">
//                 <span className="flex items-center gap-1">
//                   <Store className="w-3 h-3" />
//                   {totalOutlets} outlets
//                 </span>
//                 <span className="flex items-center gap-1">
//                   <Package className="w-3 h-3" />
//                   {totalProducts} products
//                 </span>
//               </div>
//             </div>
//             <div className="space-y-3 mt-6">
//               <Button
//                 onClick={() => navigate("/outlet")}
//                 className="w-full h-16 bg-slate-950 hover:bg-[#7CB7C5] text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
//               >
//                 {t("products.browse") || "Browse Outlets"} <ArrowUpRight size={16} />
//               </Button>
//               <Button
//                 variant="outline"
//                 onClick={() => navigate("/pharmacy")}
//                 className="w-full h-12 border-slate-200 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest"
//               >
//                 Pharmacy Order
//               </Button>
//             </div>
//           </motion.div>

//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.2 }}
//             className="p-10 rounded-[3rem] bg-slate-50 border border-slate-100 flex flex-col justify-center relative overflow-hidden group text-left"
//           >
//             <div className="absolute -right-10 -bottom-10 opacity-5 rotate-12 transition-transform group-hover:rotate-0 duration-700">
//               <ReceiptText size={250} />
//             </div>
//             <div className="relative z-10 text-left">
//               <h3 className="text-2xl font-black text-slate-800 tracking-tighter mb-4 uppercase leading-none">
//                 {t("products.transparencyTitle") || "Order"}{" "}
//                 {t("products.transparencyTitle2") || "History"}
//               </h3>
//               <p className="text-xs font-bold text-slate-500 leading-relaxed max-w-[250px] uppercase opacity-60">
//                 {t("products.transparencyDesc") || "Track your orders and transaction history"}
//               </p>
//               <div className="mt-6 flex items-center gap-2">
//                 <span className="text-sm font-bold text-slate-700">
//                   {totalOrders} orders
//                 </span>
//                 {orderHistory.filter(o => o.status?.toLowerCase() === 'pending').length > 0 && (
//                   <span className="text-xs text-yellow-500 bg-yellow-50 px-2 py-0.5 rounded-full">
//                     {orderHistory.filter(o => o.status?.toLowerCase() === 'pending').length} pending
//                   </span>
//                 )}
//               </div>
//               <Button
//                 onClick={() => setIsHistoryDialogOpen(true)}
//                 variant="outline"
//                 className="mt-6 border-[#7CB7C5] text-[#7CB7C5] hover:bg-[#7CB7C5] hover:text-white rounded-2xl font-black text-xs uppercase tracking-widest"
//               >
//                 <ClipboardList className="w-4 h-4 mr-2" />
//                 View Orders
//               </Button>
//               <div className="mt-8 flex items-center gap-3">
//                 <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
//                 <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">
//                   {t("products.encrypted") || "Secure & Encrypted"}
//                 </span>
//               </div>
//             </div>
//           </motion.div>
//         </div>

//         {/* Outlet Stats */}
//         <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//           <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
//             <Store className="w-6 h-6 text-[#7CB7C5]" />
//             <div>
//               <p className="text-xs text-slate-400 font-bold">Total Outlets</p>
//               <p className="text-lg font-black text-slate-900">{totalOutlets}</p>
//             </div>
//           </div>
//           <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
//             <Package className="w-6 h-6 text-[#7CB7C5]" />
//             <div>
//               <p className="text-xs text-slate-400 font-bold">Total Products</p>
//               <p className="text-lg font-black text-slate-900">{totalProducts}</p>
//             </div>
//           </div>
//           <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
//             <ClipboardList className="w-6 h-6 text-[#7CB7C5]" />
//             <div>
//               <p className="text-xs text-slate-400 font-bold">Orders</p>
//               <p className="text-lg font-black text-slate-900">{totalOrders}</p>
//             </div>
//           </div>
//           <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
//             <MapPin className="w-6 h-6 text-[#7CB7C5]" />
//             <div>
//               <p className="text-xs text-slate-400 font-bold">Cities</p>
//               <p className="text-lg font-black text-slate-900">
//                 {new Set(outlets.map(o => o.address?.split(',')?.pop()?.trim() || 'N/A')).size}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Error Display */}
//         {error && (
//           <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
//             <AlertCircle className="w-5 h-5 text-red-500" />
//             <p className="text-sm text-red-700">{error}</p>
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => window.location.reload()}
//               className="ml-auto border-red-300 text-red-600 hover:bg-red-50"
//             >
//               <RefreshCw className="w-3 h-3 mr-1" />
//               Retry
//             </Button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }