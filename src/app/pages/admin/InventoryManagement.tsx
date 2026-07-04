import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { toast } from 'sonner';
import { adminApi } from '../../../Services/api';
import { Plus, Minus, Edit, Trash2 } from 'lucide-react';

export default function InventoryManagement() {
  const [medicines, setMedicines] = useState([
    { id: 1, name: 'Paracetamol 500mg', stock: 150, minStock: 50, price: 15000 },
    { id: 2, name: 'Amoxicillin 500mg', stock: 80, minStock: 30, price: 25000 },
    { id: 3, name: 'Vitamin C 1000mg', stock: 200, minStock: 100, price: 35000 },
  ]);

  const [equipment, setEquipment] = useState([
    { id: 1, name: 'Digital Thermometer', stock: 45, minStock: 20, price: 75000 },
    { id: 2, name: 'Blood Pressure Monitor', stock: 20, minStock: 10, price: 350000 },
    { id: 3, name: 'Pulse Oximeter', stock: 30, minStock: 15, price: 250000 },
  ]);

  const [bloodStock, setBloodStock] = useState([
    { type: 'A+', stock: 25, minStock: 15 },
    { type: 'B+', stock: 18, minStock: 10 },
    { type: 'O+', stock: 30, minStock: 20 },
    { type: 'AB+', stock: 15, minStock: 10 },
  ]);

  useEffect(() => {
    adminApi.getInventory().then(res => {
      if (res.success && res.data) {
        if (res.data.medicines?.length) setMedicines(res.data.medicines);
        if (res.data.equipment?.length) setEquipment(res.data.equipment);
        if (res.data.bloodStock?.length) setBloodStock(res.data.bloodStock);
      }
    }).catch(() => {});
  }, []);

  const updateStock = (id: number, change: number, type: 'medicine' | 'equipment') => {
    if (type === 'medicine') {
      setMedicines(prev => prev.map(item =>
        item.id === id ? { ...item, stock: Math.max(0, item.stock + change) } : item
      ));
    } else {
      setEquipment(prev => prev.map(item =>
        item.id === id ? { ...item, stock: Math.max(0, item.stock + change) } : item
      ));
    }
    toast.success('Stock updated successfully');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Inventory Management</h1>
        <p className="text-gray-600 mb-6">Manage stock levels for medicines, equipment, and blood</p>

        <Tabs defaultValue="medicines">
          <TabsList>
            <TabsTrigger value="medicines">Medicines</TabsTrigger>
            <TabsTrigger value="equipment">Medical Equipment</TabsTrigger>
            <TabsTrigger value="blood">Blood Stock</TabsTrigger>
          </TabsList>

          <TabsContent value="medicines" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Medicine Inventory</CardTitle>
                  <Button className="bg-[#7CB7C5] hover:bg-[#6AA6B4]">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Medicine
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {medicines.map(item => (
                    <div key={item.id} className={`p-4 border rounded-lg ${item.stock < item.minStock ? 'bg-red-50 border-red-200' : ''}`}>
                      <div className="flex justify-between items-center">
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.name}</h3>
                          <div className="flex gap-4 text-sm text-gray-600 mt-1">
                            <span>Stock: {item.stock}</span>
                            <span>Min: {item.minStock}</span>
                            <span>Price: Rp {item.price.toLocaleString()}</span>
                          </div>
                          {item.stock < item.minStock && (
                            <p className="text-xs text-red-600 mt-1">⚠️ Low stock - reorder needed</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateStock(item.id, -10, 'medicine')}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="w-12 text-center font-semibold">{item.stock}</span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateStock(item.id, 10, 'medicine')}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="equipment" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Equipment Inventory</CardTitle>
                  <Button className="bg-[#7CB7C5] hover:bg-[#6AA6B4]">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Equipment
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {equipment.map(item => (
                    <div key={item.id} className={`p-4 border rounded-lg ${item.stock < item.minStock ? 'bg-red-50 border-red-200' : ''}`}>
                      <div className="flex justify-between items-center">
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.name}</h3>
                          <div className="flex gap-4 text-sm text-gray-600 mt-1">
                            <span>Stock: {item.stock}</span>
                            <span>Min: {item.minStock}</span>
                            <span>Price: Rp {item.price.toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateStock(item.id, -5, 'equipment')}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="w-12 text-center font-semibold">{item.stock}</span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateStock(item.id, 5, 'equipment')}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="blood" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Blood Stock Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {bloodStock.map(item => (
                    <div key={item.type} className={`p-4 border rounded-lg text-center ${item.stock < item.minStock ? 'bg-red-50 border-red-200' : ''}`}>
                      <h3 className="text-2xl font-bold text-red-600 mb-2">{item.type}</h3>
                      <p className="text-3xl font-bold mb-2">{item.stock}</p>
                      <p className="text-sm text-gray-600 mb-3">bags</p>
                      <div className="flex gap-1 justify-center">
                        <Button size="sm" variant="outline">
                          <Minus className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      {item.stock < item.minStock && (
                        <p className="text-xs text-red-600 mt-2">Low stock</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
