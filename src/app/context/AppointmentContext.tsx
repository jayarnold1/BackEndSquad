import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorImage?: string;
  date: Date;
  time: string;
  department: string;
  reason: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  cardNumber?: string;
  location: string;
  notes?: string;
}

interface AppointmentContextType {
  appointments: Appointment[];
  addAppointment: (appointment: Omit<Appointment, 'id' | 'cardNumber'>) => string;
  cancelAppointment: (id: string) => void;
  deleteAppointment: (id: string) => void;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  getAppointment: (id: string) => Appointment | undefined;
}

const AppointmentContext = createContext<AppointmentContextType | undefined>(undefined);

export const useAppointments = () => {
  const context = useContext(AppointmentContext);
  if (!context) {
    throw new Error('useAppointments must be used within AppointmentProvider');
  }
  return context;
};

const STORAGE_KEY = 'appointments_data';

export const AppointmentProvider = ({ children }: { children: ReactNode }) => {
  // Inisialisasi dari localStorage
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Kembalikan Date object
        return parsed.map((apt: any) => ({
          ...apt,
          date: new Date(apt.date),
        }));
      } catch (e) {
        console.error('Gagal parse localStorage', e);
      }
    }
    // Data default jika kosong
    return [
      {
        id: 'apt-001',
        doctorId: 'doc-001',
        doctorName: 'Dr. Sarah Johnson',
        doctorSpecialty: 'Cardiology',
        date: new Date('2026-04-25'),
        time: '10:00 AM',
        department: 'Cardiology',
        reason: 'Regular checkup',
        status: 'confirmed',
        cardNumber: 'APT-2026-001',
        location: 'Building A, Floor 3, Room 301',
      },
    ];
  });

  // Simpan ke localStorage setiap ada perubahan
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
  }, [appointments]);

  const addAppointment = (appointment: Omit<Appointment, 'id' | 'cardNumber'>) => {
    const id = `apt-${Date.now()}`;
    const cardNumber = `APT-${new Date().getFullYear()}-${String(appointments.length + 1).padStart(3, '0')}`;
    const newAppointment: Appointment = {
      ...appointment,
      id,
      cardNumber,
      status: 'pending',
    };
    setAppointments(prev => [...prev, newAppointment]);
    return id;
  };

  const cancelAppointment = (id: string) => {
    setAppointments(prev =>
      prev.map(apt => (apt.id === id ? { ...apt, status: 'cancelled' as const } : apt))
    );
  };

  const deleteAppointment = (id: string) => {
    setAppointments(prev => prev.filter(apt => apt.id !== id));
  };

  const updateAppointmentStatus = (id: string, status: Appointment['status']) => {
    setAppointments(prev =>
      prev.map(apt => (apt.id === id ? { ...apt, status } : apt))
    );
  };

  const getAppointment = (id: string) => {
    return appointments.find(apt => apt.id === id);
  };

  return (
    <AppointmentContext.Provider
      value={{
        appointments,
        addAppointment,
        cancelAppointment,
        deleteAppointment,
        updateAppointmentStatus,
        getAppointment,
      }}
    >
      {children}
    </AppointmentContext.Provider>
  );
};