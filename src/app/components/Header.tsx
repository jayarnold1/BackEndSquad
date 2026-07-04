import { Link, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import {
  ShoppingCart, Bell, User, LogOut, Search, Check, BellRing,
  Menu, X, Home, Stethoscope, Package, Info, HelpCircle,
  CloudSun, LayoutDashboard, FileText, Calendar, Star,
  Activity, Users, Heart, ShieldAlert, MessageSquare,
  // 👈 Tambahan icon untuk admin
  BarChart, Box, CalendarCheck, Lightbulb, BellPlus, MessageCircle
} from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from './ui/dropdown-menu';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { ScrollArea } from './ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger, SheetClose } from './ui/sheet';

type Notification = {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'admin';
  read: boolean;
  timestamp: string;
  link?: string;
};

// 👉 Navigasi publik (user biasa)
const mainNavLinks = [
  { to: '/', label: 'nav.home', icon: Home },
  { to: '/services', label: 'nav.services', icon: Stethoscope },
  { to: '/products', label: 'nav.products', icon: Package },
  { to: '/bmkg', label: 'Cuaca', icon: CloudSun },
  { to: '/community', label: 'Community', icon: CloudSun },
  { to: '/about', label: 'nav.about', icon: Info },
  { to: '/faq', label: 'nav.faq', icon: HelpCircle },
];

// 👉 Navigasi admin (hanya untuk role admin)
const adminNavLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/inventory', label: 'Inventory', icon: Box },
  { to: '/admin/doctor-schedule', label: 'Doctor Schedule', icon: CalendarCheck },
  { to: '/admin/tips', label: 'Health Tips', icon: Lightbulb },
  { to: '/admin/communities', label: 'Communities', icon: Users },
  { to: '/admin/send-notification', label: 'Send Notification', icon: BellPlus },
];

// 👉 Navigasi user (akun pribadi) - tetap
const userNavLinks = [
  { to: '/dashboard', label: 'dashboard', icon: LayoutDashboard },
  { to: '/health-records', label: 'health.records', icon: FileText },
  { to: '/appointments', label: 'appointments', icon: Calendar },
  { to: '/lab-results', label: 'Lab Results', icon: Activity },
  { to: '/community', label: 'Community', icon: Users },
  { to: '/blood-donation', label: 'Blood Donation', icon: Heart },
  { to: '/points', label: 'points', icon: Star },
  { to: '/activity-logs', label: 'activity.logs', icon: Activity },
  { to: '/referral', label: 'Referral', icon: MessageSquare },
  { to: '/emergency', label: 'Emergency', icon: ShieldAlert },
];

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  // 👉 Tentukan navigasi yang akan ditampilkan berdasarkan role
  const isAdmin = isAuthenticated && user?.role === 'admin';
  const navLinks = isAdmin ? adminNavLinks : mainNavLinks;

  useEffect(() => {
    if (!user?.id) return;
    const key = `notifications_${user.id}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      const data = JSON.parse(stored);
      setNotifications(data);
      setUnreadCount(data.filter((n: Notification) => !n.read).length);
    } else {
      const defaultNotif: Notification = {
        id: Date.now().toString(),
        title: 'Welcome to Medicare!',
        message: 'Thank you for joining. Explore our services.',
        type: 'success',
        read: false,
        timestamp: new Date().toISOString(),
        link: '/services',
      };
      setNotifications([defaultNotif]);
      setUnreadCount(1);
      localStorage.setItem(key, JSON.stringify([defaultNotif]));
    }
  }, [user]);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/auth/login');
    toast.success('Logged out successfully');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      toast.error('Please enter a search term');
      return;
    }
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  const markAsRead = (id: string) => {
    if (!user?.id) return;
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    setNotifications(updated);
    setUnreadCount(updated.filter(n => !n.read).length);
    localStorage.setItem(`notifications_${user.id}`, JSON.stringify(updated));
  };

  const markAllAsRead = () => {
    if (!user?.id) return;
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    setUnreadCount(0);
    localStorage.setItem(`notifications_${user.id}`, JSON.stringify(updated));
  };

  const clearAllNotifications = () => {
    if (!user?.id) return;
    setNotifications([]);
    setUnreadCount(0);
    localStorage.setItem(`notifications_${user.id}`, JSON.stringify([]));
  };

  const handleNotificationClick = (notif: Notification) => {
    if (!notif.read) markAsRead(notif.id);
    if (notif.link) navigate(notif.link);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'success': return <Check className="w-4 h-4 text-green-500" />;
      case 'warning': return <BellRing className="w-4 h-4 text-yellow-500" />;
      case 'admin': return <ShieldAlert className="w-4 h-4 text-purple-500" />;
      default: return <Bell className="w-4 h-4 text-blue-500" />;
    }
  };

  const isActive = (to: string) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  return (
    <>
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link to={isAdmin ? '/admin/dashboard' : '/'} className="flex items-center gap-2 flex-shrink-0">
              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xl font-bold">+</span>
              </div>
              <span className="font-bold text-xl text-gray-800">MEDICARE</span>
              {isAdmin && (
                <span className="ml-2 text-[10px] font-semibold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full uppercase">
                  Admin
                </span>
              )}
            </Link>

            {/* Desktop Nav - dinamis berdasarkan role */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive(link.to)
                      ? 'bg-[#7CB7C5]/10 text-[#7CB7C5]'
                      : 'text-gray-600 hover:text-[#7CB7C5] hover:bg-gray-50'
                  }`}
                >
                  {isAdmin ? link.label : t(link.label)}
                </Link>
              ))}
            </nav>

            {/* Right Side Actions */}
            <div className="flex items-center gap-1 md:gap-2">
              {/* Language */}
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'id')}
                className="hidden sm:block px-2 py-1 text-xs rounded border border-gray-300 bg-white"
              >
                <option value="en">EN</option>
                <option value="id">ID</option>
              </select>

              {/* Search */}
              <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(true)} className="text-gray-600">
                <Search className="h-5 w-5" />
              </Button>

              {/* Notifications */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative text-gray-600">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 h-4 w-4 flex items-center justify-center p-0 text-[10px] bg-red-500 text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </Badge>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="end">
                  <div className="flex justify-between items-center p-3 border-b">
                    <h4 className="font-semibold text-sm">Notifications</h4>
                    <div className="flex gap-1">
                      {unreadCount > 0 && (
                        <Button variant="ghost" size="sm" onClick={markAllAsRead} className="text-[10px] h-7 text-[#7CB7C5]">
                          Mark all read
                        </Button>
                      )}
                      {notifications.length > 0 && (
                        <Button variant="ghost" size="sm" onClick={clearAllNotifications} className="text-[10px] h-7 text-red-400">
                          Clear
                        </Button>
                      )}
                    </div>
                  </div>
                  <ScrollArea className="max-h-[350px]">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-gray-400 text-sm">
                        <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                        No notifications
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-3 border-b hover:bg-gray-50 cursor-pointer transition ${!notif.read ? 'bg-blue-50/40' : ''}`}
                          onClick={() => handleNotificationClick(notif)}
                        >
                          <div className="flex items-start gap-2">
                            {getNotifIcon(notif.type)}
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between gap-2">
                                <p className="text-xs font-semibold truncate">{notif.title}</p>
                                <span className="text-[10px] text-gray-400 whitespace-nowrap flex-shrink-0">
                                  {formatTime(notif.timestamp)}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{notif.message}</p>
                            </div>
                            {!notif.read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1 flex-shrink-0" />}
                          </div>
                        </div>
                      ))
                    )}
                  </ScrollArea>
                </PopoverContent>
              </Popover>

              {/* Cart */}
              <Button variant="ghost" size="icon" className="relative text-gray-600" onClick={() => navigate('/cart')}>
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 w-4 flex items-center justify-center p-0 text-[10px]">
                    {itemCount}
                  </Badge>
                )}
              </Button>

              {/* User Menu (Desktop) */}
              <div className="hidden md:block">
                {isAuthenticated && user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="gap-2 text-gray-700">
                        <div className="w-7 h-7 bg-[#7CB7C5] rounded-full flex items-center justify-center text-white text-xs font-bold">
                          {user.fullName?.charAt(0) || 'U'}
                        </div>
                        <span className="hidden lg:inline text-sm font-medium max-w-[100px] truncate">
                          {user.fullName?.split(' ')[0]}
                        </span>
                        {isAdmin && (
                          <span className="hidden lg:inline text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full">
                            Admin
                          </span>
                        )}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-60">
                      <div className="px-3 py-2 border-b">
                        <p className="font-semibold text-sm">{user.fullName}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                        <p className="text-xs text-[#7CB7C5] font-medium mt-1">⭐ {user.points || 0} points</p>
                        {isAdmin && (
                          <p className="text-xs text-purple-600 font-medium mt-0.5">🔒 Admin Access</p>
                        )}
                      </div>
                      {/* Tampilkan userNavLinks untuk semua user, tapi admin juga tetap bisa mengakses fitur pribadi */}
                      {userNavLinks.slice(0, 5).map(link => (
                        <DropdownMenuItem key={link.to} onClick={() => navigate(link.to)} className="gap-2">
                          <link.icon className="w-4 h-4 text-gray-400" />
                          {link.to === '/points' ? `${t(link.label)} (${user.points} pts)` : t(link.label)}
                        </DropdownMenuItem>
                      ))}
                      {/* Admin panel link sudah ada di nav utama, tapi tetap tampilkan di dropdown sebagai shortcut */}
                      {isAdmin && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => navigate('/admin/dashboard')} className="gap-2 text-purple-600">
                            <ShieldAlert className="w-4 h-4" /> Admin Dashboard
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout} className="text-red-600 gap-2">
                        <LogOut className="h-4 w-4" /> {t('auth.logout')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => navigate('/auth/login')} className="text-gray-700">
                      {t('auth.login')}
                    </Button>
                    <Button size="sm" onClick={() => navigate('/auth/register')} className="bg-[#7CB7C5] hover:bg-[#6AA6B4]">
                      {t('auth.register')}
                    </Button>
                  </div>
                )}
              </div>

              {/* Mobile Menu Trigger */}
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden text-gray-700">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[300px] p-0">
                  <div className="flex flex-col h-full">
                    {/* Mobile Header */}
                    <div className="flex items-center justify-between p-4 border-b bg-[#7CB7C5]/5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-red-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-bold">+</span>
                        </div>
                        <span className="font-bold text-gray-800">MEDICARE</span>
                        {isAdmin && (
                          <span className="text-[10px] font-bold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                            Admin
                          </span>
                        )}
                      </div>
                      <SheetClose asChild>
                        <Button variant="ghost" size="icon">
                          <X className="h-5 w-5" />
                        </Button>
                      </SheetClose>
                    </div>

                    {/* User Info (Mobile) */}
                    {isAuthenticated && user && (
                      <div className="px-4 py-3 border-b bg-[#7CB7C5]/5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#7CB7C5] rounded-full flex items-center justify-center text-white font-bold">
                            {user.fullName?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{user.fullName}</p>
                            <p className="text-xs text-gray-500">⭐ {user.points || 0} points</p>
                            {isAdmin && <p className="text-xs text-purple-600">Admin</p>}
                          </div>
                        </div>
                      </div>
                    )}

                    <ScrollArea className="flex-1">
                      {/* Language Selector */}
                      <div className="px-4 py-3 border-b">
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value as 'en' | 'id')}
                          className="w-full px-3 py-2 text-sm rounded border border-gray-300"
                        >
                          <option value="en">English</option>
                          <option value="id">Bahasa Indonesia</option>
                        </select>
                      </div>

                      {/* Main Nav (Mobile) - dinamis berdasarkan role */}
                      <div className="p-2">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2 py-1">
                          {isAdmin ? 'Admin Menu' : 'Menu'}
                        </p>
                        {navLinks.map(link => (
                          <SheetClose asChild key={link.to}>
                            <Link
                              to={link.to}
                              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                                isActive(link.to)
                                  ? 'bg-[#7CB7C5]/10 text-[#7CB7C5] font-semibold'
                                  : 'text-gray-700 hover:bg-gray-100'
                              }`}
                            >
                              <link.icon className="w-4 h-4" />
                              {isAdmin ? link.label : t(link.label)}
                            </Link>
                          </SheetClose>
                        ))}
                      </div>

                      {/* User Nav (Mobile) - tetap untuk semua user */}
                      {isAuthenticated && (
                        <div className="p-2 border-t">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2 py-1">My Account</p>
                          {userNavLinks.map(link => (
                            <SheetClose asChild key={link.to}>
                              <Link
                                to={link.to}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                                  isActive(link.to)
                                    ? 'bg-[#7CB7C5]/10 text-[#7CB7C5] font-semibold'
                                    : 'text-gray-700 hover:bg-gray-100'
                                }`}
                              >
                                <link.icon className="w-4 h-4" />
                                {link.to === '/points' ? `Points (${user?.points || 0})` : t(link.label)}
                              </Link>
                            </SheetClose>
                          ))}
                          {/* Admin panel link tambahan di mobile */}
                          {isAdmin && (
                            <SheetClose asChild>
                              <Link
                                to="/admin/dashboard"
                                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-purple-600 hover:bg-purple-50 transition"
                              >
                                <ShieldAlert className="w-4 h-4" /> Admin Dashboard
                              </Link>
                            </SheetClose>
                          )}
                        </div>
                      )}
                    </ScrollArea>

                    {/* Mobile Footer */}
                    <div className="p-4 border-t">
                      {isAuthenticated ? (
                        <Button
                          variant="outline"
                          className="w-full text-red-600 border-red-200 hover:bg-red-50 gap-2"
                          onClick={handleLogout}
                        >
                          <LogOut className="w-4 h-4" /> {t('auth.logout')}
                        </Button>
                      ) : (
                        <div className="flex gap-2">
                          <SheetClose asChild>
                            <Button variant="outline" className="flex-1" onClick={() => navigate('/auth/login')}>
                              {t('auth.login')}
                            </Button>
                          </SheetClose>
                          <SheetClose asChild>
                            <Button className="flex-1 bg-[#7CB7C5] hover:bg-[#6AA6B4]" onClick={() => navigate('/auth/register')}>
                              {t('auth.register')}
                            </Button>
                          </SheetClose>
                        </div>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Search Dialog */}
      <Dialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Search Medicare</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSearch} className="flex items-center gap-2 mt-2">
            <Input
              type="text"
              placeholder="Search doctors, services, health articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              className="flex-1"
            />
            <Button type="submit" className="bg-[#7CB7C5] hover:bg-[#6AA6B4]">
              <Search className="h-4 w-4" />
            </Button>
          </form>
          <div className="flex flex-wrap gap-2 mt-3">
            {['Cardiology', 'Dokter Umum', 'Lab Results', 'Appointment'].map(s => (
              <button
                key={s}
                type="button"
                onClick={() => { setSearchQuery(s); }}
                className="text-xs px-3 py-1 bg-gray-100 hover:bg-[#7CB7C5]/10 rounded-full text-gray-600 transition"
              >
                {s}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}