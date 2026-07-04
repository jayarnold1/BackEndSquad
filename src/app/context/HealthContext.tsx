import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from './AuthContext';

export type HealthRecord = {
  id: number;
  date: string;
  type: string;
  bloodPressure: string;
  heartRate: string;
  temperature: string;
  bloodSugar: string;
  weight: string;
  height: string;
  symptoms: string;
  notes: string;
};

type HealthContextType = {
  records: HealthRecord[];
  addRecord: (record: HealthRecord) => void;
  clearRecords: () => void; // opsional
};

const HealthContext = createContext<HealthContextType | undefined>(undefined);

export function HealthProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [records, setRecords] = useState<HealthRecord[]>([]);

  // Fungsi untuk mendapatkan key localStorage berdasarkan user
  const getStorageKey = () => {
    if (user?.id) return `healthRecords_${user.id}`;
    if (user?.email) return `healthRecords_${user.email}`;
    return 'healthRecords_guest';
  };

  // Load data saat user berubah (login, logout, refresh)
  useEffect(() => {
    if (!user) {
      // Jika tidak ada user, bisa kosongkan atau load guest
      const guestKey = 'healthRecords_guest';
      const saved = localStorage.getItem(guestKey);
      if (saved) {
        setRecords(JSON.parse(saved));
      } else {
        setRecords([]);
      }
      return;
    }

    const key = getStorageKey();
    const saved = localStorage.getItem(key);
    if (saved) {
      setRecords(JSON.parse(saved));
    } else {
      // Coba migrasi dari data lama (global) jika ada, untuk user pertama kali
      const oldGlobal = localStorage.getItem('healthRecords');
      if (oldGlobal && !localStorage.getItem(key)) {
        const oldRecords = JSON.parse(oldGlobal);
        if (Array.isArray(oldRecords) && oldRecords.length > 0) {
          setRecords(oldRecords);
          localStorage.setItem(key, JSON.stringify(oldRecords));
          // Hapus data global lama agar tidak double
          localStorage.removeItem('healthRecords');
        } else {
          setRecords([]);
        }
      } else {
        setRecords([]);
      }
    }
  }, [user]); // reload setiap user berubah

  // Simpan ke localStorage setiap kali records berubah, hanya jika user sudah terdeteksi
  useEffect(() => {
    if (user) {
      const key = getStorageKey();
      localStorage.setItem(key, JSON.stringify(records));
    } else {
      // Jika guest, simpan ke guest key
      localStorage.setItem('healthRecords_guest', JSON.stringify(records));
    }
  }, [records, user]);

  const addRecord = (record: HealthRecord) => {
    setRecords(prev => [record, ...prev]);
  };

  const clearRecords = () => {
    setRecords([]);
  };

  return (
    <HealthContext.Provider value={{ records, addRecord, clearRecords }}>
      {children}
    </HealthContext.Provider>
  );
}

export function useHealth() {
  const context = useContext(HealthContext);
  if (!context) throw new Error('useHealth must be used inside HealthProvider');
  return context;
}