import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";
import { Button } from "../components/ui/button";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import { HelpCircle, Sparkles, MessageSquare, Phone } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function FAQ() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  // Jumlah total FAQ (9 items)
  const faqCount = 9;

  return (
    <div className="bg-white min-h-screen">
      {/* HERO SECTION - Menggunakan Navy Overlay bukan Hitam */}
      <div className="relative h-[450px] overflow-hidden mx-4 mt-4 rounded-[3rem] shadow-xl">
        <img
          src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1600"
          alt="Medical team"
          className="w-full h-full object-cover"
        />
        {/* Overlay diganti ke Deep Blue Gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950/90 via-blue-900/40 to-transparent flex items-center">
          <div className="container mx-auto px-10">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h1 className="text-6xl md:text-8xl font-black text-white mb-6 tracking-tighter leading-none">
                {t("faq.hero.title1")}
                <br />
                <span className="text-[#7CB7C5]">{t("faq.hero.title2")}</span>
              </h1>
            </motion.div>
          </div>
        </div>
      </div>

      {/* FAQ SECTION */}
      <div className="container mx-auto px-6 py-24">
        <div className="grid md:grid-cols-2 gap-x-12 gap-y-4">
          <div className="space-y-4">
            <Accordion type="single" collapsible className="w-full space-y-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="border border-blue-50 bg-blue-50/30 rounded-2xl px-6 transition-all hover:bg-white hover:shadow-lg"
                >
                  <AccordionTrigger className="text-left font-extrabold text-slate-800 py-6">
                    {t(`faq.${index}.question`)}
                  </AccordionTrigger>
                  <AccordionContent className="text-slate-500 leading-relaxed pb-6">
                    {t(`faq.${index}.answer`)}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div className="space-y-4">
            <Accordion type="single" collapsible className="w-full space-y-4">
              {Array.from({ length: 4 }).map((_, idx) => {
                const index = idx + 5;
                return (
                  <AccordionItem
                    key={index}
                    value={`item-${index}`}
                    className="border border-blue-50 bg-blue-50/30 rounded-2xl px-6 transition-all hover:bg-white hover:shadow-lg"
                  >
                    <AccordionTrigger className="text-left font-extrabold text-slate-800 py-6">
                      {t(`faq.${index}.question`)}
                    </AccordionTrigger>
                    <AccordionContent className="text-slate-500 leading-relaxed pb-6">
                      {t(`faq.${index}.answer`)}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </div>
        </div>
      </div>

      {/* --- CONTACT SECTION (WARNA BARU: DEEP NAVY/TEAL) --- */}
      <div className="pb-24 px-4">
        {/* Menggunakan bg-blue-900 dengan sedikit sentuhan teal agar lebih segar dari hitam */}
        <div className="max-w-6xl mx-auto bg-gradient-to-br from-blue-900 via-slate-900 to-blue-900 rounded-[3.5rem] py-20 px-8 text-center relative overflow-hidden shadow-2xl">
          {/* Efek Cahaya Dekoratif agar tidak flat */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-[#7CB7C5]/10 rounded-full blur-[80px] -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full blur-[80px] translate-x-1/2 translate-y-1/2" />

          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight">
              {t("faq.contact.title")}
              <br />
              <span className="text-[#7CB7C5]">
                {t("faq.contact.highlight")}
              </span>
            </h2>
            <p className="text-blue-100/70 mb-10 max-w-2xl mx-auto font-medium leading-relaxed italic">
              {t("faq.contact.description")}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button
                size="lg"
                className="bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white px-10 py-7 rounded-2xl font-black transition-all shadow-lg shadow-[#7CB7C5]/20"
                onClick={() => navigate("/doctors")}
              >
                <MessageSquare className="mr-2 h-5 w-5" />
                {t("faq.contact.consultationButton")}
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="border-white/20 text-white bg-white/5 backdrop-blur-sm px-10 py-7 rounded-2xl font-black hover:bg-white/10 transition-all"
              >
                <Phone className="mr-2 h-5 w-5 text-[#7CB7C5]" />
                +(321) 478 4780
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
