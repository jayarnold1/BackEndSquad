import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext'; // <-- import useLanguage
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { CreditCard, Smartphone, Building2, Wallet, Truck, Store, Cpu, Coins } from 'lucide-react';
import { toast } from 'sonner';

export default function Payment() {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCart();
  const { user, updatePoints } = useAuth();
  const { t } = useLanguage(); // <-- ambil fungsi t

  const [paymentMethod, setPaymentMethod] = useState('credit-card');
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [selectedEwallet, setSelectedEwallet] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);

  const [cardInfo, setCardInfo] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });

  const handleCardInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setCardInfo(prev => ({ ...prev, [id]: value }));
  };

  const cartItems = items || [];
  const cartTotal = total || 0;

  const deliveryFee = deliveryMethod === 'delivery' ? 15000 : 5000;
  const tax = cartTotal * 0.1;
  const totalWithTax = cartTotal + tax + deliveryFee;
  const earnedPoints = Math.floor(cartTotal / 10000);

  const paymentMethods = [
    { id: 'credit-card', labelKey: 'payment.creditCardLabel', icon: CreditCard },
    { id: 'e-wallet', labelKey: 'payment.eWalletLabel', icon: Smartphone },
    { id: 'bank-transfer', labelKey: 'payment.bankTransferLabel', icon: Building2 },
    { id: 'cash', labelKey: 'payment.cashLabel', icon: Wallet },
  ];

  useEffect(() => {
    if (cartItems.length === 0 || cartTotal === 0) {
      toast.error(t('cart.emptyTitle')); // menggunakan terjemahan cart
      navigate('/cart');
    }
  }, [cartItems, cartTotal, navigate, t]);

  const saveOrderToHistory = () => {
    try {
      const userId = user?.id || user?.email || 'guest';
      const userKey = `orderHistory_${userId}`;
      const now = new Date();
      const formattedDate = now.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });

      let productDisplayName = t('products.table.product1') || "Health Product";
      if (cartItems.length > 0) {
        const firstName = cartItems[0].name;
        productDisplayName = cartItems.length > 1
          ? `${firstName} (+${cartItems.length - 1} lainnya)`
          : firstName;
      }

      const newOrder = {
        id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
        date: formattedDate,
        item: productDisplayName,
        status: t('products.status.completed') || 'Completed',
        deliveryType: deliveryMethod,
        total: totalWithTax,
        items: cartItems,
        paymentMethod: paymentMethod,
        timestamp: now.toISOString()
      };

      const existingHistory = JSON.parse(localStorage.getItem(userKey) || '[]');
      localStorage.setItem(userKey, JSON.stringify([newOrder, ...existingHistory]));

      const globalHistory = JSON.parse(localStorage.getItem('orderHistory') || '[]');
      localStorage.setItem('orderHistory', JSON.stringify([newOrder, ...globalHistory]));

      return true;
    } catch (error) {
      console.error('Failed to save order:', error);
      return false;
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (cartItems.length === 0 || cartTotal === 0) {
      toast.error(t('cart.emptyTitle'));
      navigate('/cart');
      return;
    }

    if (paymentMethod === 'e-wallet' && !selectedEwallet) {
      toast.error(t('payment.selectEwalletError') || 'Please select an e-wallet provider');
      return;
    }

    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      const saved = saveOrderToHistory();
      if (!saved) throw new Error('Failed to save order history');

      if (earnedPoints > 0) {
        updatePoints(earnedPoints);
      }

      clearCart();

      toast.success(t('payment.successMessage') + ` ${t('payment.earnPoints').replace('{points}', earnedPoints.toString())}`);
      navigate('/products');
    } catch (error) {
      console.error('Payment error:', error);
      toast.error(t('payment.processError') || 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getFakeAccountNumber = () => {
    switch (paymentMethod) {
      case 'bank-transfer':
        return { bank: 'BCA', accountNumber: '1234567890', name: 'Medicare Hospital' };
      case 'e-wallet':
        if (selectedEwallet === 'GoPay') return { provider: 'GoPay', number: '081234567890' };
        if (selectedEwallet === 'OVO') return { provider: 'OVO', number: '081234567891' };
        if (selectedEwallet === 'Dana') return { provider: 'Dana', number: '081234567892' };
        return { provider: 'E-Wallet', number: '081234567890' };
      default:
        return null;
    }
  };

  const fakeAccount = getFakeAccountNumber();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{t('payment.title')}</h1>
        <p className="text-gray-600 mb-6">{t('payment.subtitle')}</p>

        <form onSubmit={handlePayment}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* LEFT SIDE */}
            <div className="lg:col-span-2 space-y-6">
              {/* Delivery Method */}
              <Card>
                <CardHeader><CardTitle>{t('payment.deliveryMethodLabel')}</CardTitle></CardHeader>
                <CardContent>
                  <RadioGroup value={deliveryMethod} onValueChange={(val: any) => setDeliveryMethod(val)}>
                    <div className="flex items-center space-x-3 p-4 border rounded-lg mb-2">
                      <RadioGroupItem value="delivery" id="delivery" />
                      <Label htmlFor="delivery" className="flex items-center gap-2 cursor-pointer flex-1">
                        <Truck className="w-5 h-5" /> 
                        {t('payment.homeDeliveryLabel')} ({t('payment.deliveryEstimate')}) - {t('payment.deliveryFee')}
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 p-4 border rounded-lg">
                      <RadioGroupItem value="pickup" id="pickup" />
                      <Label htmlFor="pickup" className="flex items-center gap-2 cursor-pointer flex-1">
                        <Store className="w-5 h-5" /> 
                        {t('payment.pickupLabel')} ({t('payment.pickupEstimate')}) - {t('payment.pickupFee')}
                      </Label>
                    </div>
                  </RadioGroup>
                </CardContent>
              </Card>

              {/* Payment Method Selection */}
              <Card>
                <CardHeader><CardTitle>{t('payment.paymentMethodLabel')}</CardTitle></CardHeader>
                <CardContent>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    {paymentMethods.map(method => (
                      <div key={method.id} className="flex items-center space-x-3 p-4 border rounded-lg mb-2">
                        <RadioGroupItem value={method.id} id={method.id} />
                        <Label htmlFor={method.id} className="flex items-center gap-3 cursor-pointer flex-1">
                          <method.icon className="w-5 h-5 text-gray-600" />
                          <span>{t(method.labelKey)}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </CardContent>
              </Card>

              {/* Credit Card Form */}
              {paymentMethod === 'credit-card' && (
                <Card>
                  <CardHeader><CardTitle>{t('payment.cardDetails')}</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="number">{t('payment.cardNumber')}</Label>
                      <Input id="number" placeholder="1234 5678 9012 3456" value={cardInfo.number} onChange={handleCardInputChange} maxLength={19} required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expiry">{t('payment.expiry')}</Label>
                        <Input id="expiry" placeholder="MM/YY" value={cardInfo.expiry} onChange={handleCardInputChange} maxLength={5} required />
                      </div>
                      <div>
                        <Label htmlFor="cvv">{t('payment.cvv')}</Label>
                        <Input id="cvv" placeholder="123" type="password" value={cardInfo.cvv} onChange={handleCardInputChange} maxLength={3} required />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="name">{t('payment.holderName')}</Label>
                      <Input id="name" placeholder="John Doe" value={cardInfo.name} onChange={handleCardInputChange} required />
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* E-Wallet */}
              {paymentMethod === 'e-wallet' && (
                <Card>
                  <CardContent className="p-6">
                    <p className="text-gray-600 mb-4">{t('payment.selectEwallet')}</p>
                    <div className="grid grid-cols-3 gap-3">
                      {['GoPay', 'OVO', 'Dana'].map(wallet => (
                        <Button key={wallet} type="button" variant={selectedEwallet === wallet ? 'default' : 'outline'} onClick={() => setSelectedEwallet(wallet)}>
                          {wallet}
                        </Button>
                      ))}
                    </div>
                    {fakeAccount && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm font-semibold">{t('payment.transferTo')}</p>
                        <p className="text-sm">Provider: {fakeAccount.provider}</p>
                        <p className="text-sm">{t('payment.accountNumber')}: {fakeAccount.number}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Bank Transfer */}
              {paymentMethod === 'bank-transfer' && (
                <Card>
                  <CardContent className="p-6">
                    <p className="text-gray-600 mb-4">{t('payment.transferTo')}</p>
                    {fakeAccount && (
                      <div className="space-y-2 bg-gray-50 p-4 rounded-lg">
                        <p><strong>{t('payment.bank')}:</strong> {fakeAccount.bank}</p>
                        <p><strong>{t('payment.accountNumber')}:</strong> {fakeAccount.accountNumber}</p>
                        <p><strong>{t('payment.accountName')}:</strong> {fakeAccount.name}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {paymentMethod === 'cash' && (
                <Card>
                  <CardContent className="p-6">
                    <p className="text-gray-600">{t('payment.cashInfo')}</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* RIGHT SIDE - Order Summary */}
            <div className="space-y-6">
              <Card>
                <CardHeader><CardTitle>{t('payment.orderSummary')}</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>{t('payment.subtotal')}</span>
                    <span>Rp {cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>{t('payment.taxLabel')}</span>
                    <span>Rp {tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>{t('payment.delivery')}</span>
                    <span>Rp {deliveryFee.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>{t('payment.payment')}</span>
                    <span>
                      {paymentMethod === 'e-wallet' 
                        ? `E-Wallet (${selectedEwallet || '-'})` 
                        : t(paymentMethods.find(m => m.id === paymentMethod)?.labelKey || '')}
                    </span>
                  </div>
                  <div className="bg-yellow-50 p-3 rounded-lg flex items-center gap-3 text-yellow-700 border border-yellow-100">
                    <Coins className="w-5 h-5" />
                    <div>
                      <p className="text-xs font-bold uppercase">{t('payment.rewardPoints')}</p>
                      <p className="text-sm">{t('payment.earnPoints').replace('{points}', earnedPoints.toString())}</p>
                    </div>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between text-lg font-bold">
                      <span>{t('payment.totalLabel')}</span>
                      <span>Rp {totalWithTax.toLocaleString()}</span>
                    </div>
                  </div>
                  <Button type="submit" disabled={isProcessing} className="w-full bg-[#7CB7C5] hover:bg-[#6AA6B4] mt-4">
                    {isProcessing ? t('payment.processing') : t('payment.payNow')}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => navigate('/cart')} className="w-full">
                    {t('payment.backToCart')}
                  </Button>
                </CardContent>
              </Card>

              {/* Virtual Credit Card Preview */}
              {paymentMethod === 'credit-card' && (
                <Card className="bg-gradient-to-br from-slate-800 to-slate-900 text-white border-none shadow-xl overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-6 opacity-20"><CreditCard size={100} /></div>
                  <CardContent className="p-6 relative z-10">
                    <div className="flex justify-between items-start mb-12">
                      <Cpu className="w-10 h-10 text-yellow-500/80" />
                      <div className="italic font-bold text-xl opacity-80 underline">VISA</div>
                    </div>
                    <div className="space-y-6">
                      <div className="text-xl tracking-[0.25em] font-mono drop-shadow-md">
                        {cardInfo.number || '•••• •••• •••• ••••'}
                      </div>
                      <div className="flex justify-between items-end">
                        <div className="space-y-1">
                          <p className="text-[10px] uppercase tracking-wider opacity-50">{t('payment.holderName')}</p>
                          <p className="font-medium tracking-wide truncate max-w-[150px]">
                            {cardInfo.name.toUpperCase() || t('payment.holderName')}
                          </p>
                        </div>
                        <div className="space-y-1 text-right">
                          <p className="text-[10px] uppercase tracking-wider opacity-50">{t('payment.expiry')}</p>
                          <p className="font-medium tracking-tighter">{cardInfo.expiry || 'MM/YY'}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </form>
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
// import { Input } from '../components/ui/input';
// import { Label } from '../components/ui/label';
// import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
// import { 
//   CreditCard, 
//   Smartphone, 
//   Building2, 
//   Wallet, 
//   Truck, 
//   Store, 
//   Cpu, 
//   Coins,
//   Loader2,
//   AlertCircle,
//   CheckCircle2,
//   Shield,
//   Lock,
//   Banknote,
//   QrCode,
//   History
// } from 'lucide-react';
// import { toast } from 'sonner';
// import { motion, AnimatePresence } from 'motion/react';

// // API Base URL
// const API_BASE_URL = 'https://api.medicares.site/api';

// interface PaymentResponse {
//   success: boolean;
//   data?: {
//     transaction_id: string;
//     order_id: string;
//     status: 'pending' | 'completed' | 'failed';
//     payment_url?: string;
//     qr_code?: string;
//     points_earned: number;
//     total_amount: number;
//     payment_method: string;
//     created_at: string;
//   };
//   message?: string;
//   error?: string;
// }

// interface Transaction {
//   id: string;
//   transaction_id: string;
//   order_id: string;
//   status: string;
//   total_amount: number;
//   payment_method: string;
//   delivery_method: string;
//   created_at: string;
//   items?: any[];
// }

// interface OrderData {
//   items: any[];
//   total: number;
//   tax: number;
//   delivery_fee: number;
//   grand_total: number;
//   payment_method: string;
//   delivery_method: 'delivery' | 'pickup';
//   ewallet_provider?: string;
//   card_details?: {
//     last4: string;
//     expiry: string;
//     cardholder_name: string;
//   };
// }

// export default function Payment() {
//   const navigate = useNavigate();
//   const { items, total, clearCart } = useCart();
//   const { user, updatePoints } = useAuth();

//   const [paymentMethod, setPaymentMethod] = useState('credit-card');
//   const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
//   const [selectedEwallet, setSelectedEwallet] = useState<string>('');
//   const [isProcessing, setIsProcessing] = useState(false);
//   const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');
//   const [transactionId, setTransactionId] = useState<string | null>(null);
//   const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
//   const [qrCode, setQrCode] = useState<string | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [transactions, setTransactions] = useState<Transaction[]>([]);
//   const [showHistory, setShowHistory] = useState(false);
//   const [isLoadingHistory, setIsLoadingHistory] = useState(false);

//   const [cardInfo, setCardInfo] = useState({
//     number: '',
//     expiry: '',
//     cvv: '',
//     name: ''
//   });

//   const handleCardInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { id, value } = e.target;
//     let formattedValue = value;
    
//     // Format card number
//     if (id === 'number') {
//       formattedValue = value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
//     }
//     // Format expiry
//     if (id === 'expiry') {
//       formattedValue = value.replace(/\D/g, '').replace(/(.{2})/g, '$1/').trim();
//       if (formattedValue.length > 5) formattedValue = formattedValue.slice(0, 5);
//     }
//     // Format CVV
//     if (id === 'cvv') {
//       formattedValue = value.replace(/\D/g, '').slice(0, 3);
//     }
    
//     setCardInfo(prev => ({ ...prev, [id]: formattedValue }));
//   };

//   const cartItems = items || [];
//   const cartTotal = total || 0;

//   const deliveryFee = deliveryMethod === 'delivery' ? 15000 : 5000;
//   const tax = cartTotal * 0.1;
//   const totalWithTax = cartTotal + tax + deliveryFee;
//   const earnedPoints = Math.floor(cartTotal / 10000);

//   const paymentMethods = [
//     { id: 'credit-card', name: 'Credit/Debit Card', icon: CreditCard },
//     { id: 'e-wallet', name: 'E-Wallet (GoPay, OVO, Dana)', icon: Smartphone },
//     { id: 'bank-transfer', name: 'Bank Transfer', icon: Building2 },
//     { id: 'cash', name: 'Cash on Delivery', icon: Wallet },
//   ];

//   useEffect(() => {
//     if (cartItems.length === 0 || cartTotal === 0) {
//       toast.error('Your cart is empty! Please add items first.');
//       navigate('/cart');
//     }
//   }, [cartItems, cartTotal, navigate]);

//   // Check if user is authenticated
//   const checkAuth = () => {
//     const token = localStorage.getItem('token');
//     if (!token) {
//       toast.error('Please login to proceed with payment');
//       navigate('/auth/login');
//       return false;
//     }
//     return true;
//   };

//   // 🔥 GET /api/payment/history - Fetch transaction history
//   const fetchTransactionHistory = async () => {
//     if (!checkAuth()) return;

//     setIsLoadingHistory(true);
//     try {
//       const token = localStorage.getItem('token');
      
//       const response = await fetch(`${API_BASE_URL}/payment/history`, {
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
//         throw new Error(errorData.message || errorData.error || 'Failed to fetch transactions');
//       }

//       const result = await response.json();
//       const data = result.data || result;
      
//       if (data.transactions && Array.isArray(data.transactions)) {
//         setTransactions(data.transactions);
//       } else if (Array.isArray(data)) {
//         setTransactions(data);
//       } else {
//         setTransactions([]);
//       }

//       toast.success(`Loaded ${transactions.length} transactions`);

//     } catch (error: any) {
//       console.error('Error fetching transactions:', error);
//       toast.error(error.message || 'Failed to load transaction history');
//     } finally {
//       setIsLoadingHistory(false);
//     }
//   };

//   // 🔥 GET /api/payment/:id - Fetch transaction by ID
//   const fetchTransactionById = async (id: string) => {
//     if (!checkAuth()) return;

//     try {
//       const token = localStorage.getItem('token');
      
//       const response = await fetch(`${API_BASE_URL}/payment/${id}`, {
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
//         throw new Error(errorData.message || errorData.error || 'Failed to fetch transaction');
//       }

//       const result = await response.json();
//       const data = result.data || result;
//       return data;

//     } catch (error: any) {
//       console.error('Error fetching transaction:', error);
//       toast.error(error.message || 'Failed to load transaction details');
//       return null;
//     }
//   };

//   // 🔥 POST /api/payment/pay - Process payment
//   const processPayment = async (orderData: OrderData) => {
//     if (!checkAuth()) return null;

//     try {
//       const token = localStorage.getItem('token');
      
//       const response = await fetch(`${API_BASE_URL}/payment/pay`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Accept': 'application/json',
//           'Authorization': `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           order: orderData,
//           user_id: user?.id || user?.email,
//           payment_method: paymentMethod,
//           delivery_method: deliveryMethod,
//           ewallet_provider: selectedEwallet || undefined,
//           card_details: paymentMethod === 'credit-card' ? {
//             last4: cardInfo.number.slice(-4).replace(/\s/g, ''),
//             expiry: cardInfo.expiry,
//             cardholder_name: cardInfo.name,
//           } : undefined,
//         }),
//       });

//       if (response.status === 401) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         toast.error('Session expired. Please login again.');
//         navigate('/auth/login');
//         return null;
//       }

//       if (!response.ok) {
//         const errorData = await response.json().catch(() => ({}));
//         throw new Error(errorData.message || errorData.error || 'Payment failed');
//       }

//       const result: PaymentResponse = await response.json();
//       const paymentData = result.data || result;
      
//       setTransactionId(paymentData.transaction_id || paymentData.order_id);
//       setPaymentUrl(paymentData.payment_url || null);
//       setQrCode(paymentData.qr_code || null);

//       return paymentData;

//     } catch (error: any) {
//       console.error('Payment error:', error);
//       throw error;
//     }
//   };

//   // Handle payment submission
//   const handlePayment = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError(null);

//     if (!checkAuth()) return;

//     if (cartItems.length === 0 || cartTotal === 0) {
//       toast.error('Your cart is empty. Cannot proceed to payment.');
//       navigate('/cart');
//       return;
//     }

//     if (paymentMethod === 'e-wallet' && !selectedEwallet) {
//       setError('Please select an e-wallet provider');
//       toast.error('Please select an e-wallet provider');
//       return;
//     }

//     if (paymentMethod === 'credit-card') {
//       if (!cardInfo.number || cardInfo.number.replace(/\s/g, '').length < 16) {
//         setError('Please enter a valid card number');
//         toast.error('Please enter a valid card number');
//         return;
//       }
//       if (!cardInfo.expiry || cardInfo.expiry.length < 5) {
//         setError('Please enter a valid expiry date');
//         toast.error('Please enter a valid expiry date');
//         return;
//       }
//       if (!cardInfo.cvv || cardInfo.cvv.length < 3) {
//         setError('Please enter a valid CVV');
//         toast.error('Please enter a valid CVV');
//         return;
//       }
//       if (!cardInfo.name) {
//         setError('Please enter cardholder name');
//         toast.error('Please enter cardholder name');
//         return;
//       }
//     }

//     setIsProcessing(true);
//     setPaymentStatus('processing');

//     try {
//       const orderData: OrderData = {
//         items: cartItems,
//         total: cartTotal,
//         tax: tax,
//         delivery_fee: deliveryFee,
//         grand_total: totalWithTax,
//         payment_method: paymentMethod,
//         delivery_method: deliveryMethod,
//         ewallet_provider: selectedEwallet || undefined,
//         card_details: paymentMethod === 'credit-card' ? {
//           last4: cardInfo.number.slice(-4).replace(/\s/g, ''),
//           expiry: cardInfo.expiry,
//           cardholder_name: cardInfo.name,
//         } : undefined,
//       };

//       const paymentResult = await processPayment(orderData);

//       if (!paymentResult) {
//         throw new Error('Payment processing failed');
//       }

//       if (paymentResult.status === 'completed') {
//         setPaymentStatus('success');
        
//         if (earnedPoints > 0) {
//           updatePoints(earnedPoints);
//         }

//         saveOrderToHistory(paymentResult);
//         clearCart();

//         toast.success(`✅ Payment successful! You earned ${earnedPoints} points.`);
        
//         if (paymentUrl) {
//           window.open(paymentUrl, '_blank');
//         }

//         setTimeout(() => {
//           navigate('/orders', { 
//             state: { 
//               transactionId: paymentResult.transaction_id,
//               orderId: paymentResult.order_id 
//             } 
//           });
//         }, 2000);

//       } else if (paymentResult.status === 'pending') {
//         setPaymentStatus('processing');
//         toast.info('Payment pending. Please complete the payment.');
        
//         if (qrCode) {
//           toast.info('QR Code generated. Please scan to complete payment.');
//         }
        
//         setTimeout(() => {
//           navigate('/payment/pending', { 
//             state: { 
//               transactionId: paymentResult.transaction_id,
//               qrCode: qrCode,
//               paymentUrl: paymentUrl
//             } 
//           });
//         }, 1500);

//       } else {
//         throw new Error('Payment status unknown');
//       }

//     } catch (error: any) {
//       console.error('Payment error:', error);
//       setPaymentStatus('failed');
//       setError(error.message || 'Payment failed. Please try again.');
//       toast.error(error.message || 'Payment failed. Please try again.');
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   // Save order to history (local backup)
//   const saveOrderToHistory = (paymentResult: any) => {
//     try {
//       const userId = user?.id || user?.email || 'guest';
//       const userKey = `orderHistory_${userId}`;
//       const now = new Date();
//       const formattedDate = now.toLocaleDateString('id-ID', {
//         year: 'numeric',
//         month: 'short',
//         day: 'numeric'
//       });

//       let productDisplayName = "Health Product";
//       if (cartItems.length > 0) {
//         const firstName = cartItems[0].name;
//         productDisplayName = cartItems.length > 1
//           ? `${firstName} (+${cartItems.length - 1} lainnya)`
//           : firstName;
//       }

//       const newOrder = {
//         id: paymentResult.order_id || `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
//         transaction_id: paymentResult.transaction_id,
//         date: formattedDate,
//         item: productDisplayName,
//         status: 'Completed',
//         deliveryType: deliveryMethod,
//         total: totalWithTax,
//         items: cartItems,
//         paymentMethod: getPaymentMethodDisplay(),
//         pointsEarned: earnedPoints,
//         timestamp: now.toISOString(),
//         deliveryFee: deliveryFee,
//         tax: tax,
//       };

//       const existingHistory = JSON.parse(localStorage.getItem(userKey) || '[]');
//       localStorage.setItem(userKey, JSON.stringify([newOrder, ...existingHistory]));

//       const globalHistory = JSON.parse(localStorage.getItem('orderHistory') || '[]');
//       localStorage.setItem('orderHistory', JSON.stringify([newOrder, ...globalHistory]));

//       return true;
//     } catch (error) {
//       console.error('Failed to save order:', error);
//       return false;
//     }
//   };

//   // Get payment method display name
//   const getPaymentMethodDisplay = () => {
//     if (paymentMethod === 'e-wallet' && selectedEwallet) {
//       return `E-Wallet (${selectedEwallet})`;
//     }
//     return paymentMethod.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
//   };

//   // Get fake account details for UI display
//   const getFakeAccountNumber = () => {
//     switch (paymentMethod) {
//       case 'bank-transfer':
//         return { bank: 'BCA', accountNumber: '1234567890', name: 'Medicare Hospital' };
//       case 'e-wallet':
//         if (selectedEwallet === 'GoPay') return { provider: 'GoPay', number: '081234567890' };
//         if (selectedEwallet === 'OVO') return { provider: 'OVO', number: '081234567891' };
//         if (selectedEwallet === 'Dana') return { provider: 'Dana', number: '081234567892' };
//         return { provider: 'E-Wallet', number: '081234567890' };
//       default:
//         return null;
//     }
//   };

//   const fakeAccount = getFakeAccountNumber();

//   // Toggle transaction history
//   const toggleHistory = async () => {
//     setShowHistory(!showHistory);
//     if (!showHistory && transactions.length === 0) {
//       await fetchTransactionHistory();
//     }
//   };

//   // Get status color
//   const getStatusColor = (status: string) => {
//     switch (status.toLowerCase()) {
//       case 'completed': return 'text-green-600 bg-green-50';
//       case 'pending': return 'text-yellow-600 bg-yellow-50';
//       case 'failed': return 'text-red-600 bg-red-50';
//       default: return 'text-gray-600 bg-gray-50';
//     }
//   };

//   return (
//     <div className="container mx-auto px-4 py-8">
//       <div className="max-w-4xl mx-auto">
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//         >
//           <div className="flex items-center justify-between mb-6">
//             <div>
//               <h1 className="text-3xl font-bold text-gray-800">Payment</h1>
//               <p className="text-gray-600">Complete your payment securely</p>
//             </div>
//             <Button
//               variant="outline"
//               onClick={toggleHistory}
//               className="flex items-center gap-2"
//             >
//               <History className="w-4 h-4" />
//               {showHistory ? 'Hide History' : 'Transaction History'}
//             </Button>
//           </div>

//           {/* Transaction History */}
//           <AnimatePresence>
//             {showHistory && (
//               <motion.div
//                 initial={{ opacity: 0, height: 0 }}
//                 animate={{ opacity: 1, height: 'auto' }}
//                 exit={{ opacity: 0, height: 0 }}
//                 className="mb-6"
//               >
//                 <Card>
//                   <CardHeader>
//                     <CardTitle className="text-lg">Transaction History</CardTitle>
//                   </CardHeader>
//                   <CardContent>
//                     {isLoadingHistory ? (
//                       <div className="flex items-center justify-center py-8">
//                         <Loader2 className="w-6 h-6 animate-spin text-[#7CB7C5]" />
//                       </div>
//                     ) : transactions.length === 0 ? (
//                       <div className="text-center py-8 text-gray-500">
//                         <p>No transactions found</p>
//                       </div>
//                     ) : (
//                       <div className="space-y-3 max-h-64 overflow-y-auto">
//                         {transactions.map((tx) => (
//                           <div
//                             key={tx.id}
//                             className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition cursor-pointer"
//                             onClick={async () => {
//                               const data = await fetchTransactionById(tx.id);
//                               if (data) {
//                                 toast.info(`Transaction ${tx.transaction_id}: ${tx.status}`);
//                               }
//                             }}
//                           >
//                             <div>
//                               <p className="font-medium text-sm">{tx.transaction_id || tx.order_id}</p>
//                               <p className="text-xs text-gray-500">
//                                 {new Date(tx.created_at).toLocaleDateString()} • {tx.payment_method}
//                               </p>
//                             </div>
//                             <div className="flex items-center gap-3">
//                               <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(tx.status)}`}>
//                                 {tx.status}
//                               </span>
//                               <span className="font-bold text-[#7CB7C5]">
//                                 Rp {tx.total_amount?.toLocaleString()}
//                               </span>
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     )}
//                   </CardContent>
//                 </Card>
//               </motion.div>
//             )}
//           </AnimatePresence>

//           {/* Error Display */}
//           <AnimatePresence>
//             {error && (
//               <motion.div
//                 initial={{ opacity: 0, y: -10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: -10 }}
//                 className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2"
//               >
//                 <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
//                 <p className="text-sm text-red-700">{error}</p>
//               </motion.div>
//             )}
//           </AnimatePresence>

//           <form onSubmit={handlePayment}>
//             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//               {/* LEFT SIDE - Form Input */}
//               <div className="lg:col-span-2 space-y-6">
//                 {/* Delivery Method */}
//                 <Card>
//                   <CardHeader>
//                     <CardTitle className="flex items-center gap-2">
//                       <Truck className="w-5 h-5 text-[#7CB7C5]" />
//                       Delivery Method
//                     </CardTitle>
//                   </CardHeader>
//                   <CardContent>
//                     <RadioGroup value={deliveryMethod} onValueChange={(val: any) => setDeliveryMethod(val)}>
//                       <div className="flex items-center space-x-3 p-4 border rounded-lg mb-2 hover:bg-slate-50 transition">
//                         <RadioGroupItem value="delivery" id="delivery" />
//                         <Label htmlFor="delivery" className="flex items-center gap-2 cursor-pointer flex-1">
//                           <Truck className="w-5 h-5 text-[#7CB7C5]" /> 
//                           <span>Home Delivery (2-3 days)</span>
//                           <span className="ml-auto font-bold text-[#7CB7C5]">Rp 15,000</span>
//                         </Label>
//                       </div>
//                       <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-slate-50 transition">
//                         <RadioGroupItem value="pickup" id="pickup" />
//                         <Label htmlFor="pickup" className="flex items-center gap-2 cursor-pointer flex-1">
//                           <Store className="w-5 h-5 text-[#7CB7C5]" /> 
//                           <span>Pharmacy Pickup (Same day)</span>
//                           <span className="ml-auto font-bold text-[#7CB7C5]">Rp 5,000</span>
//                         </Label>
//                       </div>
//                     </RadioGroup>
//                   </CardContent>
//                 </Card>

//                 {/* Payment Method Selection */}
//                 <Card>
//                   <CardHeader>
//                     <CardTitle className="flex items-center gap-2">
//                       <CreditCard className="w-5 h-5 text-[#7CB7C5]" />
//                       Payment Method
//                     </CardTitle>
//                   </CardHeader>
//                   <CardContent>
//                     <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
//                       {paymentMethods.map(method => (
//                         <div key={method.id} className="flex items-center space-x-3 p-4 border rounded-lg mb-2 hover:bg-slate-50 transition">
//                           <RadioGroupItem value={method.id} id={method.id} />
//                           <Label htmlFor={method.id} className="flex items-center gap-3 cursor-pointer flex-1">
//                             <method.icon className="w-5 h-5 text-[#7CB7C5]" />
//                             <span>{method.name}</span>
//                           </Label>
//                         </div>
//                       ))}
//                     </RadioGroup>
//                   </CardContent>
//                 </Card>

//                 {/* Credit Card Form */}
//                 {paymentMethod === 'credit-card' && (
//                   <motion.div
//                     initial={{ opacity: 0, height: 0 }}
//                     animate={{ opacity: 1, height: 'auto' }}
//                     exit={{ opacity: 0, height: 0 }}
//                   >
//                     <Card>
//                       <CardHeader>
//                         <CardTitle className="flex items-center gap-2">
//                           <CreditCard className="w-5 h-5 text-[#7CB7C5]" />
//                           Card Details
//                         </CardTitle>
//                       </CardHeader>
//                       <CardContent className="space-y-4">
//                         <div>
//                           <Label htmlFor="number">Card Number</Label>
//                           <Input 
//                             id="number" 
//                             placeholder="1234 5678 9012 3456" 
//                             value={cardInfo.number} 
//                             onChange={handleCardInputChange} 
//                             maxLength={19} 
//                             required 
//                           />
//                         </div>
//                         <div className="grid grid-cols-2 gap-4">
//                           <div>
//                             <Label htmlFor="expiry">Expiry Date</Label>
//                             <Input 
//                               id="expiry" 
//                               placeholder="MM/YY" 
//                               value={cardInfo.expiry} 
//                               onChange={handleCardInputChange} 
//                               maxLength={5} 
//                               required 
//                             />
//                           </div>
//                           <div>
//                             <Label htmlFor="cvv">CVV</Label>
//                             <Input 
//                               id="cvv" 
//                               placeholder="123" 
//                               type="password" 
//                               value={cardInfo.cvv} 
//                               onChange={handleCardInputChange} 
//                               maxLength={3} 
//                               required 
//                             />
//                           </div>
//                         </div>
//                         <div>
//                           <Label htmlFor="name">Cardholder Name</Label>
//                           <Input 
//                             id="name" 
//                             placeholder="John Doe" 
//                             value={cardInfo.name} 
//                             onChange={handleCardInputChange} 
//                             required 
//                           />
//                         </div>
//                       </CardContent>
//                     </Card>
//                   </motion.div>
//                 )}

//                 {/* E-Wallet */}
//                 {paymentMethod === 'e-wallet' && (
//                   <motion.div
//                     initial={{ opacity: 0, height: 0 }}
//                     animate={{ opacity: 1, height: 'auto' }}
//                     exit={{ opacity: 0, height: 0 }}
//                   >
//                     <Card>
//                       <CardContent className="p-6">
//                         <p className="text-gray-600 mb-4">Select your e-wallet provider:</p>
//                         <div className="grid grid-cols-3 gap-3">
//                           {['GoPay', 'OVO', 'Dana'].map(wallet => (
//                             <Button 
//                               key={wallet} 
//                               type="button" 
//                               variant={selectedEwallet === wallet ? 'default' : 'outline'}
//                               onClick={() => setSelectedEwallet(wallet)}
//                               className={selectedEwallet === wallet ? 'bg-[#7CB7C5] hover:bg-[#6AA6B4]' : ''}
//                             >
//                               {wallet}
//                             </Button>
//                           ))}
//                         </div>
//                         {fakeAccount && (
//                           <div className="mt-4 p-3 bg-gray-50 rounded-lg">
//                             <p className="text-sm font-semibold">Payment Details:</p>
//                             <p className="text-sm">Provider: {fakeAccount.provider}</p>
//                             <p className="text-sm">Account: {fakeAccount.number}</p>
//                           </div>
//                         )}
//                       </CardContent>
//                     </Card>
//                   </motion.div>
//                 )}

//                 {/* Bank Transfer */}
//                 {paymentMethod === 'bank-transfer' && (
//                   <motion.div
//                     initial={{ opacity: 0, height: 0 }}
//                     animate={{ opacity: 1, height: 'auto' }}
//                     exit={{ opacity: 0, height: 0 }}
//                   >
//                     <Card>
//                       <CardContent className="p-6">
//                         <p className="text-gray-600 mb-4">Transfer to:</p>
//                         {fakeAccount && (
//                           <div className="space-y-2 bg-gray-50 p-4 rounded-lg">
//                             <p><strong>Bank:</strong> {fakeAccount.bank}</p>
//                             <p><strong>Account Number:</strong> {fakeAccount.accountNumber}</p>
//                             <p><strong>Account Name:</strong> {fakeAccount.name}</p>
//                             <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-700">
//                               ⚠️ Please include your order ID in the transfer description
//                             </div>
//                           </div>
//                         )}
//                       </CardContent>
//                     </Card>
//                   </motion.div>
//                 )}

//                 {/* Cash */}
//                 {paymentMethod === 'cash' && (
//                   <motion.div
//                     initial={{ opacity: 0, height: 0 }}
//                     animate={{ opacity: 1, height: 'auto' }}
//                     exit={{ opacity: 0, height: 0 }}
//                   >
//                     <Card>
//                       <CardContent className="p-6">
//                         <div className="flex items-center gap-3 text-gray-600">
//                           <Banknote className="w-6 h-6 text-[#7CB7C5]" />
//                           <p>You will pay in cash upon {deliveryMethod === 'delivery' ? 'delivery' : 'pickup'}.</p>
//                         </div>
//                       </CardContent>
//                     </Card>
//                   </motion.div>
//                 )}
//               </div>

//               {/* RIGHT SIDE - Order Summary */}
//               <div className="space-y-6">
//                 <Card>
//                   <CardHeader>
//                     <CardTitle className="flex items-center gap-2">
//                       <Shield className="w-5 h-5 text-[#7CB7C5]" />
//                       Order Summary
//                     </CardTitle>
//                   </CardHeader>
//                   <CardContent className="space-y-3">
//                     <div className="flex justify-between text-gray-600">
//                       <span>Subtotal</span>
//                       <span>Rp {cartTotal.toLocaleString()}</span>
//                     </div>
//                     <div className="flex justify-between text-gray-600">
//                       <span>Tax (10%)</span>
//                       <span>Rp {tax.toLocaleString()}</span>
//                     </div>
//                     <div className="flex justify-between text-gray-600">
//                       <span>Delivery Fee</span>
//                       <span>Rp {deliveryFee.toLocaleString()}</span>
//                     </div>
//                     <div className="flex justify-between text-gray-600 text-sm">
//                       <span>Payment Method</span>
//                       <span className="font-medium">{getPaymentMethodDisplay()}</span>
//                     </div>
//                     <div className="bg-yellow-50 p-3 rounded-lg flex items-center gap-3 text-yellow-700 border border-yellow-100">
//                       <Coins className="w-5 h-5 flex-shrink-0" />
//                       <div>
//                         <p className="text-xs font-bold uppercase">Reward Points</p>
//                         <p className="text-sm">You will earn <b>{earnedPoints}</b> points</p>
//                       </div>
//                     </div>
//                     <div className="border-t pt-3">
//                       <div className="flex justify-between text-lg font-bold">
//                         <span>Total</span>
//                         <span className="text-[#7CB7C5]">Rp {totalWithTax.toLocaleString()}</span>
//                       </div>
//                     </div>

//                     <Button 
//                       type="submit" 
//                       disabled={isProcessing} 
//                       className="w-full bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white font-bold h-12"
//                     >
//                       {isProcessing ? (
//                         <>
//                           <Loader2 className="w-5 h-5 mr-2 animate-spin" />
//                           Processing...
//                         </>
//                       ) : (
//                         <>
//                           <Lock className="w-4 h-4 mr-2" />
//                           Pay Now
//                         </>
//                       )}
//                     </Button>
//                     <Button 
//                       type="button" 
//                       variant="outline" 
//                       onClick={() => navigate('/cart')} 
//                       className="w-full"
//                       disabled={isProcessing}
//                     >
//                       Back to Cart
//                     </Button>

//                     {/* Payment Status */}
//                     {paymentStatus === 'success' && (
//                       <motion.div
//                         initial={{ opacity: 0, scale: 0.9 }}
//                         animate={{ opacity: 1, scale: 1 }}
//                         className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700"
//                       >
//                         <CheckCircle2 className="w-5 h-5" />
//                         <span className="text-sm font-medium">Payment successful! Redirecting...</span>
//                       </motion.div>
//                     )}

//                     {paymentStatus === 'failed' && (
//                       <motion.div
//                         initial={{ opacity: 0, scale: 0.9 }}
//                         animate={{ opacity: 1, scale: 1 }}
//                         className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700"
//                       >
//                         <AlertCircle className="w-5 h-5" />
//                         <span className="text-sm font-medium">Payment failed. Please try again.</span>
//                       </motion.div>
//                     )}
//                   </CardContent>
//                 </Card>

//                 {/* Security Badge */}
//                 <div className="flex items-center justify-center gap-4 text-xs text-gray-400 p-4 bg-gray-50 rounded-xl">
//                   <span className="flex items-center gap-1">
//                     <Lock className="w-3 h-3" /> Secure
//                   </span>
//                   <span className="w-px h-4 bg-gray-300" />
//                   <span className="flex items-center gap-1">
//                     <Shield className="w-3 h-3" /> Encrypted
//                   </span>
//                   <span className="w-px h-4 bg-gray-300" />
//                   <span className="flex items-center gap-1">
//                     <CheckCircle2 className="w-3 h-3" /> Verified
//                   </span>
//                 </div>

//                 {/* Credit Card Preview */}
//                 {paymentMethod === 'credit-card' && (
//                   <Card className="bg-gradient-to-br from-slate-800 to-slate-900 text-white border-none shadow-xl overflow-hidden relative">
//                     <div className="absolute top-0 right-0 p-6 opacity-20">
//                       <CreditCard size={100} />
//                     </div>
//                     <CardContent className="p-6 relative z-10">
//                       <div className="flex justify-between items-start mb-12">
//                         <Cpu className="w-10 h-10 text-yellow-500/80" />
//                         <div className="italic font-bold text-xl opacity-80 underline">VISA</div>
//                       </div>
//                       <div className="space-y-6">
//                         <div className="text-xl tracking-[0.25em] font-mono drop-shadow-md">
//                           {cardInfo.number || '•••• •••• •••• ••••'}
//                         </div>
//                         <div className="flex justify-between items-end">
//                           <div className="space-y-1">
//                             <p className="text-[10px] uppercase tracking-wider opacity-50">Card Holder</p>
//                             <p className="font-medium tracking-wide truncate max-w-[150px]">
//                               {cardInfo.name.toUpperCase() || 'YOUR NAME'}
//                             </p>
//                           </div>
//                           <div className="space-y-1 text-right">
//                             <p className="text-[10px] uppercase tracking-wider opacity-50">Expires</p>
//                             <p className="font-medium tracking-tighter">{cardInfo.expiry || 'MM/YY'}</p>
//                           </div>
//                         </div>
//                       </div>
//                     </CardContent>
//                   </Card>
//                 )}
//               </div>
//             </div>
//           </form>
//         </motion.div>
//       </div>
//     </div>
//   );
// }