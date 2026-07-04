import { Outlet } from 'react-router';
import Header from '../components/Header';
import Footer from '../components/Footer';
import EmergencyButton from '../components/EmergencyButton';

export default function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <EmergencyButton />
    </div>
  );
}
