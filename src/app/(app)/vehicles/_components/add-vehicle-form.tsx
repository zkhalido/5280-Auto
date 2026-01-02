'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import type { Customer, Vehicle } from '@/lib/types';

type AddVehicleFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onVehicleAdded: (vehicle: Omit<Vehicle, 'id'>) => void;
  customers: Customer[];
};

export function AddVehicleForm({ isOpen, onOpenChange, onVehicleAdded, customers }: AddVehicleFormProps) {
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [vin, setVin] = useState('');
  const [customerId, setCustomerId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!make || !model || !year || !customerId) return;
    
    const newVehicle: Omit<Vehicle, 'id'> = {
        make,
        model,
        year: parseInt(year),
        vin,
        customerId,
        serviceHistory: [],
    };
    
    onVehicleAdded(newVehicle);
    onOpenChange(false);
    // Reset form
    setMake('');
    setModel('');
    setYear('');
    setVin('');
    setCustomerId('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Vehicle</DialogTitle>
          <DialogDescription>
            Fill in the vehicle's details below.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="owner" className="text-right">
                Owner
              </Label>
              <Select onValueChange={setCustomerId} value={customerId} required>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select an owner" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="make" className="text-right">
                Make
              </Label>
              <Input id="make" value={make} onChange={(e) => setMake(e.target.value)} className="col-span-3" placeholder="Toyota" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="model" className="text-right">
                Model
              </Label>
              <Input id="model" value={model} onChange={(e) => setModel(e.target.value)} className="col-span-3" placeholder="Camry" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="year" className="text-right">
                Year
              </Label>
              <Input id="year" type="number" value={year} onChange={(e) => setYear(e.target.value)} className="col-span-3" placeholder="2023" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="vin" className="text-right">
                VIN
              </Label>
              <Input id="vin" value={vin} onChange={(e) => setVin(e.target.value)} className="col-span-3" placeholder="1T1BF1FK7K..." />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">Add Vehicle</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
