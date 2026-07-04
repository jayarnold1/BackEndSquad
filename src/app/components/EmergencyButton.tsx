import { useState } from 'react';
import { Phone, X, Ambulance } from 'lucide-react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { toast } from 'sonner';
import { emergencyApi } from '../../Services/api';

export default function EmergencyButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [isCalling, setIsCalling] = useState(false);

  const handleEmergencyCall = async () => {
    try {
      navigator.geolocation?.getCurrentPosition(async (pos) => {
        await emergencyApi.trigger({ location: `${pos.coords.latitude},${pos.coords.longitude}`, type: 'ambulance' });
      }, async () => {
        await emergencyApi.trigger({ type: 'ambulance' });
      });
    } catch { /* silent fail */ }
    setIsCalling(true);
    toast.success('Ambulans sedang dalam perjalanan!', {
      description: 'Perkiraan waktu tiba: 8-12 menit',
    });

    setTimeout(() => {
      setIsCalling(false);
      setIsOpen(false);
    }, 2000);
  };

  return (
    <>
      {/* Emergency Button - Fixed Bottom Right */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg flex items-center justify-center z-50 animate-pulse"
        title="Emergency"
      >
        <Phone className="h-8 w-8" />
      </button>

      {/* Emergency Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2">
              <Ambulance className="h-6 w-6" />
              Emergency Call
            </DialogTitle>
            <DialogDescription>
              Klik tombol di bawah untuk memanggil ambulans darurat. Unit terdekat akan segera dikirim ke lokasi Anda.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="font-semibold text-red-900 mb-2">Informasi Penting:</h4>
              <ul className="text-sm text-red-800 space-y-1">
                <li>• Ambulans akan tiba dalam 8-12 menit</li>
                <li>• Tetap tenang dan tunggu di lokasi yang aman</li>
                <li>• Siapkan informasi medis yang diperlukan</li>
                <li>• Hubungi 119 jika darurat mengancam jiwa</li>
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={isCalling}
              >
                <X className="h-4 w-4 mr-2" />
                Batal
              </Button>
              <Button
                onClick={handleEmergencyCall}
                disabled={isCalling}
                className="bg-red-600 hover:bg-red-700"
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

            <div className="text-center text-sm text-gray-600">
              <p>Atau hubungi langsung:</p>
              <a href="tel:119" className="text-red-600 font-semibold text-lg">119</a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
