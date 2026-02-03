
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectSeparator,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import type { Customer, Vehicle, Job } from '@/lib/types';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore } from '@/firebase';
import { getVehiclesByCustomer, getVehicle } from '@/lib/data';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';

type CreateJobFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onJobCreated: (job: Omit<Job, 'id'>) => void;
  customers: Customer[];
  vehicles: Vehicle[]; // Pass all vehicles, we will filter
};

export function CreateJobForm({ isOpen, onOpenChange, onJobCreated, customers }: CreateJobFormProps) {
  const db = useFirestore();
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedVehicle, setSelectedVehicle] = useState<string>('');
  const [description, setDescription] = useState('');
  const [createdAt, setCreatedAt] = useState<Date | undefined>(new Date());
  const [customerVehicles, setCustomerVehicles] = useState<Vehicle[]>([]);
  const [shopTaskVehicle, setShopTaskVehicle] = useState<Vehicle | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');

  useEffect(() => {
    if (db) {
        const fetchShopTaskVehicle = async () => {
            const vehicle = await getVehicle(db, 'shop-task-vehicle');
            if (vehicle) {
                setShopTaskVehicle(vehicle);
            }
        };
        fetchShopTaskVehicle();
    }
  }, [db]);


  useEffect(() => {
    if (selectedCustomer && db) {
      getVehiclesByCustomer(db, selectedCustomer).then(setCustomerVehicles);
    } else {
      setCustomerVehicles([]);
    }
    // Reset vehicle selection when customer changes
    setSelectedVehicle('');
  }, [selectedCustomer, db]);
  
  // Reset form state when dialog opens
  useEffect(() => {
    if (isOpen) {
        setCreatedAt(new Date());
        setSelectedCustomer('');
        setSelectedVehicle('');
        setDescription('');
        setCustomerSearch('');
    }
  }, [isOpen]);

  const sortedAndFilteredCustomers = useMemo(() => {
    const filtered = (customers || []).filter(c => 
        c.name.toLowerCase().includes(customerSearch.toLowerCase())
    );
    return filtered.sort((a, b) => a.name.localeCompare(b.name));
  }, [customers, customerSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !selectedVehicle || !description || !createdAt) return;
    
    const newJob: Omit<Job, 'id'> = {
        customerId: selectedCustomer,
        vehicleId: selectedVehicle,
        description,
        status: 'In Progress',
        assignedTechnician: 'Unassigned',
        technicianAvatarUrl: '',
        createdAt: createdAt.toISOString(),
        notes: [],
        parts: [],
        labor: [],
        invoiceId: `inv_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        taxable: false,
    };
    
    onJobCreated(newJob);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Job</DialogTitle>
          <DialogDescription>
            Fill in the details below to create a new job.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="customer-search" className="text-right">
                Customer
              </Label>
              <div className="col-span-3 space-y-2">
                <Input
                    id="customer-search"
                    placeholder="Search for a customer..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                />
                <Select onValueChange={setSelectedCustomer} value={selectedCustomer}>
                    <SelectTrigger>
                    <SelectValue placeholder="Select a customer" />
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
              <Label htmlFor="vehicle" className="text-right">
                Vehicle
              </Label>
              <Select onValueChange={setSelectedVehicle} value={selectedVehicle} disabled={!selectedCustomer}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a vehicle" />
                </SelectTrigger>
                <SelectContent>
                  {customerVehicles.map(v => (
                    <SelectItem key={v.id} value={v.id}>{v.year} {v.make} {v.model}</SelectItem>
                  ))}
                  {customerVehicles.length > 0 && shopTaskVehicle && <SelectSeparator />}
                  {shopTaskVehicle && (
                    <SelectItem key={shopTaskVehicle.id} value={shopTaskVehicle.id}>
                        {shopTaskVehicle.make} {shopTaskVehicle.model} (Not vehicle-specific)
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="description" className="text-right pt-2">
                Description
              </Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="col-span-3"
                placeholder="e.g. Oil change and tire rotation"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="date" className="text-right">
                Date
              </Label>
              <DatePicker date={createdAt} setDate={setCreatedAt} className="col-span-3" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">Create Job</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
