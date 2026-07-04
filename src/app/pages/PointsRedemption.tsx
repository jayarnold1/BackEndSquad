import { paymentApi } from "../../Services/api";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { motion } from "motion/react";
import { toast } from "sonner";

export default function PointsRedemption() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, updatePoints } = useAuth() || {};
  const [totalOrders, setTotalOrders] = useState(0);

  useEffect(() => {
    const history = JSON.parse(localStorage.getItem("orderHistory") || "[]");
    setTotalOrders(history.length);
  }, []);

  // Data Rewards dengan kunci terjemahan
  const rewards = [
    {
      id: 1,
      name: t("points.reward.checkup"),
      points: 100,
      image:
        "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400",
      available: true,
      description: t("points.reward.checkup.desc"),
    },
    {
      id: 2,
      name: t("points.reward.voucher"),
      points: 250,
      image:
        "https://images.unsplash.com/photo-1607344645866-009c320b63e0?w=400",
      available: true,
      description: t("points.reward.voucher.desc"),
    },
    {
      id: 3,
      name: t("points.reward.lab"),
      points: 500,
      image:
        "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400",
      available: true,
      description: t("points.reward.lab.desc"),
    },
    {
      id: 4,
      name: t("points.reward.premium"),
      points: 1000,
      image:
        "https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccf?w=400",
      available: false,
      description: t("points.reward.premium.desc"),
    },
  ];

  // Logika Tiering dengan terjemahan
  const pts = user?.points || 0; // <-- nilai ini akan berubah realtime saat updatePoints dipanggil
  let tier = {
    title: t("points.tier.enthusiast"),
    color: "text-rose-500",
    bg: "bg-rose-50",
    border: "border-rose-100",
    desc: t("points.tier.enthusiast.desc"),
  };

  if (pts >= 1000) {
    tier = {
      title: t("points.tier.elite"),
      color: "text-purple-600",
      bg: "bg-purple-50",
      border: "border-purple-200",
      desc: t("points.tier.elite.desc"),
    };
  } else if (pts >= 500) {
    tier = {
      title: t("points.tier.guardian"),
      color: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-100",
      desc: t("points.tier.guardian.desc"),
    };
  }

  const handleRedeem = (reward: any) => {
    if (pts >= reward.points) {
      if (updatePoints) updatePoints(-reward.points); // <-- kurangi poin
      toast.success(t("points.toast.success"));
    } else {
      toast.error(t("points.toast.insufficient"));
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-sans text-left selection:bg-[#7CB7C5] selection:text-white">
      {/* HEADER SECTION */}
      <div className="bg-white border-b border-slate-100 pt-16 pb-28 px-6 mb-[-6rem]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <span className="text-[#7CB7C5] font-black text-[10px] uppercase tracking-[0.3em] mb-4 block underline underline-offset-8 italic">
              {t("points.header.badge")}
            </span>
            <h1 className="text-6xl md:text-8xl font-black text-slate-900 tracking-tighter leading-none mb-6">
              {t("points.header.title")}{" "}
              <span className="text-[#7CB7C5]">
                {t("points.header.title2")}
              </span>
            </h1>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 mt-20 relative z-10">
        {/* TIER BENTO GRID */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-20">
          {/* Main Tier Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`md:col-span-8 p-12 border-2 ${tier.border} ${tier.bg} rounded-[3.5rem] flex flex-col justify-center shadow-sm`}
          >
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-2">
              {t("points.tier.current")}
            </p>
            <h2
              className={`text-4xl md:text-5xl font-black italic tracking-tighter leading-none mb-4 ${tier.color}`}
            >
              {tier.title}
            </h2>
            <p className="text-slate-500 font-medium italic text-lg max-w-md">
              "{tier.desc}"
            </p>
          </motion.div>

          {/* Points & Stats Sidebar */}
          <div className="md:col-span-4 space-y-8 text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-slate-950 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#7CB7C5] opacity-10 blur-3xl group-hover:opacity-20 transition-opacity" />
              <p className="text-[10px] font-black text-[#7CB7C5] uppercase tracking-[0.4em] mb-2">
                {t("points.balance.label")}
              </p>
              <h3 className="text-7xl font-black tracking-tighter text-white italic leading-none mb-6">
                {pts} {/* <-- akan update realtime */}
              </h3>
              <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((pts / 1000) * 100, 100)}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full bg-[#7CB7C5]"
                />
              </div>
            </motion.div>

            <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-50 flex flex-col justify-center">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 leading-none italic">
                {t("points.stats.activities")}
              </p>
              <p className="text-3xl font-black text-slate-900 tracking-tighter italic leading-none">
                {totalOrders} {t("points.stats.orders")}
              </p>
            </div>
          </div>
        </div>

        {/* REWARDS GRID SECTION */}
        <div className="mb-20">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight italic mb-10 underline underline-offset-8 decoration-[#7CB7C5]">
            {t("points.redemption.title")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {rewards.map((reward, i) => {
              const canRedeem = pts >= reward.points;
              return (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden flex flex-col border border-slate-50 transition-all hover:-translate-y-2 hover:shadow-[#7CB7C5]/10 group"
                >
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={reward.image}
                      alt={reward.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    {!reward.available && (
                      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center">
                        <span className="text-white font-black text-[10px] uppercase tracking-widest border border-white/20 px-4 py-1.5 rounded-full">
                          {t("points.redemption.coming")}
                        </span>
                      </div>
                    )}
                    <div className="absolute top-4 left-4 bg-white/90 px-3 py-1 rounded-full text-[9px] font-black text-slate-950 shadow-sm">
                      {reward.points} Pts
                    </div>
                  </div>

                  <div className="p-8 flex flex-col flex-1">
                    <h3 className="font-black text-lg text-slate-900 leading-tight mb-2 uppercase italic group-hover:text-[#7CB7C5] transition-colors">
                      {reward.name}
                    </h3>
                    <p className="text-[11px] font-medium text-slate-400 mb-8 italic">
                      "{reward.description}"
                    </p>

                    <button
                      onClick={() => handleRedeem(reward)}
                      disabled={!canRedeem || !reward.available}
                      className={`w-full h-14 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${
                        canRedeem && reward.available
                          ? "bg-slate-950 text-white hover:bg-[#7CB7C5] shadow-lg shadow-slate-200"
                          : "bg-slate-50 text-slate-300 cursor-not-allowed"
                      }`}
                    >
                      {canRedeem
                        ? t("points.redemption.redeem")
                        : `${t("points.redemption.need")} ${reward.points - pts} ${t("points.redemption.more")}`}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* EARNING INFO FOOTER */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto bg-slate-950 text-white p-12 rounded-[3.5rem] shadow-2xl text-left relative overflow-hidden"
        >
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#7CB7C5] opacity-5 blur-[100px]" />
          <h3 className="text-2xl font-black tracking-tight uppercase italic mb-8 flex items-center gap-3 relative z-10">
            <span className="w-8 h-8 bg-[#7CB7C5] rounded-lg inline-block shadow-[0_0_20px_rgba(124,183,197,0.3)]"></span>
            {t("points.earn.title")}
          </h3>
          <div className="grid md:grid-cols-2 gap-4 relative z-10">
            {[
              { label: t("points.earn.pharmacy"), pts: "1 Pts / Rp 10k" },
              { label: t("points.earn.blood"), pts: "+50 Pts" },
              { label: t("points.earn.checkup"), pts: "+25 Pts" },
              {
                label: t("points.earn.verified"),
                pts: t("points.earn.active"),
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center bg-white/5 p-5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors"
              >
                <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70 leading-none">
                  {item.label}
                </span>
                <span className="text-xs font-black text-[#7CB7C5] italic">
                  {item.pts}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}