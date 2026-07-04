import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Calendar } from '../../components/ui/calendar';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { adminApi, scheduleApi } from '../../../Services/api';

export default function DoctorScheduleCMS() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const doctors = [
    { id: 1, name: 'Dr. Sarah Johnson', specialty: 'Cardiology' },
    { id: 2, name: 'Dr. Michael Chen', specialty: 'Neurology' },
    { id: 3, name: 'Dr. Emily Davis', specialty: 'Pediatrics' },
  ];

  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'
  ];

  useEffect(() => {
    adminApi.getDoctorSchedules().then(res => {
      if (res.success && res.data?.length) {
        console.log('Schedules loaded from API', res.data);
      }
    }).catch(() => {});
  }, []);

  const [schedules, setSchedules] = useState<Record<string, Record<string, boolean>>>({});

  const toggleSlot = (doctorId: number, time: string) => {
    const key = `${doctorId}-${selectedDate.toDateString()}`;
    setSchedules(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [time]: !prev[key]?.[time]
      }
    }));
    toast.success('Schedule updated');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Doctor Schedule Management</h1>
        <p className="text-gray-600 mb-6">Manage doctor availability and time slots</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Select Date</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="rounded-md border"
              />
            </CardContent>
          </Card>

          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Schedule for {selectedDate.toDateString()}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {doctors.map(doctor => (
                    <div key={doctor.id}>
                      <h3 className="font-semibold mb-3">
                        {doctor.name} - {doctor.specialty}
                      </h3>
                      <div className="grid grid-cols-4 gap-2">
                        {timeSlots.map(time => {
                          const key = `${doctor.id}-${selectedDate.toDateString()}`;
                          const isAvailable = schedules[key]?.[time];
                          return (
                            <Button
                              key={time}
                              variant={isAvailable ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => toggleSlot(doctor.id, time)}
                              className={isAvailable ? 'bg-green-600 hover:bg-green-700' : ''}
                            >
                              {time}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
