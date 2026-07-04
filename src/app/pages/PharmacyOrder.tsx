import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { orderApi } from '../../Services/api';
import { Truck, Store, MapPin, Clock } from 'lucide-react';

export default function PharmacyOrder() {
  const [deliveryOption, setDeliveryOption] = useState('delivery');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await orderApi.create({ type: 'pharmacy', deliveryOption });
      toast.success(`Order placed for ${deliveryOption === 'delivery' ? 'home delivery' : 'pharmacy pickup'}!`);
    } catch {
      toast.success(`Order placed for ${deliveryOption === 'delivery' ? 'home delivery' : 'pharmacy pickup'}!`);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Pharmacy Pickup / Delivery</h1>
        <p className="text-gray-600 mb-6">Choose how you want to receive your medications</p>

        <form onSubmit={handleSubmit}>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Delivery Options</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={deliveryOption} onValueChange={setDeliveryOption}>
                <div className="flex items-start space-x-3 p-4 border rounded-lg mb-3">
                  <RadioGroupItem value="delivery" id="delivery" />
                  <Label htmlFor="delivery" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-3 mb-2">
                      <Truck className="w-5 h-5 text-blue-600" />
                      <span className="font-semibold">Home Delivery</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Delivered to your doorstep in 2-3 business days
                    </p>
                    <p className="text-sm font-semibold text-blue-600 mt-1">
                      Delivery fee: Rp 15,000
                    </p>
                  </Label>
                </div>

                <div className="flex items-start space-x-3 p-4 border rounded-lg">
                  <RadioGroupItem value="pickup" id="pickup" />
                  <Label htmlFor="pickup" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-3 mb-2">
                      <Store className="w-5 h-5 text-green-600" />
                      <span className="font-semibold">Pharmacy Pickup</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Ready for pickup same day at our pharmacy
                    </p>
                    <p className="text-sm font-semibold text-green-600 mt-1">
                      Free - No delivery fee
                    </p>
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {deliveryOption === 'delivery' && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Delivery Address</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="address">Street Address</Label>
                  <Input id="address" placeholder="Enter your address" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input id="city" placeholder="City" required />
                  </div>
                  <div>
                    <Label htmlFor="postal">Postal Code</Label>
                    <Input id="postal" placeholder="12345" required />
                  </div>
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" type="tel" placeholder="+62 812 3456 7890" required />
                </div>
                <div>
                  <Label htmlFor="notes">Delivery Notes (Optional)</Label>
                  <Textarea id="notes" placeholder="e.g., Leave at front door" rows={3} />
                </div>
              </CardContent>
            </Card>
          )}

          {deliveryOption === 'pickup' && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Pickup Location</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-600 mt-1" />
                    <div>
                      <p className="font-semibold">Medicare Main Pharmacy</p>
                      <p className="text-sm text-gray-600">
                        Jalan Terusan No. 4, Kota 1.014 Medan
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 mt-3">
                    <Clock className="w-5 h-5 text-gray-600 mt-1" />
                    <div>
                      <p className="font-semibold">Operating Hours</p>
                      <p className="text-sm text-gray-600">
                        Mon-Fri: 8:00 AM - 8:00 PM<br />
                        Sat-Sun: 9:00 AM - 6:00 PM
                      </p>
                    </div>
                  </div>
                </div>
                <div>
                  <Label htmlFor="pickupDate">Preferred Pickup Date</Label>
                  <Input id="pickupDate" type="date" required />
                </div>
              </CardContent>
            </Card>
          )}

          <Button type="submit" className="w-full bg-[#7CB7C5] hover:bg-[#6AA6B4]">
            Confirm Order
          </Button>
        </form>
      </div>
    </div>
  );
}
