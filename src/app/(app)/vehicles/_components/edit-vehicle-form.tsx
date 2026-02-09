
'use client';

import { useState, useEffect, useMemo } from 'react';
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

type EditVehicleFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onVehicleUpdated: (vehicle: Vehicle) => void;
  vehicle: Vehicle | null;
  customers: Customer[];
};

export function EditVehicleForm({ isOpen, onOpenChange, onVehicleUpdated, vehicle, customers }: EditVehicleFormProps) {
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [vin, setVin] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');

  useEffect(() => {
    if (vehicle) {
      setMake(vehicle.make);
      setModel(vehicle.model);
      setYear(vehicle.year.toString());
      setVin(vehicle.vin);
      setCustomerId(vehicle.customerId);
      setCustomerSearch(''); // Reset search on new vehicle
    }
  }, [vehicle]);

  const sortedAndFilteredCustomers = useMemo(() => {
    const filtered = (customers || []).filter(c => 
        c.name.toLowerCase().includes(customerSearch.toLowerCase())
    );
    return filtered.sort((a, b) => a.name.localeCompare(b.name));
  }, [customers, customerSearch]);

  if (!vehicle) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!make || !model || !year || !customerId || !vehicle) return;
    
    const updatedVehicle: Vehicle = {
        ...vehicle,
        make,
        model,
        year: parseInt(year),
        vin,
        customerId,
    };
    
    onVehicleUpdated(updatedVehicle);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[425px]"
        onPointerDownOutside={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest('[data-radix-select-content]')) {
            e.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>Edit Vehicle</DialogTitle>
          <DialogDescription>
            Update the vehicle's details below.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="owner-search" className="text-right">
                Owner
              </Label>
              <div className="col-span-3 space-y-2">
                <Input
                    id="owner-search"
                    placeholder="Search for a customer..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                />
                <Select onValueChange={setCustomerId} value={customerId} required>
                    <SelectTrigger>
                    <SelectValue placeholder="Select an owner" />
                    </SelectTrigger>
                    <SelectContent>
                    {sortedAndFilteredCustomers.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                    </SelectContent>
                </Select>
              </div>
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
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
