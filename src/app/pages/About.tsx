import { motion } from "motion/react";
import { Card, CardContent } from "../components/ui/card";
import {
  ShieldCheck,
  Users,
  MapPin,
  Award,
  ArrowRight,
  Activity,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function About() {
  const { t } = useLanguage();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="bg-white text-slate-900 selection:bg-blue-100 selection:text-blue-700">
      {/* HERO SECTION - More Immersive */}
      <section className="relative h-[600px] flex items-center overflow-hidden">
        <motion.img
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5 }}
          src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1600"
          className="absolute inset-0 w-full h-full object-cover"
          alt="Medical Background"
        />
        {/* Modern Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900/60 to-transparent" />

        <div className="max-w-7xl mx-auto px-6 relative z-10 w-full">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <div className="flex items-center gap-2 mb-6">
              <span className="h-[1px] w-12 bg-blue-400"></span>
              <span className="text-blue-400 font-bold tracking-[0.3em] text-xs uppercase">
                {t("about.hero.badge")}
              </span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-white mb-6 leading-[0.9] tracking-tighter">
              {t("about.hero.title1")}{" "}
              <span className="text-blue-400">{t("about.hero.title2")}</span>
            </h1>
            <p className="text-slate-200 text-xl md:text-2xl font-light leading-relaxed mb-8 opacity-90">
              {t("about.hero.description")}
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group flex items-center gap-3 bg-white text-slate-950 px-8 py-4 rounded-2xl font-bold transition-all hover:bg-blue-400 hover:text-white"
            >
              {t("about.hero.button")}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* COMMITMENT - Grid-based Storytelling */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-blue-50 blur-[120px] rounded-full"></div>

        <div className="max-w-7xl mx-auto px-6 relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-6">
            <div className="max-w-xl">
              <h2 className="text-sm font-black text-blue-600 tracking-[0.3em] uppercase mb-4">
                {t("about.commitment.badge")}
              </h2>
              <h3 className="text-4xl md:text-5xl font-bold tracking-tighter text-slate-900">
                {t("about.commitment.title")}
              </h3>
            </div>
            <p className="text-slate-500 max-w-sm text-lg font-medium">
              {t("about.commitment.subtitle")}
            </p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8"
          >
            {[
              {
                icon: <ShieldCheck className="w-8 h-8" />,
                titleKey: "about.commitment.items.trust.title",
                textKey: "about.commitment.items.trust.text",
                color: "blue",
              },
              {
                icon: <Activity className="w-8 h-8" />,
                titleKey: "about.commitment.items.quality.title",
                textKey: "about.commitment.items.quality.text",
                color: "emerald",
              },
              {
                icon: <Users className="w-8 h-8" />,
                titleKey: "about.commitment.items.community.title",
                textKey: "about.commitment.items.community.text",
                color: "indigo",
              },
            ].map((item, index) => (
              <motion.div
                variants={itemVariants}
                key={index}
                className="p-10 rounded-[2.5rem] bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-2xl hover:shadow-blue-900/5 transition-all duration-500 group"
              >
                <div
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-8 bg-${item.color}-100 text-${item.color}-600 group-hover:scale-110 transition-transform`}
                >
                  {item.icon}
                </div>
                <h4 className="text-2xl font-bold mb-4">{t(item.titleKey)}</h4>
                <p className="text-slate-500 leading-relaxed text-lg">
                  {t(item.textKey)}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* STATS - Luxurious Visuals */}
      <section className="pb-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-10">
            {[
              {
                labelKey: "about.stats.professionals.label",
                subKey: "about.stats.professionals.sub",
                img: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=800",
                color: "blue",
              },
              {
                labelKey: "about.stats.cities.label",
                subKey: "about.stats.cities.sub",
                img: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800",
                color: "emerald",
              },
              {
                labelKey: "about.stats.certified.label",
                subKey: "about.stats.certified.sub",
                img: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800",
                color: "indigo",
              },
            ].map((card, i) => (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                key={i}
              >
                <Card className="rounded-[3rem] border-none shadow-[0_20px_50px_rgba(0,0,0,0.04)] overflow-hidden group">
                  <div className="relative h-72 overflow-hidden">
                    <img
                      src={card.img}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700"
                      alt={t(card.subKey)}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <CardContent className="p-12 text-center relative bg-white">
                    <h3
                      className={`text-5xl font-black text-${card.color}-600 mb-2 tracking-tighter`}
                    >
                      {t(card.labelKey)}
                    </h3>
                    <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">
                      {t(card.subKey)}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
