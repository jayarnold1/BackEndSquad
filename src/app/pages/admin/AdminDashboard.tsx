import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { adminApi } from '../../../Services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import {
  Users, Calendar, Package, Activity, AlertCircle,
  Bell, Lightbulb, MessageSquare, TrendingUp, ChevronRight
} from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [liveStats, setLiveStats] = useState<any>(null);

  useEffect(() => {
    adminApi.getStats().then(res => {
      if (res.success && res.data?.stats) setLiveStats(res.data.stats);
    }).catch(() => {});
  }, []);

  const stats = [
    { title: 'Total Patients', value: '2,543', change: '+12%', icon: Users, color: 'blue', positive: true },
    { title: 'Appointments Today', value: '48', change: '+8%', icon: Calendar, color: 'green', positive: true },
    { title: 'Inventory Items', value: '1,234', change: '-3%', icon: Package, color: 'purple', positive: false },
    { title: 'Active Doctors', value: '42', change: '+2%', icon: Activity, color: 'orange', positive: true },
  ];

  const adminMenus = [
    {
      title: 'Inventory Management',
      desc: 'Manage medicines, equipment, and stock levels',
      icon: Package,
      path: '/admin/inventory',
      color: 'bg-blue-500',
    },
    {
      title: 'Doctor Schedule CMS',
      desc: 'Manage doctor availability and appointment slots',
      icon: Calendar,
      path: '/admin/doctor-schedule',
      color: 'bg-green-500',
    },
    {
      title: 'Send Notification',
      desc: 'Send announcements or alerts to specific users',
      icon: Bell,
      path: '/admin/send-notification',
      color: 'bg-purple-500',
    },
    {
      title: 'Health Tips Management',
      desc: 'Create, edit, and publish health tip articles',
      icon: Lightbulb,
      path: '/admin/tips',
      color: 'bg-yellow-500',
    },
    {
      title: 'Community Moderation',
      desc: 'Review and moderate forum posts and comments',
      icon: MessageSquare,
      path: '/admin/communities',
      color: 'bg-pink-500',
    },
  ];

  const recentActivities = [
    { action: 'New patient registered', time: '5 min ago' },
    { action: 'Appointment scheduled - Dr. Sarah', time: '15 min ago' },
    { action: 'Medicine stock updated', time: '1 hour ago' },
    { action: 'Lab result uploaded', time: '2 hours ago' },
    { action: 'New community post flagged', time: '3 hours ago' },
  ];

  const lowStockItems = [
    { item: 'Paracetamol 500mg', stock: 15, minStock: 50 },
    { item: 'Surgical Masks', stock: 25, minStock: 100 },
    { item: 'Blood Bag A+', stock: 8, minStock: 20 },
  ];

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-1">Admin Dashboard</h1>
          <p className="text-gray-500">Welcome to Medicare Admin Panel</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {stats.map((stat, i) => (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colorMap[stat.color]}`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${stat.positive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                    {stat.change}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Admin Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#7CB7C5]" /> Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {adminMenus.map((menu, i) => (
              <button
                key={i}
                onClick={() => navigate(menu.path)}
                className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-[#7CB7C5]/30 transition-all text-left group"
              >
                <div className={`${menu.color} text-white p-3 rounded-xl flex-shrink-0 group-hover:scale-110 transition-transform`}>
                  <menu.icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm">{menu.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{menu.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 mt-1 flex-shrink-0 group-hover:text-[#7CB7C5] transition-colors" />
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Activities */}
          <Card className="lg:col-span-2 border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Activities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {recentActivities.map((activity, i) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-[#7CB7C5] rounded-full" />
                      <p className="text-sm text-gray-700">{activity.action}</p>
                    </div>
                    <span className="text-xs text-gray-400 whitespace-nowrap ml-2">{activity.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Low Stock Alerts */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500" /> Low Stock
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {lowStockItems.map((item, i) => (
                  <div key={i} className="p-3 bg-red-50 border border-red-100 rounded-xl">
                    <p className="font-semibold text-sm text-gray-800">{item.item}</p>
                    <p className="text-xs text-red-500 mt-0.5">Stock: {item.stock} / Min: {item.minStock}</p>
                    <div className="mt-2 h-1.5 bg-red-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-400 rounded-full"
                        style={{ width: `${Math.min(100, (item.stock / item.minStock) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => navigate('/admin/inventory')}
                >
                  Manage Inventory
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
