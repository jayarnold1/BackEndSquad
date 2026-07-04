import { useState, useEffect } from "react";
import { Card, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";
import {
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Lightbulb,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../../../Services/api";

export interface HealthTip {
  id: string;
  title: string;
  category: string;
  image: string;
  date: string;
  link: string;
  excerpt?: string;
}

const DEFAULT_TIPS: HealthTip[] = [
  {
    id: "1",
    title: "8 Foods to Prevent Anemia",
    category: "Nutrition",
    image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400",
    date: "2023-11-09",
    link: "https://geetanjalimedicalnutritionclinic.com/foods-to-help-you-fight-anemia/",
  },
  {
    id: "2",
    title: "Healthy Diet for Hepatitis",
    category: "Nutrition",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400",
    date: "2023-11-09",
    link: "https://www.medicalnewstoday.com/articles/diet-for-hepatitis-b",
  },
  {
    id: "3",
    title: "Protein-Rich Foods for Your Body",
    category: "Nutrition",
    image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400",
    date: "2023-11-09",
    link: "https://www.healthline.com/nutrition/high-protein-foods",
  },
  {
    id: "4",
    title: "10 Tips for Better Sleep",
    category: "Lifestyle",
    image: "https://images.unsplash.com/photo-1541480601022-2308c0f02487?w=400",
    date: "2023-11-08",
    link: "https://blog.calm.com/blog/tips-for-better-sleep",
  },
  {
    id: "5",
    title: "Exercise for Diabetes Management",
    category: "Exercise",
    image: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=400",
    date: "2023-11-07",
    link: "https://diabetes.org/health-wellness/fitness",
  },
  {
    id: "6",
    title: "Heart Health Care Tips",
    category: "Cardiology",
    image: "https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=400",
    date: "2023-11-06",
    link: "https://www.healthline.com/health/healthy-heart-tips",
  },
];

const CATEGORIES = [
  "Nutrition",
  "Lifestyle",
  "Exercise",
  "Cardiology",
  "Vision",
  "Mental Health",
];
const STORAGE_KEY = "healthTipsAdmin";

const loadFromStorage = (): HealthTip[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return DEFAULT_TIPS;
};

const saveToStorage = (tips: HealthTip[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tips));
  } catch {}
};

export default function AdminTipsManagement() {
  const [tips, setTips] = useState<HealthTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTip, setEditingTip] = useState<HealthTip | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    category: "Nutrition",
    image: "",
    date: new Date().toISOString().split("T")[0],
    link: "",
    excerpt: "",
  });

  useEffect(() => {
    const fetchTips = async () => {
      try {
        const res = await adminApi.getHealthTips();
        if (
          res.success &&
          res.data &&
          Array.isArray(res.data) &&
          res.data.length > 0
        ) {
          setTips(res.data);
        } else {
          setTips(loadFromStorage());
        }
      } catch {
        setTips(loadFromStorage());
      } finally {
        setLoading(false);
      }
    };
    fetchTips();
  }, []);

  const persistTips = (newTips: HealthTip[]) => {
    setTips(newTips);
    saveToStorage(newTips);
  };

  const resetForm = () => {
    setFormData({
      title: "",
      category: "Nutrition",
      image: "",
      date: new Date().toISOString().split("T")[0],
      link: "",
      excerpt: "",
    });
    setEditingTip(null);
  };

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.link.trim()) {
      toast.error("Title and link are required");
      return;
    }

    if (editingTip) {
      const updated = tips.map((t) =>
        t.id === editingTip.id ? { ...formData, id: editingTip.id } : t,
      );
      persistTips(updated);
      try {
        await adminApi.updateHealthTip(parseInt(editingTip.id, 10), formData);
      } catch {}
      toast.success("Health tip updated!");
    } else {
      const newTip: HealthTip = { ...formData, id: Date.now().toString() };
      const updated = [newTip, ...tips];
      persistTips(updated);
      try {
        await adminApi.createHealthTip(formData);
      } catch {}
      toast.success("Health tip added!");
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleEdit = (tip: HealthTip) => {
    setEditingTip(tip);
    setFormData({
      title: tip.title,
      category: tip.category,
      image: tip.image,
      date: tip.date,
      link: tip.link,
      excerpt: tip.excerpt || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this health tip?")) return;
    const updated = tips.filter((t) => t.id !== id);
    persistTips(updated);
    try {
      await adminApi.deleteHealthTip(parseInt(id));
    } catch {}
    toast.success("Health tip deleted");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Manage Health Tips
              </h1>
              <p className="text-sm text-gray-500">{tips.length} tips total</p>
            </div>
          </div>

          <Dialog
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) resetForm();
            }}
          >
            <DialogTrigger asChild>
              <Button className="bg-[#7CB7C5] hover:bg-[#6AA6B4] gap-2">
                <Plus className="w-4 h-4" /> Add New Tip
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  {editingTip ? "Edit Health Tip" : "Add New Health Tip"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div>
                  <Label>Title *</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="e.g. 8 Foods to Prevent Anemia"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <select
                    className="w-full border rounded-lg p-2 mt-1 text-sm"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>Image URL</Label>
                  <Input
                    value={formData.image}
                    onChange={(e) =>
                      setFormData({ ...formData, image: e.target.value })
                    }
                    placeholder="https://images.unsplash.com/..."
                    className="mt-1"
                  />
                  {formData.image && (
                    <img
                      src={formData.image}
                      alt="preview"
                      className="mt-2 h-24 w-full object-cover rounded-lg"
                    />
                  )}
                </div>
                <div>
                  <Label>Short Description</Label>
                  <Input
                    value={formData.excerpt}
                    onChange={(e) =>
                      setFormData({ ...formData, excerpt: e.target.value })
                    }
                    placeholder="Brief summary of the tip..."
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Article Link *</Label>
                  <Input
                    value={formData.link}
                    onChange={(e) =>
                      setFormData({ ...formData, link: e.target.value })
                    }
                    placeholder="https://..."
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={handleSubmit}
                    className="flex-1 bg-[#7CB7C5] hover:bg-[#6AA6B4]"
                  >
                    {editingTip ? "Update Tip" : "Create Tip"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsDialogOpen(false);
                      resetForm();
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-7 h-7 text-[#7CB7C5] animate-spin mr-3" />
            <span className="text-gray-500">Loading tips...</span>
          </div>
        ) : tips.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Lightbulb className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">
              No health tips yet. Add your first tip!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tips.map((tip) => (
              <Card
                key={tip.id}
                className="overflow-hidden hover:shadow-lg transition-shadow border-0 shadow-sm"
              >
                <div className="relative h-44 overflow-hidden bg-gray-100">
                  {tip.image ? (
                    <img
                      src={tip.image}
                      alt={tip.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Lightbulb className="w-10 h-10 text-gray-300" />
                    </div>
                  )}
                  <div className="absolute top-2 left-2">
                    <span className="bg-white/90 text-[#7CB7C5] text-[10px] font-bold px-2 py-1 rounded-full uppercase">
                      {tip.category}
                    </span>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h3 className="font-bold text-gray-800 text-sm leading-tight line-clamp-2 flex-1">
                      {tip.title}
                    </h3>
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        onClick={() => handleEdit(tip)}
                        className="p-1.5 hover:bg-gray-100 rounded-lg transition"
                        title="Edit"
                      >
                        <Edit className="w-3.5 h-3.5 text-gray-500" />
                      </button>
                      <button
                        onClick={() => handleDelete(tip.id)}
                        className="p-1.5 hover:bg-red-50 rounded-lg transition"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      </button>
                    </div>
                  </div>
                  {tip.excerpt && (
                    <p className="text-xs text-gray-500 mb-2 line-clamp-2">
                      {tip.excerpt}
                    </p>
                  )}
                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-50">
                    <span className="text-xs text-gray-400">{tip.date}</span>
                    <a
                      href={tip.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#7CB7C5] text-xs flex items-center gap-1 hover:underline font-medium"
                    >
                      Read <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
