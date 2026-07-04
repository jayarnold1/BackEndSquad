import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { Card, CardContent } from "../components/ui/card";
import {
  Calendar as CalendarIcon,
  Heart,
  Stethoscope,
  TestTube,
  FileText,
  Users,
  ArrowRight,
  ShieldCheck,
  Activity,
  Star,
} from "lucide-react";
import { Calendar } from "../components/ui/calendar";
import { format } from "date-fns";
import { useLanguage } from "../context/LanguageContext";

export default function Services() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const services = [
    {
      titleKey: "services.card.doctorAppointments.title",
      descriptionKey: "services.card.doctorAppointments.desc",
      icon: CalendarIcon,
      link: "/appointments",
      image:
        "https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
      color: "bg-blue-500",
    },
    {
      titleKey: "services.card.healthCheck.title",
      descriptionKey: "services.card.healthCheck.desc",
      icon: Heart,
      link: "/health-check",
      image:
        "https://images.pexels.com/photos/3683041/pexels-photo-3683041.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
      color: "bg-rose-500",
    },
    {
      titleKey: "services.card.virtualConsultation.title",
      descriptionKey: "services.card.virtualConsultation.desc",
      icon: Stethoscope,
      link: "/virtual-consultation",
      image:
        "https://images.pexels.com/photos/4101555/pexels-photo-4101555.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
      color: "bg-purple-500",
    },
    {
      titleKey: "services.card.labTests.title",
      descriptionKey: "services.card.labTests.desc",
      icon: TestTube,
      link: "/lab-results",
      image:
        "https://images.pexels.com/photos/6129508/pexels-photo-6129508.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
      color: "bg-amber-500",
    },
    {
      titleKey: "services.card.digitalRecords.title",
      descriptionKey: "services.card.digitalRecords.desc",
      icon: FileText,
      link: "/health-records",
      // ✅ Gambar baru yang sangat stabil (Pexels ID 7089019)
      image:
        "https://images.pexels.com/photos/7089019/pexels-photo-7089019.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
      color: "bg-emerald-500",
    },
    {
      titleKey: "services.card.careCommunity.title",
      descriptionKey: "services.card.careCommunity.desc",
      icon: Users,
      link: "/community",
      image:
        "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
      color: "bg-slate-700",
    },
  ];

  return (
    <div className="min-h-screen bg-white selection:bg-[#7CB7C5] selection:text-white overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="bg-gradient-to-b from-[#f0f7ff] to-white py-20 lg:py-32 relative">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#7CB7C5]/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"
        />
        <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-md text-[#4a8a98] font-bold text-xs mb-8 border border-[#7CB7C5]/10 uppercase tracking-[0.2em]">
              <ShieldCheck size={14} className="text-[#7CB7C5] animate-pulse" />
              {t("services.hero.badge")}
            </div>
            <h1 className="text-6xl lg:text-8xl font-black text-slate-900 mb-8 leading-[0.9] tracking-tighter">
              {t("services.hero.title1")} <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7CB7C5] to-blue-500">
                {t("services.hero.title2")}
              </span>
            </h1>
            <p className="text-slate-500 text-xl leading-relaxed mb-10 max-w-lg">
              {t("services.hero.description")}
            </p>
            <div className="flex flex-wrap items-center gap-8">
              <div className="flex -space-x-4">
                {[1, 2, 3, 4].map((i) => (
                  <img
                    key={i}
                    src={`https://i.pravatar.cc/100?img=${i + 15}`}
                    className="w-14 h-14 rounded-full border-4 border-white shadow-lg"
                    alt="patient"
                  />
                ))}
                <div className="w-14 h-14 rounded-full border-4 border-white bg-[#7CB7C5] flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  +12k
                </div>
              </div>
              <div className="h-10 w-[1px] bg-slate-200 hidden sm:block"></div>
              <div>
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={14}
                      className="fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="text-slate-900 font-black text-sm">
                  {t("services.hero.rating")}
                </p>
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="relative"
          >
            <div className="absolute -inset-10 bg-gradient-to-tr from-[#7CB7C5]/20 to-transparent rounded-full blur-3xl"></div>
            <div className="relative rounded-[3rem] overflow-hidden shadow-2xl border-[12px] border-white ring-1 ring-slate-100">
              <img
                src="https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=1000"
                alt="Medical Team"
                className="h-[600px] w-full object-cover"
              />
              <div className="absolute bottom-8 left-8 right-8 bg-white/80 backdrop-blur-md p-6 rounded-3xl border border-white/50 shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white animate-bounce">
                    <Activity size={24} />
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs font-bold uppercase">
                      {t("services.hero.systemActive")}
                    </p>
                    <p className="text-slate-900 font-black tracking-tight">
                      {t("services.hero.doctorsOnline")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SERVICES GRID SECTION */}
      <section className="py-32 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-6">
            <div className="max-w-2xl">
              <h2 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 tracking-tighter">
                {t("services.section.title")}{" "}
                <span className="text-[#7CB7C5]">
                  {t("services.section.highlight")}
                </span>
              </h2>
              <p className="text-slate-500 text-lg">
                {t("services.section.subtitle")}
              </p>
            </div>
            <div className="hidden md:block">
              <button className="flex items-center gap-3 font-black uppercase text-xs tracking-widest text-[#7CB7C5] hover:text-slate-900 transition-colors">
                {t("services.section.viewAll")} <ArrowRight size={18} />
              </button>
            </div>
          </div>

          {/* CALENDAR SECTION */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <Card className="border border-slate-100 shadow-xl rounded-[4rem] overflow-hidden bg-white">
              <CardContent className="p-0 flex flex-col lg:flex-row">
                <div className="lg:w-1/3 p-12 bg-slate-900 text-white flex flex-col justify-between">
                  <div>
                    <div className="w-16 h-16 bg-[#7CB7C5] rounded-2xl flex items-center justify-center mb-8 shadow-lg">
                      <CalendarIcon size={32} />
                    </div>
                    <h3 className="text-3xl font-black mb-4 tracking-tight">
                      {t("services.calendar.title")}
                    </h3>
                    <p className="text-slate-400 leading-relaxed">
                      {t("services.calendar.description")}
                    </p>
                  </div>
                  <div className="mt-8 flex items-center gap-4 p-4 bg-white/5 rounded-3xl border border-white/10">
                    <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center">
                      <ShieldCheck size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">
                        {t("services.calendar.systemStatus")}
                      </p>
                      <p className="text-sm font-black">
                        {t("services.calendar.systemStatusValue")}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="lg:w-2/3 p-12 bg-slate-50 flex flex-col md:flex-row items-center justify-between gap-12">
                  <div className="bg-white p-6 rounded-[3rem] shadow-2xl border border-slate-100">
                    <Calendar
                      mode="single"
                      selected={new Date()}
                      className="rounded-md border-none"
                    />
                  </div>
                  <div className="flex flex-col gap-6 w-full max-w-xs">
                    <div className="p-8 bg-white rounded-3xl shadow-sm border border-slate-100">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">
                        {t("services.calendar.todayDate")}
                      </p>
                      <p className="text-2xl font-black text-slate-900">
                        {format(new Date(), "MMMM dd, yyyy")}
                      </p>
                    </div>
                    <button
                      onClick={() => navigate("/calendar")}
                      className="bg-[#7CB7C5] hover:bg-slate-900 text-white h-20 rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-[#7CB7C5]/20 transition-all flex items-center justify-center gap-3"
                    >
                      {t("services.calendar.viewCalendar")}{" "}
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* SERVICES CARD GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <Card
                  className="group cursor-pointer border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 rounded-[3rem] overflow-hidden bg-white"
                  onClick={() => navigate(service.link)}
                >
                  <CardContent className="p-0">
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={service.image}
                        alt={t(service.titleKey)}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://via.placeholder.com/800x600/e2e8f0/7CB7C5?text=Health+Service";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div
                        className={`absolute top-6 right-6 w-14 h-14 ${service.color} text-white rounded-2xl flex items-center justify-center shadow-lg transform group-hover:rotate-12 transition-transform`}
                      >
                        <service.icon size={24} />
                      </div>
                    </div>
                    <div className="p-10">
                      <h3 className="text-2xl font-black text-slate-900 mb-4 group-hover:text-[#7CB7C5] transition-colors">
                        {t(service.titleKey)}
                      </h3>
                      <p className="text-slate-500 text-sm leading-relaxed mb-8 h-12 overflow-hidden">
                        {t(service.descriptionKey)}
                      </p>
                      <div className="h-[1px] w-full bg-slate-100 mb-6" />
                      <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-900 transition-all">
                        {t("services.card.learnMore")}{" "}
                        <ArrowRight
                          size={14}
                          className="group-hover:translate-x-2 transition-transform"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* BANNER: Start Your Healthy Journey Today */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <div className="relative bg-slate-900 rounded-[4rem] p-10 lg:p-20 overflow-hidden">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#7CB7C5]/20 to-transparent" />
            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
              <div className="text-center lg:text-left max-w-2xl">
                <h2 className="text-4xl md:text-6xl font-black text-white mb-8 leading-tight">
                  {t("services.banner.title")}{" "}
                  <span className="text-[#7CB7C5]">
                    {t("services.banner.highlight")}
                  </span>
                </h2>
                <p className="text-slate-400 text-xl">
                  {t("services.banner.subtitle")}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-5 w-full lg:w-auto">
                <button
                  onClick={() => navigate("/auth/register")}
                  className="bg-[#7CB7C5] hover:bg-[#6aa4b1] text-white px-12 py-6 rounded-3xl font-black text-lg transition-all shadow-xl shadow-[#7CB7C5]/20 hover:-translate-y-1"
                >
                  {t("services.banner.register")}
                </button>
                <button
                  onClick={() => navigate("/customer-service")}
                  className="bg-white/5 hover:bg-white/10 backdrop-blur-md text-white border border-white/10 px-12 py-6 rounded-3xl font-black text-lg transition-all"
                >
                  {t("services.banner.helpCenter")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
