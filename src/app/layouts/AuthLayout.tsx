import { Outlet } from 'react-router';
import { useLanguage } from '../context/LanguageContext';

export default function AuthLayout() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="min-h-screen flex bg-[#7CB7C5]">
      {/* Language Selector */}
      <div className="absolute top-4 right-4 z-10">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as 'en' | 'id')}
          className="px-3 py-1 rounded-md bg-white/90 text-gray-700 border border-gray-300"
        >
          <option value="en">English (US)</option>
          <option value="id">Bahasa Indonesia</option>
        </select>
      </div>

      {/* Left Side - Illustration */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-12">
        <div className="max-w-md">
          <div className="mb-8 flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white text-2xl">+</span>
            </div>
            <span className="text-white font-semibold text-xl">MEDICARE</span>
          </div>

          <h2 className="text-white text-3xl font-semibold mb-4">
            {t('authLayout.leftSide.title')}
          </h2>

          {/* Medical illustration */}
          <div className="mt-8 relative">
            <svg width="300" height="250" viewBox="0 0 300 250" className="mx-auto">
              {/* First Aid Box */}
              <rect x="80" y="100" width="140" height="100" fill="#E5E5E5" rx="5"/>
              <rect x="80" y="100" width="140" height="30" fill="#F5F5F5" rx="5"/>
              <rect x="140" y="60" width="20" height="60" fill="#D5D5D5" rx="3"/>

              {/* Red Cross */}
              <rect x="135" y="130" width="30" height="10" fill="#DC2626"/>
              <rect x="145" y="120" width="10" height="30" fill="#DC2626"/>

              {/* Medical items floating */}
              <circle cx="50" cy="80" fill="#FF6B9D" r="15"/>
              <ellipse cx="200" cy="60" rx="8" ry="20" fill="#6B9FFF" transform="rotate(-20 200 60)"/>
              <circle cx="240" cy="120" fill="#A78BFA" r="12"/>
              <rect x="30" y="140" width="25" height="35" fill="#60A5FA" rx="3"/>
            </svg>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}