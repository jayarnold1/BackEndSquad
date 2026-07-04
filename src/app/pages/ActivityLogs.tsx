import { useState, useEffect } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  LogIn,
  UserPlus,
  FileText,
  Calendar,
  ShoppingBag,
  CreditCard,
  Activity,
  Search,
  Loader2,
  Clock,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { logApi } from "../../Services/api";
import { motion } from "motion/react";

const ACTION_ICONS: Record<string, any> = {
  Login: LogIn,
  Register: UserPlus,
  Appointment: Calendar,
  Payment: CreditCard,
  Order: ShoppingBag,
  Record: FileText,
  default: Activity,
};

const ACTION_COLORS: Record<string, string> = {
  Login: "bg-blue-100 text-blue-600",
  Register: "bg-green-100 text-green-600",
  Appointment: "bg-purple-100 text-purple-600",
  Payment: "bg-orange-100 text-orange-600",
  Order: "bg-pink-100 text-pink-600",
  Record: "bg-teal-100 text-teal-600",
  default: "bg-gray-100 text-gray-600",
};

const FALLBACK_LOGS = [
  {
    id: 1,
    action: "Login",
    details: "Logged in from Chrome on Windows",
    timestamp: "2026-06-29 10:30 AM",
    category: "Login",
  },
  {
    id: 2,
    action: "Appointment Created",
    details: "Created appointment with Dr. Sarah Johnson - Cardiology",
    timestamp: "2026-06-28 03:15 PM",
    category: "Appointment",
  },
  {
    id: 3,
    action: "Payment Successful",
    details: "Payment of Rp 150,000 processed via GoPay",
    timestamp: "2026-06-27 02:45 PM",
    category: "Payment",
  },
  {
    id: 4,
    action: "Order Placed",
    details: "Ordered Paracetamol 500mg × 2 box",
    timestamp: "2026-06-27 02:40 PM",
    category: "Order",
  },
  {
    id: 5,
    action: "Health Record Updated",
    details: "Blood pressure data added: 120/80 mmHg",
    timestamp: "2026-06-26 11:20 AM",
    category: "Record",
  },
  {
    id: 6,
    action: "Login",
    details: "Logged in from Mobile Safari on iPhone",
    timestamp: "2026-06-25 08:00 AM",
    category: "Login",
  },
  {
    id: 7,
    action: "Lab Result Viewed",
    details: "Viewed CBC result from April 2026",
    timestamp: "2026-06-24 04:30 PM",
    category: "Record",
  },
  {
    id: 8,
    action: "Appointment Cancelled",
    details: "Cancelled appointment with Dr. Michael Chen",
    timestamp: "2026-06-23 01:00 PM",
    category: "Appointment",
  },
];

export default function ActivityLogs() {
  const { t } = useLanguage();
  const [logs, setLogs] = useState<any[]>(FALLBACK_LOGS);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await logApi.getByUser();
        if (
          res.success &&
          res.data &&
          Array.isArray(res.data) &&
          res.data.length > 0
        ) {
          setLogs(res.data);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const categories = [
    "all",
    ...Array.from(new Set(FALLBACK_LOGS.map((l) => l.category))),
  ];
  const filtered = logs.filter(
    (log) =>
      (categoryFilter === "all" || log.category === categoryFilter) &&
      ((log.action || "").toLowerCase().includes(search.toLowerCase()) ||
        (log.details || "").toLowerCase().includes(search.toLowerCase())),
  );

  const getIcon = (category: string) =>
    ACTION_ICONS[category] || ACTION_ICONS.default;
  const getColor = (category: string) =>
    ACTION_COLORS[category] || ACTION_COLORS.default;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16">
      {/* Header */}
      <div className="bg-white border-b pt-16 pb-20 px-6 mb-[-4rem]">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#7CB7C5]/10 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5 text-[#7CB7C5]" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900">
                {t("activitylogs.title") || "Activity Logs"}
              </h1>
              <p className="text-slate-400 text-sm">
                {t("activitylogs.subtitle") ||
                  "All your recent account activity"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 relative z-10">
        {/* Filter Bar */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search activity..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-11 bg-slate-50"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="h-11 w-full sm:w-44 bg-slate-50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c === "all" ? "All Categories" : c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            {
              label: "Total Activities",
              value: logs.length,
              color: "text-slate-700",
            },
            {
              label: "Logins",
              value: logs.filter((l) => l.category === "Login").length,
              color: "text-blue-600",
            },
            {
              label: "Appointments",
              value: logs.filter((l) => l.category === "Appointment").length,
              color: "text-purple-600",
            },
            {
              label: "Payments",
              value: logs.filter((l) => l.category === "Payment").length,
              color: "text-orange-600",
            },
          ].map((stat, i) => (
            <div
              key={i}
              className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm text-center"
            >
              <p className={`text-2xl font-black ${stat.color}`}>
                {stat.value}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Log List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-7 h-7 text-[#7CB7C5] animate-spin mr-3" />
            <span className="text-slate-400">Loading activity...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl">
            <Activity className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">No activity found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((log, i) => {
              const Icon = getIcon(log.category || log.action);
              const colorClass = getColor(log.category || log.action);
              return (
                <motion.div
                  key={log.id || i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <Card className="border border-slate-100 rounded-2xl hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colorClass}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <h3 className="font-bold text-slate-800 text-sm">
                              {log.action}
                            </h3>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <Badge
                                variant="outline"
                                className="text-[10px] font-bold border-slate-200 text-slate-500"
                              >
                                {log.category || "Activity"}
                              </Badge>
                              <span className="text-xs text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {log.timestamp}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-slate-500 mt-1">
                            {log.details}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
