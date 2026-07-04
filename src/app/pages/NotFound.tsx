import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Home, ArrowLeft, Search } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gradient-to-b from-[#f0f9ff] to-white px-4">
      <div className="text-center max-w-md">
        {/* 404 Visual */}
        <div className="relative mb-8">
          <div className="text-[160px] font-black text-gray-100 leading-none select-none">404</div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 bg-[#7CB7C5]/10 rounded-full flex items-center justify-center">
              <Search className="w-10 h-10 text-[#7CB7C5]" />
            </div>
          </div>
        </div>

        <h1 className="text-2xl font-black text-gray-800 mb-3">Page Not Found</h1>
        <p className="text-gray-500 mb-8 leading-relaxed">
          The page you're looking for doesn't exist or has been moved.
          Let's get you back on track!
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            className="gap-2 border-[#7CB7C5] text-[#7CB7C5] hover:bg-[#7CB7C5] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </Button>
          <Button
            onClick={() => navigate('/')}
            className="gap-2 bg-[#7CB7C5] hover:bg-[#6AA6B4]"
          >
            <Home className="w-4 h-4" /> Go to Homepage
          </Button>
        </div>

        {/* Quick links */}
        <div className="mt-10 pt-6 border-t border-gray-100">
          <p className="text-xs text-gray-400 mb-3 uppercase tracking-wider">Maybe you were looking for</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {[
              { label: 'Appointments', to: '/appointments' },
              { label: 'Doctors', to: '/doctors' },
              { label: 'Services', to: '/services' },
              { label: 'Dashboard', to: '/dashboard' },
            ].map(link => (
              <button
                key={link.to}
                onClick={() => navigate(link.to)}
                className="text-xs px-3 py-1.5 bg-gray-100 hover:bg-[#7CB7C5]/10 hover:text-[#7CB7C5] rounded-full text-gray-600 transition"
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
