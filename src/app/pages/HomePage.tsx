import { useNavigate } from 'react-router';
import { Calendar, User, MessageSquare, Package, ArrowRight, Activity, Heart, ShieldPlus, Sparkles, Stethoscope } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { useLanguage } from '../context/LanguageContext';

export default function HomePage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const shortcuts = [
    {
      icon: Calendar,
      titleKey: 'shortcuts.appointment',
      bgGradient: 'from-blue-500 to-cyan-400',
      shadowColor: 'shadow-blue-200',
      link: '/appointments',
    },
    {
      icon: User,
      titleKey: 'shortcuts.patientNumber',
      bgGradient: 'from-emerald-500 to-teal-400',
      shadowColor: 'shadow-emerald-200',
      link: '/health-records',
    },
    {
      icon: MessageSquare,
      titleKey: 'shortcuts.consultation',
      bgGradient: 'from-purple-600 to-pink-500',
      shadowColor: 'shadow-purple-200',
      link: '/doctors',
    },
    {
      icon: Package,
      titleKey: 'shortcuts.medicine',
      bgGradient: 'from-orange-500 to-yellow-400',
      shadowColor: 'shadow-orange-200',
      link: '/outlet',
    },
  ];

  const healthTips = [
    {
      titleKey: 'tips.anemia.title',
      date: '9 Nov 2023',
      categoryKey: 'tips.category.nutrition',
      image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400',
      link: 'https://geetanjalimedicalnutritionclinic.com/foods-to-help-you-fight-anemia/',
      accent: 'bg-red-500'
    },
    {
      titleKey: 'tips.hepatitis.title',
      date: '9 Nov 2023',
      categoryKey: 'tips.category.dietary',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
      link: 'https://www.medicalnewstoday.com/articles/diet-for-hepatitis-b',
      accent: 'bg-yellow-500'
    },
    {
      titleKey: 'tips.protein.title',
      date: '9 Nov 2023',
      categoryKey: 'tips.category.fitness',
      image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400',
      link: 'https://www.healthline.com/nutrition/high-protein-foods',
      accent: 'bg-blue-500'
    },
  ];

  const openLink = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen font-sans selection:bg-[#7CB7C5] selection:text-white">
      
      {/* --- SECTION 1: HERO (Gradient Background) --- */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f0f9ff] to-white py-16 lg:py-24">
        {/* Decorative Blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-200/30 rounded-full blur-3xl -translate-y-1/2"></div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-in fade-in slide-in-from-left duration-700">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm text-[#4a8a98] font-bold text-sm border border-[#7CB7C5]/20">
                <Sparkles size={16} className="text-yellow-500" />
                {t('hero.badge')}
              </div>
              <h1 className="text-6xl lg:text-7xl font-black tracking-tight text-slate-900 leading-[1.1]">
                <span className="text-[#7CB7C5]">{t('hero.betterHealth')}</span> <br />
                <span className="bg-gradient-to-r from-orange-400 to-pink-500 bg-clip-text text-transparent">{t('hero.betterFuture')}</span>
              </h1>
              <p className="text-xl text-slate-600 max-w-lg leading-relaxed">
                {t('hero.description')}
              </p>

            </div>
            
            <div className="relative group animate-in zoom-in duration-700">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-[#7CB7C5] rounded-[2.5rem] blur opacity-20"></div>
              <div className="relative bg-white p-3 rounded-[2.5rem] shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=800"
                  className="rounded-[2rem] object-cover aspect-video w-full transition-transform duration-500 group-hover:scale-[1.01]"
                  alt="Doctor"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- SECTION 2: SHORTCUTS (Solid Grey Background) --- */}
      <section className="bg-slate-50 py-20 relative overflow-visible">
        <div className="container mx-auto px-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 -mt-32 relative z-20">
            {shortcuts.map((s, i) => (
              <Card
                key={i}
                onClick={() => navigate(s.link)}
                className={`group cursor-pointer border-none bg-gradient-to-br ${s.bgGradient} p-1 rounded-[2rem] shadow-xl ${s.shadowColor} hover:scale-105 transition-all duration-300`}
              >
                <CardContent className="bg-white rounded-[1.9rem] p-8 h-full flex flex-col items-center justify-center text-center">
                  <div className={`p-4 rounded-2xl bg-gradient-to-br ${s.bgGradient} mb-4 text-white shadow-lg`}>
                    <s.icon className="w-8 h-8" />
                  </div>
                  <h3 className="font-extrabold text-slate-800 text-lg group-hover:text-[#7CB7C5] transition-colors">
                    {t(s.titleKey)}
                  </h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* --- SECTION 3: HEALTHY TIPS (White Background) --- */}
      <section className="bg-white py-24">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-4">
            <div>
              <h2 className="text-4xl font-black text-slate-900 leading-tight">{t('tips.sectionTitle')}</h2>
              <p className="text-slate-500 mt-2 text-lg italic">{t('tips.sectionSubtitle')}</p>
            </div>
            <Button 
              onClick={() => navigate('/health-tips')}
              variant="outline"
              className="rounded-full border-[#7CB7C5] text-[#7CB7C5] hover:bg-[#7CB7C5] hover:text-white px-8 font-bold transition-all"
            >
              {t('tips.viewAll')}
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            {healthTips.map((tip, i) => (
              <div 
                key={i} 
                onClick={() => openLink(tip.link)}
                className="group cursor-pointer bg-slate-50 rounded-[2rem] overflow-hidden border border-slate-100 hover:shadow-2xl transition-all duration-500"
              >
                <div className="relative h-56 overflow-hidden">
                  <div className={`absolute top-4 left-4 z-10 text-white text-[10px] font-black uppercase px-3 py-1.5 rounded-lg shadow-lg ${tip.accent}`}>
                    {t(tip.categoryKey)}
                  </div>
                  <img
                    src={tip.image}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    alt={t(tip.titleKey)}
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
                <div className="p-8 bg-white">
                  <p className="text-[#7CB7C5] font-bold text-sm mb-2 uppercase tracking-wider">{tip.date}</p>
                  <h3 className="text-xl font-black text-slate-900 group-hover:text-[#7CB7C5] transition-colors leading-tight mb-4">
                    {t(tip.titleKey)}
                  </h3>
                  <div className="flex items-center text-slate-400 font-bold text-xs group-hover:text-slate-600 transition-colors">
                    {t('tips.readMore')} <ArrowRight size={14} className="ml-2 group-hover:translate-x-2 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- SECTION 4: PRODUCT BANNER (Darker Blue/Gradient Section) --- */}
      <section className="bg-slate-50 py-20 px-6">
        <div className="container mx-auto">
          <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-[#4a8a98] rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl">
            {/* Background Icon Decoration */}
            <div className="absolute right-[-5%] bottom-[-10%] opacity-10 rotate-12">
              <Stethoscope size={400} />
            </div>
            
            <div className="max-w-2xl relative z-10">
              <div className="w-12 h-1 bg-yellow-400 mb-6"></div>
              <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight">
                {t('productBanner.title')}
              </h2>
              <p className="text-blue-100 text-xl mb-10 leading-relaxed opacity-90 font-medium">
                {t('productBanner.description')}
              </p>
              <div className="flex flex-wrap gap-4">
                <Button 
                  onClick={() => navigate('/products')}
                  className="bg-white text-slate-900 hover:bg-yellow-400 hover:text-white h-16 px-12 rounded-2xl font-black text-lg transition-all shadow-lg hover:-translate-y-1"
                >
                  {t('productBanner.button')}
                </Button>
                <div className="flex items-center gap-2 text-white/70 text-sm italic">
                  <ShieldPlus className="text-yellow-400" />
                  {t('productBanner.guarantee')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}