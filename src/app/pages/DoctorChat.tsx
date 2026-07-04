import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import {
  Send,
  Paperclip,
  Phone,
  Video,
  MoreHorizontal,
  ChevronLeft,
  User,
  ShieldCheck,
} from "lucide-react";
import { ScrollArea } from "../components/ui/scroll-area";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { chatApi } from "../../Services/api";

interface Message {
  id: string;
  sender: "user" | "doctor";
  message: string;
  timestamp: Date;
}

// Data dokter (sementara, nanti bisa dari API)
const doctorsData: Record<
  string,
  { name: string; specialty: string; image?: string }
> = {
  "doc-001": { name: "Dr. Sarah Johnson", specialty: "Cardiology" },
  "doc-002": { name: "Dr. Michael Chen", specialty: "Neurology" },
  "doc-003": { name: "Dr. Emily Davis", specialty: "Pediatrics" },
  "doc-004": { name: "Dr. James Wilson", specialty: "Orthopedics" },
};

export default function DoctorChat() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  const doctor = doctorId ? doctorsData[doctorId] : null;

  useEffect(() => {
    if (!doctor) {
      navigate("/virtual-consultation");
      return;
    }
    // Simulasi pesan awal dari dokter
    setMessages([
      {
        id: "1",
        sender: "doctor",
        message: `Hello, I'm ${doctor.name}. How can I help you today?`,
        timestamp: new Date(),
      },
    ]);
  }, [doctor, navigate]);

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

    // Simulasi balasan dokter
    setTimeout(() => setIsTyping(true), 600);
    setTimeout(() => {
      setIsTyping(false);
      const reply: Message = {
        id: (Date.now() + 1).toString(),
        sender: "doctor",
        message:
          "Thank you for your message. I'll review your symptoms and get back to you shortly.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, reply]);
      toast.info(`${doctor?.name} is typing...`);
    }, 2500);
  };

  if (!doctor) return null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12 selection:bg-[#7CB7C5] selection:text-white">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 pt-12 pb-16 px-6 mb-[-3rem]">
        <div className="max-w-6xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => navigate("/virtual-consultation")}
            className="mb-4 gap-2 text-slate-400 hover:text-[#7CB7C5]"
          >
            <ChevronLeft size={18} /> Back to Doctors
          </Button>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
              Consultation with{" "}
              <span className="text-[#7CB7C5]">{doctor.name}</span>
            </h1>
            <p className="text-slate-500 font-medium">
              {doctor.specialty} • Online Consultation
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 mt-20">
        <Card className="border-none shadow-xl rounded-[2rem] overflow-hidden bg-white">
          {/* Chat Header */}
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#7CB7C5] flex items-center justify-center text-white font-black text-xl">
                {doctor.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-black text-slate-800">{doctor.name}</h3>
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>{" "}
                  Online
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" className="rounded-full">
                <Phone size={18} />
              </Button>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Video size={18} />
              </Button>
              <Button variant="ghost" size="icon" className="rounded-full">
                <MoreHorizontal size={18} />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <ScrollArea
            ref={scrollRef}
            className="h-[500px] p-6 bg-[radial-gradient(#f1f5f9_1.2px,transparent_1.2px)] [background-size:24px_24px]"
          >
            <div className="space-y-6">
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
                        {msg.sender === "user" ? "ME" : doctor.name.charAt(0)}
                      </div>
                      <div
                        className={`space-y-2 ${msg.sender === "user" ? "items-end flex flex-col" : "items-start flex flex-col"}`}
                      >
                        <div
                          className={`p-5 rounded-[2rem] shadow-sm text-sm font-medium leading-relaxed ${msg.sender === "user" ? "bg-white border-2 border-slate-900 text-slate-900 rounded-tr-none" : "bg-white border border-slate-100 text-slate-700 rounded-tl-none"}`}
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
                    <span className="w-1.5 h-1.5 bg-[#7CB7C5] rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-[#7CB7C5] rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-[#7CB7C5] rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </motion.div>
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="p-6 border-t border-slate-100 bg-white">
            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-[2rem] border border-slate-100 focus-within:ring-4 focus-within:ring-[#7CB7C5]/10 focus-within:bg-white focus-within:border-[#7CB7C5]/20 transition-all">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full text-slate-300 hover:text-[#7CB7C5] hover:bg-white shrink-0 w-14 h-14"
              >
                <Paperclip size={24} />
              </Button>
              <Input
                placeholder={`Message ${doctor.name}...`}
                className="border-none bg-transparent shadow-none focus-visible:ring-0 placeholder:text-slate-300 font-bold text-lg"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSend()}
              />
              <Button
                onClick={handleSend}
                size="icon"
                className="rounded-full bg-[#7CB7C5] hover:bg-[#6AA6B4] text-white w-14 h-14"
              >
                <Send size={24} />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
