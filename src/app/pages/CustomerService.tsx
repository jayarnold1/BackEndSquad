import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import {
  Send,
  Paperclip,
  FileText,
  Search,
  MoreHorizontal,
  ShieldCheck,
  Calendar,
  CreditCard,
  ClipboardList,
  HelpCircle,
  Clock,
  CheckCheck,
  Phone,
  Video,
  User,
  Zap,
  MessageCircle,
} from "lucide-react";
import { ScrollArea } from "../components/ui/scroll-area";
import { motion, AnimatePresence } from "motion/react";

interface Message {
  id: string;
  sender: "user" | "admin";
  message: string;
  timestamp: Date;
}

export default function CustomerService() {
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "admin",
      message:
        "Welcome to Medicare Priority Support. How can I assist you today?",
      timestamp: new Date(Date.now() - 3600000),
    },
    {
      id: "2",
      sender: "user",
      message: "I need to confirm my appointment for tomorrow.",
      timestamp: new Date(Date.now() - 3000000),
    },
    {
      id: "3",
      sender: "admin",
      message: "Let me check that for you. May I have your registration ID?",
      timestamp: new Date(Date.now() - 2400000),
    },
  ]);

  useEffect(() => {
    if (scrollRef.current) {
      const viewport = scrollRef.current.querySelector(
        "[data-radix-scroll-area-viewport]",
      );
      if (viewport) viewport.scrollTop = viewport.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!message.trim()) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      message,
      timestamp: new Date(),
    };
    setMessages([...messages, newMessage]);
    setMessage("");
    setTimeout(() => setIsTyping(true), 600);
    setTimeout(() => {
      setIsTyping(false);
      const reply: Message = {
        id: (Date.now() + 1).toString(),
        sender: "admin",
        message:
          "Our team is processing your request. We'll update you in a moment.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, reply]);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12 selection:bg-[#7CB7C5] selection:text-white">
      {/* --- HEADER --- */}
      <div className="bg-white border-b border-slate-200 pt-16 pb-24 px-6 mb-[-6rem]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="text-[#7CB7C5] font-black text-[10px] tracking-[0.3em] uppercase mb-4 block">
              Concierge Service
            </span>
            <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter leading-tight">
              Priority <span className="text-[#7CB7C5]">Support.</span>
            </h1>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 shadow-[0_40px_100px_rgba(0,0,0,0.08)] rounded-[3.5rem] overflow-hidden bg-white min-h-[750px]">
          {/* --- LEFT SIDEBAR: CONTACTS & ACTIONS --- */}
          <div className="lg:col-span-4 bg-slate-50 border-r border-slate-100 flex flex-col">
            <div className="p-8 space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-xl tracking-tight text-slate-900">
                  Messages
                </h3>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-2xl bg-white shadow-sm"
                >
                  <Search size={18} />
                </Button>
              </div>

              {/* Active Channel Card */}
              <div className="p-5 rounded-[2rem] bg-slate-900 text-white shadow-xl shadow-slate-200 relative overflow-hidden group cursor-pointer">
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#7CB7C5] opacity-20 blur-3xl group-hover:opacity-40 transition-opacity" />
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-14 h-14 rounded-2xl bg-[#7CB7C5] flex items-center justify-center font-black text-xl">
                    CS
                  </div>
                  <div>
                    <p className="font-black text-sm tracking-wide">
                      Medical Center
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Always Online
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Shortcuts */}
              <div className="space-y-3">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">
                  Quick Services
                </p>
                {[
                  {
                    label: "Book Slot",
                    icon: Calendar,
                    color: "text-blue-500",
                  },
                  {
                    label: "Invoices",
                    icon: CreditCard,
                    color: "text-emerald-500",
                  },
                  {
                    label: "Lab Result",
                    icon: ClipboardList,
                    color: "text-[#7CB7C5]",
                  },
                ].map((item, i) => (
                  <button
                    key={i}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-white transition-all group"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center ${item.color} group-hover:scale-110 transition-transform`}
                    >
                      <item.icon size={18} />
                    </div>
                    <span className="font-black text-xs uppercase tracking-widest text-slate-500">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom Credit */}
            <div className="mt-auto p-8 border-t border-slate-100">
              <div className="flex items-center gap-3 text-slate-400 italic">
                <ShieldCheck size={16} className="text-[#7CB7C5]" />
                <p className="text-[10px] font-bold uppercase tracking-widest leading-none">
                  End-to-end Encrypted
                </p>
              </div>
            </div>
          </div>

          {/* --- RIGHT CONTENT: THE CHAT --- */}
          <div className="lg:col-span-8 flex flex-col bg-white">
            {/* Top Toolbar */}
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-[#7CB7C5] border border-slate-100">
                  <Zap size={24} strokeWidth={2.5} />
                </div>
                <div>
                  <h4 className="font-black text-slate-900 tracking-tight leading-none">
                    Priority Concierge
                  </h4>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5">
                    Avg Response: 2 Mins
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 hover:text-[#7CB7C5] transition-colors"
                >
                  <Phone size={20} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 hover:text-[#7CB7C5] transition-colors"
                >
                  <Video size={20} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 hover:text-slate-900 transition-colors"
                >
                  <MoreHorizontal size={20} />
                </Button>
              </div>
            </div>

            {/* Chat Body */}
            <ScrollArea
              ref={scrollRef}
              className="flex-1 p-10 bg-[radial-gradient(#f1f5f9_1.2px,transparent_1.2px)] [background-size:24px_24px]"
            >
              <div className="space-y-10">
                <AnimatePresence initial={false}>
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] flex gap-4 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}
                      >
                        <div
                          className={`w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center font-black text-xs shadow-sm ${msg.sender === "user" ? "bg-slate-900 text-white" : "bg-[#7CB7C5] text-white"}`}
                        >
                          {msg.sender === "user" ? "ME" : "CS"}
                        </div>
                        <div
                          className={`space-y-2 ${msg.sender === "user" ? "items-end flex flex-col" : "items-start flex flex-col"}`}
                        >
                          <div
                            className={`p-5 rounded-[2.2rem] shadow-sm text-sm font-medium leading-relaxed ${
                              msg.sender === "user"
                                ? "bg-white border-2 border-slate-900 text-slate-900 rounded-tr-none"
                                : "bg-white border border-slate-100 text-slate-700 rounded-tl-none"
                            }`}
                          >
                            {msg.message}
                          </div>
                          <div className="flex items-center gap-2 px-2">
                            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                              {msg.timestamp.toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            {msg.sender === "user" && (
                              <CheckCheck
                                size={12}
                                className="text-[#7CB7C5]"
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className="bg-slate-50 border border-slate-100 px-6 py-4 rounded-[1.8rem] rounded-tl-none flex gap-1.5 items-center shadow-inner">
                      <span className="w-1.5 h-1.5 bg-[#7CB7C5] rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-[#7CB7C5] rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-[#7CB7C5] rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </motion.div>
                )}
              </div>
            </ScrollArea>

            {/* Input Field */}
            <div className="p-10 border-t border-slate-50">
              <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-[2.5rem] border border-slate-100 focus-within:ring-4 focus-within:ring-[#7CB7C5]/10 focus-within:bg-white focus-within:border-[#7CB7C5]/20 transition-all duration-500">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-slate-300 hover:text-[#7CB7C5] hover:bg-white shrink-0 w-14 h-14"
                >
                  <Paperclip size={24} />
                </Button>
                <Input
                  placeholder="Ask anything about your health care..."
                  className="border-none bg-transparent shadow-none focus-visible:ring-0 placeholder:text-slate-300 font-bold text-lg"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSend()}
                />
                <Button
                  onClick={handleSend}
                  className="bg-[#7CB7C5] hover:bg-slate-950 text-white rounded-full w-16 h-16 p-0 shadow-2xl shadow-[#7CB7C5]/30 shrink-0 transition-all active:scale-90 flex items-center justify-center"
                >
                  <Send size={24} strokeWidth={2.5} className="mr-[-4px]" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
