// src/app/pages/Search.tsx
import { useLocation, useNavigate } from 'react-router';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Search as SearchIcon, User, Stethoscope, Heart, FileText, Calendar, Users, Activity } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAppointments } from '../context/AppointmentContext';

interface SearchResult {
  id: string;
  titleKey: string;      // key untuk judul (akan diterjemahkan)
  descriptionKey: string; // key untuk deskripsi
  categoryKey: string;    // kategori (akan diterjemahkan)
  link: string;
  icon: any;
  searchTerms: string[];  // kata kunci untuk pencarian (dalam berbagai bahasa)
}

export default function Search() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { appointments } = useAppointments();
  const query = new URLSearchParams(location.search).get('q') || '';
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Data statis dengan key terjemahan (mendukung Inggris & Indonesia)
  const doctors: SearchResult[] = [
    {
      id: 'doc-001',
      titleKey: 'doctor.sarah.title',
      descriptionKey: 'doctor.sarah.desc',
      categoryKey: 'doctor.category',
      link: '/doctors/doc-001',
      icon: User,
      searchTerms: ['sarah johnson', 'kardiologi', 'cardiology', 'dr sarah', 'jantung', 'heart']
    },
    {
      id: 'doc-002',
      titleKey: 'doctor.michael.title',
      descriptionKey: 'doctor.michael.desc',
      categoryKey: 'doctor.category',
      link: '/doctors/doc-002',
      icon: User,
      searchTerms: ['michael chen', 'neurologi', 'neurology', 'dr michael', 'saraf', 'nerve']
    },
    {
      id: 'doc-003',
      titleKey: 'doctor.emily.title',
      descriptionKey: 'doctor.emily.desc',
      categoryKey: 'doctor.category',
      link: '/doctors/doc-003',
      icon: User,
      searchTerms: ['emily davis', 'pediatri', 'pediatrics', 'dr emily', 'anak', 'child']
    },
    {
      id: 'doc-004',
      titleKey: 'doctor.james.title',
      descriptionKey: 'doctor.james.desc',
      categoryKey: 'doctor.category',
      link: '/doctors/doc-004',
      icon: User,
      searchTerms: ['james wilson', 'ortopedi', 'orthopedics', 'tulang', 'bone']
    },
  ];

  const services: SearchResult[] = [
    {
      id: 'service-appointment',
      titleKey: 'services.card.doctorAppointments.title',
      descriptionKey: 'services.card.doctorAppointments.desc',
      categoryKey: 'service.category',
      link: '/appointments',
      icon: Calendar,
      searchTerms: ['appointment', 'janji', 'doctor', 'dokter', 'booking', 'pesan']
    },
    {
      id: 'service-healthcheck',
      titleKey: 'services.card.healthCheck.title',
      descriptionKey: 'services.card.healthCheck.desc',
      categoryKey: 'service.category',
      link: '/health-check',
      icon: Heart,
      searchTerms: ['health check', 'cek kesehatan', 'medical checkup', 'pemeriksaan']
    },
    {
      id: 'service-virtual',
      titleKey: 'services.card.virtualConsultation.title',
      descriptionKey: 'services.card.virtualConsultation.desc',
      categoryKey: 'service.category',
      link: '/virtual-consultation',
      icon: Stethoscope,
      searchTerms: ['virtual consultation', 'konsultasi online', 'telemedisin', 'video call']
    },
    {
      id: 'service-lab',
      titleKey: 'services.card.labTests.title',
      descriptionKey: 'services.card.labTests.desc',
      categoryKey: 'service.category',
      link: '/lab-results',
      icon: Activity,
      searchTerms: ['lab test', 'laboratorium', 'hasil lab', 'blood test', 'tes darah']
    },
    {
      id: 'service-records',
      titleKey: 'services.card.digitalRecords.title',
      descriptionKey: 'services.card.digitalRecords.desc',
      categoryKey: 'service.category',
      link: '/health-records',
      icon: FileText,
      searchTerms: ['digital records', 'rekam medis', 'medical history', 'riwayat kesehatan']
    },
    {
      id: 'service-community',
      titleKey: 'services.card.careCommunity.title',
      descriptionKey: 'services.card.careCommunity.desc',
      categoryKey: 'service.category',
      link: '/community',
      icon: Users,
      searchTerms: ['community', 'komunitas', 'support group', 'forum kesehatan']
    },
  ];

  const healthTips: SearchResult[] = [
    {
      id: 'tip-anemia',
      titleKey: 'tips.anemia.title',
      descriptionKey: 'tips.anemia.desc',
      categoryKey: 'healthtip.category',
      link: '/health-tips',
      icon: FileText,
      searchTerms: ['anemia', 'anemia prevention', 'makanan anemia', 'iron', 'zat besi']
    },
    {
      id: 'tip-hepatitis',
      titleKey: 'tips.hepatitis.title',
      descriptionKey: 'tips.hepatitis.desc',
      categoryKey: 'healthtip.category',
      link: '/health-tips',
      icon: FileText,
      searchTerms: ['hepatitis', 'liver', 'hati', 'diet hepatitis']
    },
    {
      id: 'tip-protein',
      titleKey: 'tips.protein.title',
      descriptionKey: 'tips.protein.desc',
      categoryKey: 'healthtip.category',
      link: '/health-tips',
      icon: FileText,
      searchTerms: ['protein', 'protein-rich', 'makanan protein', 'high protein']
    },
    {
      id: 'tip-heart',
      titleKey: 'tips.heart.title',
      descriptionKey: 'tips.heart.desc',
      categoryKey: 'healthtip.category',
      link: '/health-tips',
      icon: FileText,
      searchTerms: ['heart health', 'jantung', 'cardiovascular', 'kesehatan jantung']
    },
    {
      id: 'tip-sleep',
      titleKey: 'tips.sleep.title',
      descriptionKey: 'tips.sleep.desc',
      categoryKey: 'healthtip.category',
      link: '/health-tips',
      icon: FileText,
      searchTerms: ['sleep', 'tidur', 'insomnia', 'better sleep']
    },
  ];

  const communities: SearchResult[] = [
    {
      id: 'comm-diabetes',
      titleKey: 'community.diabetes.title',
      descriptionKey: 'community.diabetes.desc',
      categoryKey: 'community.category',
      link: '/community/1',
      icon: Users,
      searchTerms: ['diabetes', 'gula darah', 'blood sugar', 'diabetes support']
    },
    {
      id: 'comm-heart',
      titleKey: 'community.heart.title',
      descriptionKey: 'community.heart.desc',
      categoryKey: 'community.category',
      link: '/community/2',
      icon: Users,
      searchTerms: ['heart', 'jantung', 'cardio', 'kardiologi']
    },
    {
      id: 'comm-mental',
      titleKey: 'community.mental.title',
      descriptionKey: 'community.mental.desc',
      categoryKey: 'community.category',
      link: '/community/3',
      icon: Users,
      searchTerms: ['mental health', 'kesehatan mental', 'wellness', 'mindfulness']
    },
    {
      id: 'comm-cancer',
      titleKey: 'community.cancer.title',
      descriptionKey: 'community.cancer.desc',
      categoryKey: 'community.category',
      link: '/community/4',
      icon: Users,
      searchTerms: ['cancer', 'kanker', 'onkologi', 'survivor']
    },
  ];

  // Tambahkan terjemahan untuk key-key di atas ke LanguageContext (dilakukan terpisah)
  // Untuk sementara, kita akan gunakan fallback text jika key belum ada di LanguageContext

  useEffect(() => {
    if (!query) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    const lowerQuery = query.toLowerCase();
    const results: SearchResult[] = [];

    // Fungsi pencarian dalam searchTerms
    const searchInItems = (items: SearchResult[]) => {
      items.forEach(item => {
        if (item.searchTerms.some(term => term.toLowerCase().includes(lowerQuery))) {
          results.push(item);
        }
      });
    };

    searchInItems(doctors);
    searchInItems(services);
    searchInItems(healthTips);
    searchInItems(communities);

    // Pencarian di appointments (data dinamis dari context)
    appointments.forEach(apt => {
      const aptSearchTerms = [
        apt.doctorName.toLowerCase(),
        apt.department.toLowerCase(),
        apt.reason.toLowerCase(),
        apt.status.toLowerCase(),
        new Date(apt.date).toLocaleDateString()
      ];
      if (aptSearchTerms.some(term => term.includes(lowerQuery))) {
        results.push({
          id: apt.id,
          titleKey: 'appointment.result.title',
          descriptionKey: 'appointment.result.desc',
          categoryKey: 'appointment.category',
          link: `/appointments/${apt.id}`,
          icon: Calendar,
          searchTerms: []
        });
      }
    });

    // Hapus duplikat berdasarkan id
    const uniqueResults = results.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
    setSearchResults(uniqueResults);
    setIsLoading(false);
  }, [query, appointments]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const newQuery = formData.get('search') as string;
    if (newQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(newQuery.trim())}`);
    }
  };

  // Fungsi untuk mendapatkan teks dengan fallback (jika key belum ada di LanguageContext)
  const getLocalizedText = (key: string, fallback: string) => {
    const translated = t(key);
    return translated === key ? fallback : translated;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Search Bar */}
        <div className="mb-8">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="text"
              name="search"
              defaultValue={query}
              placeholder={t('search.placeholder') || "Search doctors, services, health tips..."}
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#7CB7C5]"
            />
            <Button type="submit" className="bg-[#7CB7C5] hover:bg-[#6AA6B4]">
              <SearchIcon className="w-5 h-5 mr-2" /> {t('search.button') || "Search"}
            </Button>
          </form>
        </div>

        {/* Results */}
        {query && (
          <>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">
              {t('search.resultsFor') || "Search results for"}: <span className="text-[#7CB7C5]">"{query}"</span>
            </h1>
            <p className="text-slate-500 mb-6">{searchResults.length} {t('search.resultsFound') || "results found"}</p>

            {isLoading ? (
              <div className="text-center py-12">{t('search.loading') || "Searching..."}</div>
            ) : searchResults.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-slate-400">{t('search.noResults') || "No results found. Try a different keyword."}</p>
                <p className="text-slate-400 text-sm mt-2">
                  {t('search.suggestions') || "Suggestions: doctor, cardiology, health check, appointment, diabetes, etc."}
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {searchResults.map((result) => (
                  <Card key={result.id} className="hover:shadow-md transition cursor-pointer" onClick={() => navigate(result.link)}>
                    <CardContent className="p-5 flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-[#7CB7C5]/10 flex items-center justify-center text-[#7CB7C5] shrink-0">
                        {result.icon ? <result.icon className="w-6 h-6" /> : <SearchIcon className="w-6 h-6" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-slate-800 text-lg">
                            {getLocalizedText(result.titleKey, result.titleKey)}
                          </h3>
                          <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                            {getLocalizedText(result.categoryKey, result.categoryKey)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">
                          {getLocalizedText(result.descriptionKey, result.descriptionKey)}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" className="shrink-0">{t('search.view') || "View →"}</Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}

        {/* Tampilkan saran pencarian jika belum ada query */}
        {!query && (
          <div className="text-center py-12">
            <SearchIcon className="w-16 h-16 mx-auto text-slate-300 mb-4" />
            <h2 className="text-xl font-semibold text-slate-600">{t('search.findTitle') || "Find what you're looking for"}</h2>
            <p className="text-slate-400 mt-2">
              {t('search.findSubtitle') || "Search for doctors, services, health tips, appointments, or communities"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}