
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';


const LABOR_RATE_KEY = '5280-labor-rate';
const TAX_RATE_KEY = '5280-tax-rate';
const SHOP_ADDRESS_KEY = '5280-shop-address';
const SHOP_PHONE_KEY = '5280-shop-phone';

const DEFAULT_LABOR_RATE = 150;
const DEFAULT_TAX_RATE = 8;
const DEFAULT_SHOP_ADDRESS = '332 Norfolk St Unit C\nAurora CO 80011';
const DEFAULT_SHOP_PHONE = '(720) 235-9449';

export default function SettingsPage() {
  const [laborRate, setLaborRate] = useState<number | string>('');
  const [taxRate, setTaxRate] = useState<number | string>('');
  const [shopAddress, setShopAddress] = useState('');
  const [shopPhone, setShopPhone] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const savedLaborRate = localStorage.getItem(LABOR_RATE_KEY);
    const savedTaxRate = localStorage.getItem(TAX_RATE_KEY);
    const savedAddress = localStorage.getItem(SHOP_ADDRESS_KEY);
    const savedPhone = localStorage.getItem(SHOP_PHONE_KEY);

    setLaborRate(savedLaborRate ? parseFloat(savedLaborRate) : DEFAULT_LABOR_RATE);
    setTaxRate(savedTaxRate ? parseFloat(savedTaxRate) : DEFAULT_TAX_RATE);
    setShopAddress(savedAddress || DEFAULT_SHOP_ADDRESS);
    setShopPhone(savedPhone || DEFAULT_SHOP_PHONE);
  }, []);

  const handleSave = () => {
    const laborRateAsNumber = typeof laborRate === 'string' ? parseFloat(laborRate) : laborRate;
    if (isNaN(laborRateAsNumber) || laborRateAsNumber < 0) {
        toast({
            variant: 'destructive',
            title: 'Invalid Labor Rate',
            description: 'Please enter a valid, non-negative number for the labor rate.',
        });
        return;
    }
    
    const taxRateAsNumber = typeof taxRate === 'string' ? parseFloat(taxRate) : taxRate;
    if (isNaN(taxRateAsNumber) || taxRateAsNumber < 0) {
        toast({
            variant: 'destructive',
            title: 'Invalid Tax Rate',
            description: 'Please enter a valid, non-negative number for the tax rate.',
        });
        return;
    }

    localStorage.setItem(LABOR_RATE_KEY, laborRateAsNumber.toString());
    localStorage.setItem(TAX_RATE_KEY, taxRateAsNumber.toString());
    localStorage.setItem(SHOP_ADDRESS_KEY, shopAddress);
    localStorage.setItem(SHOP_PHONE_KEY, shopPhone);
    
    setLaborRate(laborRateAsNumber);
    setTaxRate(taxRateAsNumber);

    toast({
        title: 'Settings Saved',
        description: 'Your settings have been updated.',
    });
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
      <Card>
        <CardHeader>
          <CardTitle>Business Settings</CardTitle>
          <CardDescription>
            Manage your shop's rates, address, and contact information.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
           <div className="space-y-2 max-w-sm">
            <Label htmlFor="shop-address">Shop Address</Label>
            <Textarea
              id="shop-address"
              value={shopAddress}
              onChange={(e) => setShopAddress(e.target.value)}
              placeholder="e.g., 123 Main St, Anytown USA"
              rows={3}
            />
            <p className="text-xs text-muted-foreground">This address will appear on invoices.</p>
          </div>

          <Separator />
          
          <div className="space-y-2 max-w-sm">
            <Label htmlFor="shop-phone">Shop Phone Number</Label>
            <Input
              id="shop-phone"
              type="text"
              value={shopPhone}
              onChange={(e) => setShopPhone(e.target.value)}
              placeholder="e.g., (555) 123-4567"
            />
            <p className="text-xs text-muted-foreground">This phone number will appear on invoices and the landing page.</p>
          </div>
          
          <Separator />

          <div className="space-y-2 max-w-sm">
            <Label htmlFor="labor-rate">Hourly Labor Rate ($)</Label>
            <Input
              id="labor-rate"
              type="number"
              value={laborRate}
              onChange={(e) => setLaborRate(e.target.value)}
              placeholder="e.g., 150"
              min="0"
              step="0.01"
            />
             <p className="text-xs text-muted-foreground">Used to calculate estimated job costs.</p>
          </div>
          
          <Separator />

          <div className="space-y-2 max-w-sm">
            <Label htmlFor="tax-rate">Sales Tax Rate (%)</Label>
            <Input
              id="tax-rate"
              type="number"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              placeholder="e.g., 8.00"
              min="0"
              step="0.01"
            />
            <p className="text-xs text-muted-foreground">Used to calculate sales tax on parts.</p>
          </div>

        </CardContent>
      </Card>
       <div className="mt-6 flex justify-start">
         <Button onClick={handleSave}>Save All Settings</Button>
      </div>
    </div>
  );
}
