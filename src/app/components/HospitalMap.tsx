import { Hospital } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';

declare global {
  interface Window {
    L: any;
  }
}

interface Hospital {
  id: string;
  name: string;
  address: string;
  phone: string;
  lat: number;
  lng: number;
}

// Data rumah sakit (Anda bisa tambah sendiri)
const hospitals: Hospital[] = [
  { id: 'rs1', name: 'Medicare Central Hospital', address: 'Jl. Terusan No. 4, Medan', phone: '+62 61 1234567', lat: 3.5952, lng: 98.6722 },
  { id: 'rs2', name: 'Medicare Branch A', address: 'Jl. Sudirman No. 10, Medan', phone: '+62 61 7654321', lat: 3.5898, lng: 98.6755 },
  { id: 'rs3', name: 'Medicare Branch B', address: 'Jl. Thamrin No. 25, Medan', phone: '+62 61 9876543', lat: 3.6005, lng: 98.6801 },
  { id: 'rs4', name: 'Medicare Heart Institute', address: 'Jl. Pemuda No. 8, Jakarta', phone: '+62 21 5551234', lat: -6.2088, lng: 106.8456 },
  { id: 'rs5', name: 'Medicare Children Hospital', address: 'Jl. Gatot Subroto No. 12, Surabaya', phone: '+62 31 7778888', lat: -7.2575, lng: 112.7521 },
];

interface HospitalMapProps {
  onSelectHospital: (hospital: Hospital) => void;
  onClose: () => void;
}

export default function HospitalMap({ onSelectHospital, onClose }: HospitalMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    // Load CSS Leaflet
    if (!document.querySelector('#leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const initMap = () => {
      if (!mapRef.current || mapInstanceRef.current) return;
      if (!window.L) {
        // Load script Leaflet jika belum ada
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => {
          createMap();
        };
        document.body.appendChild(script);
      } else {
        createMap();
      }
    };

    const createMap = () => {
      const L = window.L;
      const map = L.map(mapRef.current).setView([-2.5, 118], 5);
      mapInstanceRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      const hospitalIcon = L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/3733/3733132.png',
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -35],
      });

      const markers: any[] = [];
      hospitals.forEach((hospital) => {
        const marker = L.marker([hospital.lat, hospital.lng], { icon: hospitalIcon })
          .addTo(map)
          .bindPopup(`
            <div style="min-width: 200px;">
              <h4 style="margin: 0 0 5px;">${hospital.name}</h4>
              <p style="margin: 0 0 3px;"><strong>Alamat:</strong> ${hospital.address}</p>
              <p style="margin: 0 0 10px;"><strong>Telp:</strong> ${hospital.phone}</p>
              <button id="select-${hospital.id}" class="btn-map-outlet" style="background-color: #7CB7C5; border: none; padding: 5px 12px; border-radius: 8px; color: white; cursor: pointer;">View Hospital Outlet</button>
            </div>
          `);
        marker.on('popupopen', () => {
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
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
          <span className="font-semibold">Hospital Outlet Locations</span>
        </div>
        <button onClick={onClose} className="text-white hover:bg-white/20 rounded-full p-1">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div ref={mapRef} style={{ height: '500px', width: '100%' }} />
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
