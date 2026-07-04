import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useAppointments } from "../context/AppointmentContext";
import { useLanguage } from "../context/LanguageContext";
import {
  Heart,
  FileText,
  Calendar,
  Stethoscope,
  Wind,
  Activity,
  Droplets,
  Award,
  Clock,
  ShieldCheck,
  ChevronRight,
  Zap,
  Medal,
  Star,
  TrendingUp,
  HeartHandshake,
  Sparkles,
  Gift,
  ArrowUpRight,
  Droplet,
  Share2,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { motion } from "motion/react";

export default function Dashboard() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const auth = useAuth() || {};
  const user = auth.user || {};
  const points = Number(user?.points) || 0;
  const { appointments = [] } = useAppointments() || {};

  const [greeting, setGreeting] = useState("");

  const getAwardStatus = (pts: number) => {
    if (pts >= 1000) {
      return {
        rank: t("dashboard.rank.high"),
        desc: t("dashboard.rank.high.desc"),
        color: "text-amber-500",
        bg: "bg-amber-50",
        border: "border-amber-200",
        icon: Star,
      };
    }
    if (pts >= 100) {
      return {
        rank: t("dashboard.rank.medium"),
        desc: t("dashboard.rank.medium.desc"),
        color: "text-blue-500",
        bg: "bg-blue-50",
        border: "border-blue-200",
        icon: Medal,
      };
    }
    return {
      rank: t("dashboard.rank.low"),
      desc: t("dashboard.rank.low.desc"),
      color: "text-slate-400",
      bg: "bg-slate-50",
      border: "border-slate-200",
      icon: HeartHandshake,
    };
  };

  const award = getAwardStatus(points);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting(t("dashboard.greeting.morning"));
    else if (hour < 17) setGreeting(t("dashboard.greeting.afternoon"));
    else setGreeting(t("dashboard.greeting.evening"));
  }, [t]);

  const upcomingAppointments = appointments
    .filter((apt) => apt.status === "confirmed" || apt.status === "pending")
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-sans selection:bg-[#7CB7C5] selection:text-white text-left">
      {/* --- SECTION 1: HEADER & RECOGNITION --- */}
      <div className="bg-white border-b border-slate-100 pt-16 pb-28 px-6 mb-[-6rem]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8 text-left">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="text-[#7CB7C5] font-black text-[10px] uppercase tracking-[0.3em]">
                {greeting}
              </span>
              <div className="w-1 h-1 rounded-full bg-slate-300" />
              <span className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em]">
                {new Date().toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                })}
              </span>
            </div>
            <h1 className="text-6xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none">
              {t("dashboard.hello")},{" "}
              {user?.fullName?.split(" ")[0] || "Member"}.{" "}
              <span className="text-[#7CB7C5]">
                {t("dashboard.stayHealthy")}.
              </span>
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`flex items-center gap-5 p-7 rounded-[2.5rem] border-2 shadow-2xl shadow-slate-100 ${award.bg} ${award.border} min-w-[320px] text-left`}
          >
            <div
              className={`w-16 h-16 rounded-[1.5rem] bg-white flex items-center justify-center ${award.color} shadow-inner border border-inherit`}
            >
              <award.icon
                size={36}
                strokeWidth={2.5}
                fill={points >= 500 ? "currentColor" : "none"}
              />
            </div>
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1 leading-none">
                {t("dashboard.medicalAppreciation")}
              </p>
              <h2
                className={`text-2xl font-black leading-none tracking-tighter ${award.color}`}
              >
                {award.rank}
              </h2>
              <p className="text-[10px] font-bold text-slate-500 mt-2 italic leading-none opacity-70">
                "{award.desc}"
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* --- SECTION 2: LEFT AREA --- */}
        <div className="lg:col-span-8 space-y-10">
          {/* Bento Vitals Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-none shadow-[0_15px_40px_rgba(0,0,0,0.02)] bg-white rounded-[2.5rem] group hover:shadow-xl transition-all overflow-hidden text-left">
              <CardContent className="p-8 text-left">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                    <Heart className="w-6 h-6 fill-red-500" />
                  </div>
                  <Badge className="bg-emerald-50 text-emerald-600 border-none font-black text-[8px] uppercase tracking-widest px-3">
                    {t("dashboard.stable")}
                  </Badge>
                </div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] leading-none mb-2">
                  {t("dashboard.restingPulse")}
                </p>
                <h3 className="text-4xl font-black text-slate-900 italic tracking-tighter text-left">
                  72{" "}
                  <span className="text-sm font-medium text-slate-300 tracking-normal">
                    bpm
                  </span>
                </h3>
              </CardContent>
            </Card>

            <Card className="border-none shadow-[0_15px_40_rgba(0,0,0,0.02)] bg-white rounded-[2.5rem] group hover:shadow-xl transition-all overflow-hidden text-left">
              <CardContent className="p-8 text-left">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center group-hover:rotate-12 transition-all shadow-inner">
                    <Droplets className="w-6 h-6 fill-blue-500" />
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-slate-900 leading-none">
                      {user?.bloodType || "A+"}
                    </p>
                    <p className="text-[8px] font-bold text-slate-300 uppercase mt-1">
                      {t("dashboard.rhFactor")}
                    </p>
                  </div>
                </div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] leading-none mb-2">
                  {t("dashboard.bloodGroup")}
                </p>
                <h3 className="text-4xl font-black text-slate-900 italic tracking-tighter text-left">
                  Group{" "}
                  <span className="text-sm font-medium text-slate-300 tracking-normal">
                    {t("dashboard.stats")}
                  </span>
                </h3>
              </CardContent>
            </Card>

            <Card className="border-none shadow-2xl bg-slate-950 text-white rounded-[2.5rem] relative group hover:shadow-2xl hover:shadow-[#7CB7C5]/20 transition-all overflow-hidden text-left">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform">
                <Zap size={100} />
              </div>
              <CardContent className="p-8 relative z-10 text-left">
                <div className="w-12 h-12 rounded-2xl bg-[#7CB7C5] text-slate-950 flex items-center justify-center mb-6 shadow-xl shadow-[#7CB7C5]/30">
                  <Award size={28} strokeWidth={2.5} />
                </div>
                <p className="text-[#7CB7C5] text-[10px] font-black uppercase tracking-[0.3em] leading-none mb-2">
                  {t("dashboard.totalPoints")}
                </p>
                <h3 className="text-5xl font-black italic tracking-tighter leading-none text-left">
                  {points}
                </h3>
                <div className="flex items-center gap-2 mt-4 text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">
                  <TrendingUp size={12} className="text-emerald-500" /> +15.4%
                  Momentum
                </div>
              </CardContent>
            </Card>
          </div>

          {/* --- HERO HUB: REDEMPTION, BLOOD DONATION & REFERRAL --- */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <motion.div
              whileHover={{ y: -5 }}
              onClick={() => navigate("/points")}
              className="p-8 rounded-[3rem] bg-slate-900 border border-white/5 shadow-2xl relative overflow-hidden group cursor-pointer"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#7CB7C5] opacity-10 blur-3xl -mr-10 -mt-10 group-hover:opacity-20 transition-opacity" />
              <div className="relative z-10 flex flex-col justify-between h-full text-left">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-[#7CB7C5]/10 border border-[#7CB7C5]/20 flex items-center justify-center text-[#7CB7C5]">
                    <Sparkles size={28} />
                  </div>
                  <div className="text-left">
                    <p className="text-[8px] font-black text-[#7CB7C5] uppercase tracking-[0.4em] mb-1">
                      {t("points.redemption.title").toUpperCase()}
                    </p>
                    <h3 className="text-xl font-black text-white italic leading-none">
                      {t("points.header.title")} {t("points.header.title2")}
                    </h3>
                  </div>
                </div>
                <Button
                  onClick={() => navigate("/points")}
                  className="w-full h-12 rounded-xl bg-[#7CB7C5] hover:bg-white text-slate-950 font-black text-[9px] uppercase tracking-widest gap-2 group/btn"
                >
                  {t("points.redemption.redeem")}{" "}
                  <ArrowUpRight
                    size={14}
                    className="group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform"
                  />
                </Button>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -5 }}
              onClick={() => navigate("/blood-donation")}
              className="p-8 rounded-[3rem] bg-white border border-slate-100 shadow-xl relative overflow-hidden group cursor-pointer"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500 opacity-5 blur-3xl -mr-10 -mt-10 group-hover:opacity-10 transition-opacity" />
              <div className="relative z-10 flex flex-col justify-between h-full text-left">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center text-red-500 shadow-inner">
                    <Droplet size={28} fill="currentColor" />
                  </div>
                  <div className="text-left">
                    <p className="text-[8px] font-black text-red-500 uppercase tracking-[0.4em] mb-1">
                      {t("blood.hero.badge").toUpperCase()}
                    </p>
                    <h3 className="text-xl font-black text-slate-900 italic leading-none">
                      {t("blood.hero.title1")} {t("blood.hero.title2")}
                    </h3>
                  </div>
                </div>
                <Button
                  onClick={() => navigate("/blood-donation")}
                  className="w-full h-12 rounded-xl bg-slate-950 hover:bg-red-600 text-white font-black text-[9px] uppercase tracking-widest gap-2 group/btn transition-colors"
                >
                  {t("blood.form.submit")}{" "}
                  <Heart
                    size={14}
                    className="group-hover/btn:scale-125 transition-transform"
                  />
                </Button>
              </div>
            </motion.div>
          </div>

          {/* --- NEW: E-REFERRAL BANNER --- */}
          <motion.div
            whileHover={{ scale: 1.01 }}
            onClick={() => navigate("/referral")}
            className="p-10 rounded-[3.5rem] bg-indigo-50 border border-indigo-100 shadow-sm relative overflow-hidden group cursor-pointer text-left"
          >
            <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:rotate-12 transition-transform duration-700">
              <Share2 size={180} />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="flex items-center gap-6 text-left">
                <div className="w-16 h-16 rounded-2xl bg-white border border-indigo-100 flex items-center justify-center text-indigo-500 shadow-sm">
                  <FileText size={32} />
                </div>
                <div className="text-left">
                  <Badge className="bg-indigo-500 text-white border-none font-black text-[8px] uppercase tracking-[0.2em] mb-3 px-3">
                    {t("dashboard.eReferral").toUpperCase()}
                  </Badge>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-none italic">
                    {t("referral.title")} {t("referral.titleAccent")}
                  </h2>
                  <p className="text-xs font-medium text-slate-400 mt-2 italic">
                    "{t("referral.headerLabel")}"
                  </p>
                </div>
              </div>
              <Button className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-slate-950 text-white font-black text-[10px] uppercase tracking-widest gap-3 shadow-lg shadow-indigo-200">
                {t("referral.requestTitle")}{" "}
                <ChevronRight size={16} strokeWidth={3} />
              </Button>
            </div>
          </motion.div>

          {/* Action Hub */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 text-left">
            <Button
              onClick={() => navigate("/appointments")}
              className="h-24 bg-slate-950 hover:bg-slate-900 text-white rounded-[2rem] flex justify-between px-10 group shadow-2xl relative overflow-hidden text-left"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#7CB7C5] opacity-5 blur-2xl text-left" />
              <div className="text-left relative z-10">
                <p className="text-[9px] font-black uppercase tracking-[0.3em] opacity-40 mb-1 leading-none text-left">
                  {t("dashboard.registration")}
                </p>
                <p className="text-xl font-black tracking-tighter italic text-left">
                  {t("dashboard.bookAppointment")}
                </p>
              </div>
              <Stethoscope
                size={36}
                className="text-[#7CB7C5] opacity-20 group-hover:opacity-100 group-hover:rotate-12 transition-all duration-500 text-left"
              />
            </Button>

            <Button
              onClick={() => navigate("/lab-results")}
              className="h-24 bg-white border-2 border-slate-100 hover:border-[#7CB7C5] text-slate-900 rounded-[2rem] flex justify-between px-10 group transition-all duration-500 text-left"
            >
              <div className="text-left">
                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-300 mb-1 leading-none text-left">
                  {t("dashboard.diagnostic")}
                </p>
                <p className="text-xl font-black tracking-tighter text-slate-800 italic text-left">
                  {t("dashboard.viewLab")}
                </p>
              </div>
              <FileText
                size={36}
                className="text-[#7CB7C5] opacity-10 group-hover:opacity-100 transition-all duration-500 text-left"
              />
            </Button>
          </div>

          {/* BMKG Banner */}
          <Card
            onClick={() => navigate("/bmkg")}
            className="border-none bg-gradient-to-br from-[#7CB7C5] to-[#5A9AA6] rounded-[3.5rem] p-10 md:p-14 text-white shadow-2xl cursor-pointer hover:scale-[1.01] transition-all duration-700 relative group overflow-hidden text-left"
          >
            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:rotate-12 transition-transform pointer-events-none text-left">
              <Wind size={200} />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-12 text-left">
              <div className="text-left">
                <Badge className="bg-white/20 backdrop-blur-md text-white border-none mb-6 px-5 py-1.5 font-black text-[10px] tracking-[0.3em] uppercase rounded-full">
                  {t("dashboard.environmental")}
                </Badge>
                <h2 className="text-5xl md:text-7xl font-black tracking-tighter italic leading-[0.9] text-left">
                  Jakarta {t("dashboard.quality")}:<br />
                  {t("dashboard.qualityDesc")}.
                </h2>
              </div>
              <div className="bg-slate-950 px-10 py-7 rounded-[2.5rem] shadow-2xl flex flex-col items-center min-w-[160px] border border-white/5 text-left">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#7CB7C5] mb-2 leading-none text-left">
                  {t("dashboard.systemStatus")}
                </span>
                <span className="text-4xl font-black italic tracking-tighter uppercase leading-none text-left">
                  {t("dashboard.safe")}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* --- SECTION 3: RIGHT AREA (AGENDA) --- */}
        <div className="lg:col-span-4 space-y-10">
          <Card className="border-none shadow-[0_30px_60px_rgba(0,0,0,0.04)] rounded-[3rem] bg-white overflow-hidden text-left">
            <div className="bg-slate-950 p-10 text-white relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#7CB7C5] opacity-10 blur-3xl text-left" />
              <div className="flex justify-between items-center relative z-10 text-left text-left">
                <h3 className="font-black uppercase text-xs tracking-[0.3em] leading-none text-left">
                  {t("dashboard.medicalAgenda")}
                </h3>
                <Badge className="bg-[#7CB7C5] text-white border-none font-black text-xs px-3 rounded-lg">
                  {upcomingAppointments.length}
                </Badge>
              </div>
            </div>

            <CardContent className="p-8 space-y-6 text-left">
              {upcomingAppointments.length > 0 ? (
                upcomingAppointments.map((apt, i) => (
                  <motion.div
                    key={apt.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-7 bg-slate-50 rounded-[2rem] border border-slate-100 hover:border-[#7CB7C5] transition-all cursor-pointer group relative overflow-hidden text-left text-left"
                  >
                    <div className="flex justify-between items-start relative z-10 text-left text-left">
                      <div className="max-w-[150px] text-left text-left text-left">
                        <p className="font-black text-slate-900 text-base tracking-tight leading-tight group-hover:text-[#7CB7C5] transition-colors text-left text-left text-left">
                          {apt.doctorName}
                        </p>
                        <p className="text-[10px] font-black text-[#7CB7C5] uppercase tracking-widest mt-1 text-left text-left text-left">
                          {apt.department}
                        </p>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-slate-200 group-hover:text-[#7CB7C5] transition-all text-left text-left">
                        <ChevronRight size={24} strokeWidth={3} />
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-6 text-slate-400 text-left text-left">
                      <Clock size={12} strokeWidth={3} />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-left text-left text-left">
                        {apt.time} • {t("dashboard.secureUnit")}
                      </span>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-14">
                  <Calendar
                    size={48}
                    className="text-slate-100 mx-auto mb-6"
                    strokeWidth={1}
                  />
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] italic leading-none">
                    {t("dashboard.cleanAgenda")}.
                  </p>
                </div>
              )}
              <Button
                variant="ghost"
                className="w-full h-14 rounded-2xl font-black text-[9px] uppercase tracking-[0.4em] text-slate-300 hover:text-[#7CB7C5] border border-dashed border-slate-200 text-left"
                onClick={() => navigate("/calendar")}
              >
                {t("dashboard.openCalendar")}
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4 text-left">
            {[
              {
                label: t("dashboard.activity"),
                icon: Clock,
                link: "/activity-logs",
                color: "bg-indigo-50 text-indigo-500",
              },
              {
                label: t("dashboard.about"),
                icon: ShieldCheck,
                link: "/about",
                color: "bg-slate-50 text-slate-500",
              },
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => navigate(item.link)}
                className="flex flex-col items-center gap-4 p-8 bg-white rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all active:scale-95 border border-slate-50 group text-left"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.color} group-hover:rotate-12 transition-all text-left`}
                >
                  <item.icon size={24} strokeWidth={3} />
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-900 leading-none text-left">
                  {item.label}
                </span>
              </button>
            ))}
          </div>

          <div className="p-10 rounded-[3.5rem] bg-emerald-50/50 border border-emerald-100 flex flex-col gap-6 items-center relative overflow-hidden group text-left">
            <ShieldCheck
              className="text-emerald-500 shrink-0 relative z-10 group-hover:scale-110 transition-transform"
              size={48}
              strokeWidth={2}
            />
            <p className="text-[10px] font-black text-emerald-800 uppercase tracking-[0.3em] leading-relaxed text-center relative z-10 text-left">
              {t("dashboard.verification1")} <br />
              {t("dashboard.verification2")}
            </p>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-emerald-500 opacity-5 blur-2xl text-left" />
          </div>
        </div>
      </div>
    </div>
  );
}
