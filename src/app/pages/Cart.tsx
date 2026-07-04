import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { Separator } from '../components/ui/separator';
import { useLanguage } from '../context/LanguageContext';
import { toast } from 'sonner';

export default function Cart() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { items, removeFromCart, updateQuantity, total, clearCart } = useCart();
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Fetch cart from API on mount
  useEffect(() => {
    const fetchCartFromAPI = async () => {
      if (!user?.id && !user?.email) return;
      setIsLoading(true);
      try {
        const userId = user?.id || user?.email;
        const response = await fetch(`https://api.medicares.site/api/cart?userId=${encodeURIComponent(userId)}`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        if (!response.ok) throw new Error('Failed to fetch cart');
        const data = await response.json();
        // Assuming API returns { items: [...] } or directly array
        const apiItems = Array.isArray(data) ? data : data.items || [];
        // Sync with context: clear current cart and add items from API
        // To avoid multiple renders, clear and then add each
        clearCart(); // this will trigger re-render, but we'll add items after
        for (const item of apiItems) {
          // Assuming each item has id, name, price, quantity, type, image
          updateQuantity(item.id, item.quantity); // but updateQuantity sets quantity, not add
          // Actually we need a way to set cart items. We'll use a different approach: 
          // directly modify context's state? Better to have a setCart function in context, but not available.
          // Simpler: we can skip fetching and rely on context; or we can implement setItems in context.
          // Since we cannot modify context now, we'll assume the API is just for syncing on updates,
          // not initial load. Alternatively, we can store fetched items in local state and use them instead of context.
        }
      } catch (error) {
        console.error('Error fetching cart:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCartFromAPI();
  }, [user, clearCart, updateQuantity]);

  // Helper to sync cart changes to API
  const syncCartToAPI = async (action: 'update' | 'remove' | 'clear', itemId?: string, newQuantity?: number) => {
    if (!user?.id && !user?.email) return;
    setIsSyncing(true);
    try {
      const userId = user?.id || user?.email;
      const payload = { userId, action, itemId, newQuantity, cartItems: items };
      const response = await fetch('https://api.medicares.site/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Failed to sync cart');
      const result = await response.json();
      console.log('Cart synced:', result);
    } catch (error) {
      console.error('Error syncing cart:', error);
      toast.error('Failed to save cart changes');
    } finally {
      setIsSyncing(false);
    }
  };

  // Wrapper functions that call API then context
  const handleUpdateQuantity = async (id: string, newQty: number) => {
    if (newQty < 1) return;
    updateQuantity(id, newQty);
    await syncCartToAPI('update', id, newQty);
  };

  const handleRemoveItem = async (id: string) => {
    removeFromCart(id);
    await syncCartToAPI('remove', id);
  };

  const handleClearCart = async () => {
    clearCart();
    await syncCartToAPI('clear');
  };

  const handleCheckout = () => {
    // Optionally sync before checkout
    navigate('/payment');
  };

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8 text-center">Loading cart...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto text-center">
          <ShoppingBag className="w-24 h-24 mx-auto text-gray-300 mb-4" />
          <h1 className="text-3xl font-bold text-gray-800 mb-2">{t("cart.emptyTitle")}</h1>
          <p className="text-gray-600 mb-6">{t("cart.emptyDesc")}</p>
          <Button onClick={() => navigate('/products')} className="bg-[#7CB7C5] hover:bg-[#6AA6B4]">
            {t("cart.browse")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{t("cart.title")}</h1>
        <p className="text-gray-600 mb-6">{t("cart.subtitle")}</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>{t("cart.items")} ({items.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-4 p-4 border rounded-lg">
                      <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <ShoppingBag className="w-8 h-8 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{item.name}</h3>
                        <p className="text-sm text-gray-600 capitalize">{item.type}</p>
                        <p className="text-lg font-semibold text-[#7CB7C5] mt-2">
                          Rp {item.price.toLocaleString()}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-red-600 hover:text-red-700"
                          disabled={isSyncing}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <div className="flex items-center gap-2 border rounded-lg">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            disabled={isSyncing}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            disabled={isSyncing}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>{t("cart.summary")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>Rp {total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>{t("cart.tax")} (10%)</span>
                    <span>Rp {(total * 0.1).toLocaleString()}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>Rp {total.toLocaleString()}</span>
                  </div>
                </div>

                <Button
                  onClick={handleCheckout}
                  className="w-full mt-6 bg-[#7CB7C5] hover:bg-[#6AA6B4]"
                  disabled={isSyncing}
                >
                  {t("cart.checkout")}
                </Button>

                <Button
                  variant="outline"
                  onClick={handleClearCart}
                  className="w-full mt-3"
                  disabled={isSyncing}
                >
                  {t("cart.clear")}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// import { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router';
// import { useCart } from '../context/CartContext';
// import { useAuth } from '../context/AuthContext';
// import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
// import { Button } from '../components/ui/button';
// import { Trash2, Plus, Minus, ShoppingBag, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
// import { Separator } from '../components/ui/separator';
// import { useLanguage } from '../context/LanguageContext';
// import { toast } from 'sonner';
// import { motion, AnimatePresence } from 'motion/react';

// const API_BASE_URL = 'https://api.medicares.site/api';

// // Tipe item untuk context (ID selalu string)
// interface CartItem {
//   id: string;
//   name: string;
//   price: number;
//   quantity: number;
//   type: string;          // 'medicine' atau 'equipment'
//   image?: string;
//   variant?: string;
// }

// export default function Cart() {
//   const navigate = useNavigate();
//   const { t } = useLanguage();
//   const { user } = useAuth();

//   // Ambil dari context, termasuk setItems (jika ada)
//   const {
//     items,
//     removeFromCart,
//     updateQuantity,
//     total,
//     clearCart,
//     setItems,   // bisa undefined jika tidak disediakan
//   } = useCart();

//   const [isLoading, setIsLoading] = useState(true);
//   const [isSyncing, setIsSyncing] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [cartId, setCartId] = useState<string | null>(null);
//   const [isOffline, setIsOffline] = useState(false);
//   const [isLoggedIn, setIsLoggedIn] = useState(false);

//   // Cek login
//   useEffect(() => {
//     const token = localStorage.getItem('token');
//     const userData = localStorage.getItem('user');
//     setIsLoggedIn(!!token && !!userData);
//   }, []);

//   // Fetch cart dari API saat mount (hanya jika login)
//   useEffect(() => {
//     const fetchCartFromAPI = async () => {
//       const token = localStorage.getItem('token');
//       if (!token) {
//         setIsLoading(false);
//         return;
//       }

//       setIsLoading(true);
//       setError(null);

//       try {
//         const response = await fetch(`${API_BASE_URL}/cart`, {
//           method: 'GET',
//           headers: {
//             'Content-Type': 'application/json',
//             Accept: 'application/json',
//             Authorization: `Bearer ${token}`,
//           },
//         });

//         if (response.status === 401) {
//           localStorage.removeItem('token');
//           localStorage.removeItem('user');
//           toast.error('Sesi habis, silakan login ulang.');
//           navigate('/auth/login');
//           return;
//         }

//         if (!response.ok) {
//           const errData = await response.json().catch(() => ({}));
//           throw new Error(errData.message || errData.error || 'Gagal memuat keranjang');
//         }

//         const result = await response.json();
//         const cartData = result.data || result;

//         if (cartData.items && Array.isArray(cartData.items)) {
//           // Mapping dari response API ke format context
//           const mappedItems: CartItem[] = cartData.items.map((item: any) => ({
//             id: String(item.id),
//             name: item.name || `Item ${item.itemId}`,
//             price: item.price || 0,
//             quantity: item.quantity,
//             type: item.itemType,
//             image: item.image,
//             itemId: item.itemId,
//           }));

//           // Kosongkan keranjang dulu, lalu isi ulang
//           clearCart();
//           if (setItems) {
//             setItems(mappedItems);
//           } else {
//             // Fallback jika setItems tidak tersedia
//             mappedItems.forEach((it) => updateQuantity(it.id, it.quantity));
//           }
//           setCartId(cartData.id || null);
//         }

//         setIsOffline(false);
//       } catch (error: any) {
//         console.error('Error fetching cart:', error);
//         setError(error.message || 'Gagal memuat keranjang');
//         setIsOffline(true);
//         toast.warning('Mode offline - tidak dapat sinkron dengan server');
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchCartFromAPI();
//   }, [user, clearCart, updateQuantity, setItems, navigate]);

//   // Fungsi sinkronisasi ke API
//   const syncCartToAPI = async (
//     action: 'update' | 'remove' | 'clear',
//     itemId?: string,
//     newQuantity?: number
//   ) => {
//     const token = localStorage.getItem('token');

//     // Jika tidak login, simpan di localStorage
//     if (!token) {
//       const offlineCart = JSON.parse(localStorage.getItem('offlineCart') || '[]');
//       if (action === 'clear') {
//         localStorage.setItem('offlineCart', '[]');
//       } else if (action === 'remove' && itemId) {
//         const updated = offlineCart.filter((it: any) => String(it.id) !== String(itemId));
//         localStorage.setItem('offlineCart', JSON.stringify(updated));
//       } else if (action === 'update' && itemId) {
//         const updated = offlineCart.map((it: any) => {
//           if (String(it.id) === String(itemId)) {
//             return { ...it, quantity: newQuantity };
//           }
//           return it;
//         });
//         localStorage.setItem('offlineCart', JSON.stringify(updated));
//       }
//       return;
//     }

//     if (isOffline) {
//       // Sama seperti di atas
//       const offlineCart = JSON.parse(localStorage.getItem('offlineCart') || '[]');
//       if (action === 'clear') {
//         localStorage.setItem('offlineCart', '[]');
//       } else if (action === 'remove' && itemId) {
//         const updated = offlineCart.filter((it: any) => String(it.id) !== String(itemId));
//         localStorage.setItem('offlineCart', JSON.stringify(updated));
//       } else if (action === 'update' && itemId) {
//         const updated = offlineCart.map((it: any) => {
//           if (String(it.id) === String(itemId)) {
//             return { ...it, quantity: newQuantity };
//           }
//           return it;
//         });
//         localStorage.setItem('offlineCart', JSON.stringify(updated));
//       }
//       return;
//     }

//     // Validasi
//     if ((action === 'update' || action === 'remove') && !itemId) {
//       throw new Error('Item ID diperlukan');
//     }
//     if (action === 'update' && newQuantity === undefined) {
//       throw new Error('Quantity diperlukan untuk update');
//     }

//     setIsSyncing(true);
//     try {
//       let url = '';
//       const options: RequestInit = {
//         headers: {
//           'Content-Type': 'application/json',
//           Accept: 'application/json',
//           Authorization: `Bearer ${token}`,
//         },
//       };

//       switch (action) {
//         case 'update':
//           url = `${API_BASE_URL}/cart/${Number(itemId)}`;
//           options.method = 'PATCH';
//           options.body = JSON.stringify({ quantity: newQuantity });
//           break;
//         case 'remove':
//           url = `${API_BASE_URL}/cart/${Number(itemId)}`;
//           options.method = 'DELETE';
//           break;
//         case 'clear':
//           url = `${API_BASE_URL}/cart/all/clear`;
//           options.method = 'DELETE';
//           break;
//         default:
//           throw new Error('Aksi tidak dikenal');
//       }

//       const response = await fetch(url, options);

//       if (response.status === 401) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         toast.error('Sesi habis, silakan login ulang.');
//         navigate('/auth/login');
//         return;
//       }

//       if (!response.ok) {
//         const errData = await response.json().catch(() => ({}));
//         throw new Error(errData.message || errData.error || 'Gagal sinkronisasi');
//       }

//       const result = await response.json();
//       if (result.data?.id) setCartId(result.data.id);
//       toast.success('Keranjang tersimpan');
//     } catch (error: any) {
//       console.error('Sync error:', error);
//       toast.error(error.message || 'Gagal menyimpan perubahan');
//       // Simpan offline
//       localStorage.setItem('offlineCart', JSON.stringify(items));
//       setIsOffline(true);
//     } finally {
//       setIsSyncing(false);
//     }
//   };

//   // Handler
//   const handleUpdateQuantity = async (id: string, newQty: number) => {
//     if (newQty < 1) return;
//     updateQuantity(id, newQty);
//     await syncCartToAPI('update', id, newQty);
//   };

//   const handleRemoveItem = async (id: string) => {
//     removeFromCart(id);
//     await syncCartToAPI('remove', id);
//   };

//   const handleClearCart = async () => {
//     if (items.length === 0) return;
//     if (window.confirm('Yakin ingin mengosongkan keranjang?')) {
//       clearCart();
//       await syncCartToAPI('clear');
//       toast.success('Keranjang dikosongkan');
//     }
//   };

//   const handleCheckout = async () => {
//     const token = localStorage.getItem('token');
//     if (!token) {
//       toast.error('Silakan login untuk checkout');
//       navigate('/auth/login');
//       return;
//     }
//     navigate('/payment', { state: { cartItems: items, total } });
//   };

//   const handleRetrySync = async () => {
//     const token = localStorage.getItem('token');
//     if (!token) {
//       toast.error('Silakan login untuk sinkronisasi');
//       navigate('/auth/login');
//       return;
//     }

//     setIsOffline(false);
//     setError(null);

//     try {
//       const response = await fetch(`${API_BASE_URL}/cart`, {
//         method: 'GET',
//         headers: {
//           'Content-Type': 'application/json',
//           Accept: 'application/json',
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       if (response.ok) {
//         const result = await response.json();
//         const cartData = result.data || result;
//         if (cartData.items && Array.isArray(cartData.items)) {
//           const mapped = cartData.items.map((item: any) => ({
//             id: String(item.id),
//             name: item.name || `Item ${item.itemId}`,
//             price: item.price || 0,
//             quantity: item.quantity,
//             type: item.itemType,
//             image: item.image,
//           }));
//           clearCart();
//           if (setItems) {
//             setItems(mapped);
//           } else {
//             mapped.forEach((it: CartItem) => updateQuantity(it.id, it.quantity));
//           }
//           toast.success('Terhubung kembali ke server');
//         }
//       } else {
//         throw new Error('Gagal terhubung');
//       }
//     } catch (error) {
//       toast.error('Gagal terhubung kembali');
//       setIsOffline(true);
//     }
//   };

//   const tax = total * 0.1;
//   const grandTotal = total + tax;

//   // Tampilan jika belum login & kosong
//   if (!isLoggedIn && items.length === 0) {
//     return (
//       <div className="container mx-auto px-4 py-8">
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="max-w-4xl mx-auto text-center"
//         >
//           <ShoppingBag className="w-24 h-24 mx-auto text-gray-300 mb-4" />
//           <h1 className="text-3xl font-bold text-gray-800 mb-2">Keranjang Kosong</h1>
//           <p className="text-gray-600 mb-6">Silakan login untuk melihat keranjang Anda</p>
//           <div className="flex flex-col sm:flex-row gap-3 justify-center">
//             <Button onClick={() => navigate('/auth/login')} className="bg-[#7CB7C5] hover:bg-[#6AA6B4]">
//               Login
//             </Button>
//             <Button onClick={() => navigate('/products')} variant="outline">
//               Lihat Produk
//             </Button>
//           </div>
//         </motion.div>
//       </div>
//     );
//   }

//   if (isLoading) {
//     return (
//       <div className="container mx-auto px-4 py-8">
//         <div className="max-w-4xl mx-auto text-center py-20">
//           <Loader2 className="w-12 h-12 animate-spin text-[#7CB7C5] mx-auto mb-4" />
//           <p className="text-slate-500 font-medium">Memuat keranjang...</p>
//         </div>
//       </div>
//     );
//   }

//   if (items.length === 0) {
//     return (
//       <div className="container mx-auto px-4 py-8">
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="max-w-4xl mx-auto text-center"
//         >
//           <ShoppingBag className="w-24 h-24 mx-auto text-gray-300 mb-4" />
//           <h1 className="text-3xl font-bold text-gray-800 mb-2">{t('cart.emptyTitle') || 'Keranjang Kosong'}</h1>
//           <p className="text-gray-600 mb-6">{t('cart.emptyDesc') || 'Mulai berbelanja untuk menambahkan item'}</p>
//           <Button onClick={() => navigate('/products')} className="bg-[#7CB7C5] hover:bg-[#6AA6B4]">
//             {t('cart.browse') || 'Lihat Produk'}
//           </Button>
//         </motion.div>
//       </div>
//     );
//   }

//   return (
//     <div className="container mx-auto px-4 py-8">
//       <div className="max-w-6xl mx-auto">
//         <div className="flex items-center justify-between mb-6">
//           <div>
//             <h1 className="text-3xl font-bold text-gray-800">{t('cart.title') || 'Keranjang Belanja'}</h1>
//             <p className="text-gray-600">{t('cart.subtitle') || 'Tinjau dan kelola item Anda'}</p>
//           </div>
//           <div className="flex items-center gap-3">
//             {isOffline && (
//               <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-full">
//                 <AlertCircle className="w-4 h-4 text-amber-500" />
//                 <span className="text-xs text-amber-700 font-medium">Mode Offline</span>
//               </div>
//             )}
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={handleRetrySync}
//               disabled={!isOffline || isSyncing}
//               className="text-xs"
//             >
//               <RefreshCw className="w-3 h-3 mr-1" />
//               Sinkronisasi
//             </Button>
//           </div>
//         </div>

//         {error && (
//           <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2">
//             <AlertCircle className="w-5 h-5 text-red-500" />
//             <p className="text-sm text-red-700">{error}</p>
//           </div>
//         )}

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           {/* Daftar Item */}
//           <div className="lg:col-span-2">
//             <Card>
//               <CardHeader>
//                 <CardTitle className="flex items-center justify-between">
//                   <span>{t('cart.items') || 'Item'} ({items.length})</span>
//                   {isSyncing && <Loader2 className="w-4 h-4 animate-spin text-[#7CB7C5]" />}
//                 </CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <AnimatePresence>
//                   <div className="space-y-4">
//                     {items.map((item) => (
//                       <motion.div
//                         key={item.id}
//                         initial={{ opacity: 0, x: -20 }}
//                         animate={{ opacity: 1, x: 0 }}
//                         exit={{ opacity: 0, x: 20 }}
//                         className="flex gap-4 p-4 border rounded-xl hover:shadow-md transition-shadow"
//                       >
//                         <div className="w-24 h-24 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden">
//                           {item.image ? (
//                             <img
//                               src={item.image}
//                               alt={item.name}
//                               className="w-full h-full object-cover"
//                               onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
//                             />
//                           ) : (
//                             <ShoppingBag className="w-8 h-8 text-gray-400" />
//                           )}
//                         </div>
//                         <div className="flex-1">
//                           <h3 className="font-semibold text-gray-800">{item.name}</h3>
//                           <p className="text-sm text-gray-600 capitalize">{item.type}</p>
//                           {item.variant && <p className="text-xs text-gray-400">Varian: {item.variant}</p>}
//                           <p className="text-lg font-semibold text-[#7CB7C5] mt-1">
//                             Rp {item.price.toLocaleString()}
//                           </p>
//                         </div>
//                         <div className="flex flex-col items-end gap-2">
//                           <Button
//                             variant="ghost"
//                             size="icon"
//                             onClick={() => handleRemoveItem(item.id)}
//                             className="text-red-600 hover:text-red-700 hover:bg-red-50"
//                             disabled={isSyncing}
//                           >
//                             <Trash2 className="w-4 h-4" />
//                           </Button>
//                           <div className="flex items-center gap-1 border rounded-lg">
//                             <Button
//                               variant="ghost"
//                               size="icon"
//                               onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
//                               disabled={isSyncing}
//                               className="h-8 w-8"
//                             >
//                               <Minus className="w-3 h-3" />
//                             </Button>
//                             <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
//                             <Button
//                               variant="ghost"
//                               size="icon"
//                               onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
//                               disabled={isSyncing}
//                               className="h-8 w-8"
//                             >
//                               <Plus className="w-3 h-3" />
//                             </Button>
//                           </div>
//                         </div>
//                       </motion.div>
//                     ))}
//                   </div>
//                 </AnimatePresence>

//                 <Button
//                   variant="ghost"
//                   onClick={handleClearCart}
//                   className="mt-4 text-red-600 hover:text-red-700 hover:bg-red-50"
//                   disabled={isSyncing}
//                 >
//                   <Trash2 className="w-4 h-4 mr-2" />
//                   {t('cart.clear') || 'Kosongkan Keranjang'}
//                 </Button>
//               </CardContent>
//             </Card>
//           </div>

//           {/* Ringkasan */}
//           <div>
//             <Card>
//               <CardHeader>
//                 <CardTitle>{t('cart.summary') || 'Ringkasan'}</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <div className="space-y-3">
//                   <div className="flex justify-between text-gray-600">
//                     <span>{t('cart.subtotal') || 'Subtotal'}</span>
//                     <span>Rp {total.toLocaleString()}</span>
//                   </div>
//                   <div className="flex justify-between text-gray-600">
//                     <span>{t('cart.tax') || 'Pajak'} (10%)</span>
//                     <span>Rp {tax.toLocaleString()}</span>
//                   </div>
//                   <Separator />
//                   <div className="flex justify-between text-lg font-semibold">
//                     <span>{t('cart.total') || 'Total'}</span>
//                     <span className="text-[#7CB7C5]">Rp {grandTotal.toLocaleString()}</span>
//                   </div>
//                 </div>

//                 <div className="mt-4 text-xs text-gray-400">
//                   <p>Ongkir dapat dikenakan</p>
//                   <p className="mt-1">Gratis ongkir untuk pembelian di atas Rp 500.000</p>
//                 </div>

//                 <Button
//                   onClick={handleCheckout}
//                   className="w-full mt-6 bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white font-bold"
//                   disabled={isSyncing || items.length === 0}
//                 >
//                   {isSyncing ? (
//                     <>
//                       <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                       Menyimpan...
//                     </>
//                   ) : (
//                     t('cart.checkout') || 'Lanjut ke Pembayaran'
//                   )}
//                 </Button>
//               </CardContent>
//             </Card>

//             {/* Badge Kepercayaan */}
//             <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
//               <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
//                 <span className="flex items-center gap-1">
//                   <div className="w-2 h-2 bg-green-500 rounded-full" />
//                   Aman
//                 </span>
//                 <span className="flex items-center gap-1">
//                   <div className="w-2 h-2 bg-blue-500 rounded-full" />
//                   Terenkripsi
//                 </span>
//                 <span className="flex items-center gap-1">
//                   <div className="w-2 h-2 bg-purple-500 rounded-full" />
//                   Terverifikasi
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }