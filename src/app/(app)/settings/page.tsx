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

const LABOR_RATE_KEY = '5280-labor-rate';
const DEFAULT_LABOR_RATE = 150;

export default function SettingsPage() {
  const [laborRate, setLaborRate] = useState<number | string>('');
  const { toast } = useToast();

  useEffect(() => {
    const savedRate = localStorage.getItem(LABOR_RATE_KEY);
    setLaborRate(savedRate ? parseFloat(savedRate) : DEFAULT_LABOR_RATE);
  }, []);

  const handleSave = () => {
    const rateAsNumber = typeof laborRate === 'string' ? parseFloat(laborRate) : laborRate;
    if (isNaN(rateAsNumber) || rateAsNumber < 0) {
        toast({
            variant: 'destructive',
            title: 'Invalid Rate',
            description: 'Please enter a valid, non-negative number for the labor rate.',
        });
        return;
    }
    localStorage.setItem(LABOR_RATE_KEY, rateAsNumber.toString());
    setLaborRate(rateAsNumber);
    toast({
        title: 'Settings Saved',
        description: `Your hourly labor rate has been updated to $${rateAsNumber.toFixed(2)}.`,
    });
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
      <Card>
        <CardHeader>
          <CardTitle>Labor Rate</CardTitle>
          <CardDescription>
            Set the hourly labor rate for your shop. This will be used to calculate estimated job costs.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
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
          </div>
          <Button onClick={handleSave}>Save Settings</Button>
        </CardContent>
      </Card>
    </div>
  );
}
