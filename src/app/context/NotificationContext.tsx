import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'admin';
  read: boolean;
  timestamp: string;
  link?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'read' | 'timestamp'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  sendAdminNotification: (userId: string, title: string, message: string, link?: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within NotificationProvider');
  return context;
};

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const getStorageKey = () => `notifications_${user?.id || user?.email || 'guest'}`;

  // Load notifications saat user berubah
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    const stored = localStorage.getItem(getStorageKey());
    if (stored) {
      setNotifications(JSON.parse(stored));
    } else {
      // Notifikasi sambutan default
      const welcomeNotif: Notification = {
        id: Date.now().toString(),
        title: 'Welcome to Medicare!',
        message: 'Thank you for joining. Explore our services and book your first appointment.',
        type: 'success',
        read: false,
        timestamp: new Date().toISOString(),
        link: '/services',
      };
      setNotifications([welcomeNotif]);
      localStorage.setItem(getStorageKey(), JSON.stringify([welcomeNotif]));
    }
  }, [user]);

  // Simpan ke localStorage setiap ada perubahan
  useEffect(() => {
    if (user) {
      localStorage.setItem(getStorageKey(), JSON.stringify(notifications));
    }
  }, [notifications, user]);

  const addNotification = (notif: Omit<Notification, 'id' | 'read' | 'timestamp'>) => {
    const newNotif: Notification = {
      ...notif,
      id: Date.now().toString(),
      read: false,
      timestamp: new Date().toISOString(),
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    );
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const sendAdminNotification = (userId: string, title: string, message: string, link?: string) => {
    // Untuk menyederhanakan, admin notification akan ditambahkan ke user dengan userId tertentu
    // Karena kita menggunakan localStorage per user, kita perlu update storage user target
    if (!userId) return;
    const targetKey = `notifications_${userId}`;
    const existing = localStorage.getItem(targetKey);
    const currentNotifs = existing ? JSON.parse(existing) : [];
    const newNotif: Notification = {
      id: Date.now().toString(),
      title,
      message,
      type: 'admin',
      read: false,
      timestamp: new Date().toISOString(),
      link,
    };
    const updated = [newNotif, ...currentNotifs];
    localStorage.setItem(targetKey, JSON.stringify(updated));
    // Jika user aktif adalah target, update state
    if (user && (user.id === userId || user.email === userId)) {
      setNotifications(updated);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearAll,
        sendAdminNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};