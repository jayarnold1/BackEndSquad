import { useState, useEffect } from 'react';
import { useParams } from 'react-router';
import { useCart } from '../context/CartContext';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';
import { Pill, Stethoscope, Droplet, ShoppingCart } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface Medicine {
  id: string;
  name: string;
  price: number;
  stock: number;
  image: string;
}

interface Equipment {
  id: string;
  name: string;
  price: number;
  stock: number;
  image: string;
}

interface BloodStock {
  type: string;
  stock: number;
  unit: string;
}

// Data stok berdasarkan rumah sakit
const getStockByHospital = (hospitalId: string): { medicines: Medicine[]; equipment: Equipment[]; bloodStock: BloodStock[] } => {
  switch (hospitalId) {
    case 'rs1': // Medicare Central
      return {
        medicines: [
          { id: 'm1', name: 'Paracetamol 500mg', price: 15000, stock: 150, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200' },
          { id: 'm2', name: 'Amoxicillin 500mg', price: 25000, stock: 80, image: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=200' },
        ],
        equipment: [
          { id: 'e1', name: 'Digital Thermometer', price: 75000, stock: 45, image: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=200' },
        ],
        bloodStock: [
          { type: 'A+', stock: 25, unit: 'bags' },
          { type: 'O+', stock: 30, unit: 'bags' },
        ]
      };
    case 'rs2': // Branch A
      return {
        medicines: [
          { id: 'm3', name: 'Vitamin C 1000mg', price: 35000, stock: 200, image: 'https://images.unsplash.com/photo-1550572017-4870164d2da4?w=200' },
          { id: 'm4', name: 'Aspirin 100mg', price: 12000, stock: 120, image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=200' },
        ],
        equipment: [
          { id: 'e2', name: 'Blood Pressure Monitor', price: 350000, stock: 20, image: 'https://images.unsplash.com/photo-1615486511262-2ff5a8bb7c40?w=200' },
          { id: 'e3', name: 'Pulse Oximeter', price: 250000, stock: 30, image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=200' },
        ],
        bloodStock: [
          { type: 'B+', stock: 18, unit: 'bags' },
          { type: 'AB+', stock: 15, unit: 'bags' },
        ]
      };
    case 'rs3': // Branch B
      return {
        medicines: [
          { id: 'm1', name: 'Paracetamol 500mg', price: 15000, stock: 80, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200' },
          { id: 'm3', name: 'Vitamin C 1000mg', price: 35000, stock: 120, image: 'https://images.unsplash.com/photo-1550572017-4870164d2da4?w=200' },
        ],
        equipment: [
          { id: 'e4', name: 'First Aid Kit', price: 125000, stock: 25, image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=200' },
        ],
        bloodStock: [
          { type: 'A-', stock: 12, unit: 'bags' },
          { type: 'O-', stock: 10, unit: 'bags' },
        ]
      };
    default: // Default (semua item)
      return {
        medicines: [
          { id: 'm1', name: 'Paracetamol 500mg', price: 15000, stock: 150, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200' },
          { id: 'm2', name: 'Amoxicillin 500mg', price: 25000, stock: 80, image: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=200' },
          { id: 'm3', name: 'Vitamin C 1000mg', price: 35000, stock: 200, image: 'https://images.unsplash.com/photo-1550572017-4870164d2da4?w=200' },
          { id: 'm4', name: 'Aspirin 100mg', price: 12000, stock: 120, image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=200' },
        ],
        equipment: [
          { id: 'e1', name: 'Digital Thermometer', price: 75000, stock: 45, image: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=200' },
          { id: 'e2', name: 'Blood Pressure Monitor', price: 350000, stock: 20, image: 'https://images.unsplash.com/photo-1615486511262-2ff5a8bb7c40?w=200' },
          { id: 'e3', name: 'Pulse Oximeter', price: 250000, stock: 30, image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=200' },
          { id: 'e4', name: 'First Aid Kit', price: 125000, stock: 50, image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=200' },
        ],
        bloodStock: [
          { type: 'A+', stock: 25, unit: 'bags' }, { type: 'A-', stock: 12, unit: 'bags' },
          { type: 'B+', stock: 18, unit: 'bags' }, { type: 'B-', stock: 8, unit: 'bags' },
          { type: 'AB+', stock: 15, unit: 'bags' }, { type: 'AB-', stock: 5, unit: 'bags' },
          { type: 'O+', stock: 30, unit: 'bags' }, { type: 'O-', stock: 10, unit: 'bags' },
        ]
      };
  }
};

export default function HospitalOutlet() {
  const { hospitalId } = useParams<{ hospitalId: string }>();
  const { addToCart } = useCart();
  const { t } = useLanguage();

  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [bloodStock, setBloodStock] = useState<BloodStock[]>([]);

  useEffect(() => {
    const data = getStockByHospital(hospitalId || 'default');
    setMedicines(data.medicines);
    setEquipment(data.equipment);
    setBloodStock(data.bloodStock);
  }, [hospitalId]);

  const hospitalName = (() => {
    switch (hospitalId) {
      case 'rs1': return 'Medicare Central Hospital';
      case 'rs2': return 'Medicare Branch A';
      case 'rs3': return 'Medicare Branch B';
      default: return 'Hospital Outlet';
    }
  })();

  const handleAddToCart = (item: any, type: string) => {
    addToCart({ ...item, type });
    toast.success(`${item.name} ${t('hospitalOutlet.addedToCart')}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{hospitalName}</h1>
        <p className="text-gray-600 mb-6">{t('hospitalOutlet.description')}</p>

        <Tabs defaultValue="medicines">
          <TabsList className="mb-6">
            <TabsTrigger value="medicines">{t('hospitalOutlet.tabs.medicines')}</TabsTrigger>
            <TabsTrigger value="equipment">{t('hospitalOutlet.tabs.equipment')}</TabsTrigger>
            <TabsTrigger value="blood">{t('hospitalOutlet.tabs.bloodStock')}</TabsTrigger>
          </TabsList>

          <TabsContent value="medicines">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {medicines.map(item => (
                <Card key={item.id}>
                  <CardContent className="p-4">
                    <img src={item.image} alt={item.name} className="w-full h-40 object-cover rounded-lg mb-3" />
                    <h3 className="font-semibold mb-1">{item.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{t('hospitalOutlet.stock')}: {item.stock}</p>
                    <p className="text-lg font-bold text-[#7CB7C5] mb-3">Rp {item.price.toLocaleString()}</p>
                    <Button
                      onClick={() => handleAddToCart(item, 'medicine')}
                      className="w-full bg-[#7CB7C5] hover:bg-[#6AA6B4]"
                      size="sm"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      {t('hospitalOutlet.addToCart')}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="equipment">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {equipment.map(item => (
                <Card key={item.id}>
                  <CardContent className="p-4">
                    <img src={item.image} alt={item.name} className="w-full h-40 object-cover rounded-lg mb-3" />
                    <h3 className="font-semibold mb-1">{item.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{t('hospitalOutlet.stock')}: {item.stock}</p>
                    <p className="text-lg font-bold text-[#7CB7C5] mb-3">Rp {item.price.toLocaleString()}</p>
                    <Button
                      onClick={() => handleAddToCart(item, 'equipment')}
                      className="w-full bg-[#7CB7C5] hover:bg-[#6AA6B4]"
                      size="sm"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      {t('hospitalOutlet.addToCart')}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="blood">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {bloodStock.map(item => (
                <Card key={item.type}>
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Droplet className="w-8 h-8 text-red-600" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">{item.type}</h3>
                    <p className="text-3xl font-bold text-red-600 mb-1">{item.stock}</p>
                    <p className="text-sm text-gray-600">{item.unit} {t('hospitalOutlet.unitAvailable')}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      onClick={() => toast.info(t('hospitalOutlet.bloodRequestInfo'))}
                    >
                      {t('hospitalOutlet.requestButton')}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}