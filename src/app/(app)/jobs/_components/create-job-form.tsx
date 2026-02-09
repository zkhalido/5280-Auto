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
import { format, setHours, setMinutes } from 'date-fns';

type CreateJobFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onJobCreated: (job: Omit<Job, 'id'>) => void;
  customers: Customer[];
  vehicles: Vehicle[]; // Pass all vehicles, we will filter
  isScheduling?: boolean;
};

const timeSlots = Array.from({ length: (18 - 8) * 2 }, (_, i) => {
  const hour = 8 + Math.floor(i / 2);
  const minute = i % 2 === 0 ? '00' : '30';
  return `${String(hour).padStart(2, '0')}:${minute}`;
});


export function CreateJobForm({ isOpen, onOpenChange, onJobCreated, customers, isScheduling = false }: CreateJobFormProps) {
  const db = useFirestore();
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedVehicle, setSelectedVehicle] = useState<string>('');
  const [description, setDescription] = useState('');
  const [createdAt, setCreatedAt] = useState<Date | undefined>(new Date());
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>();
  const [scheduledTime, setScheduledTime] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState('1');
  const [customerVehicles, setCustomerVehicles] = useState<Vehicle[]>([]);
  const [shopTaskVehicle, setShopTaskVehicle] = useState<Vehicle | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [formError, setFormError] = useState('');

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
        setScheduledDate(isScheduling ? new Date() : undefined);
        setScheduledTime('');
        setEstimatedDuration('1');
        setFormError('');
    }
  }, [isOpen, isScheduling]);

  const sortedAndFilteredCustomers = useMemo(() => {
    const filtered = (customers || []).filter(c => 
        c.name.toLowerCase().includes(customerSearch.toLowerCase())
    );
    return filtered.sort((a, b) => a.name.localeCompare(b.name));
  }, [customers, customerSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!selectedCustomer || !selectedVehicle || !description || !createdAt) return;
    
    if (isScheduling && (!scheduledDate || !scheduledTime)) {
      setFormError('A schedule date and time are required.');
      return;
    }

    let scheduledAtISO: string | undefined;
    if (scheduledDate && scheduledTime) {
        const [hours, minutes] = scheduledTime.split(':').map(Number);
        let scheduledDateTime = setHours(scheduledDate, hours);
        scheduledDateTime = setMinutes(scheduledDateTime, minutes);
        scheduledAtISO = scheduledDateTime.toISOString();
    }
    
    const newJob: Omit<Job, 'id'> = {
        customerId: selectedCustomer,
        vehicleId: selectedVehicle,
        description,
        status: 'Estimate',
        assignedTechnician: 'Unassigned',
        technicianAvatarUrl: '',
        createdAt: createdAt.toISOString(),
        notes: [],
        parts: [],
        labor: [],
        invoiceId: `inv_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        taxable: false,
        ...(scheduledAtISO && { scheduledAt: scheduledAtISO }),
        estimatedDuration: parseFloat(estimatedDuration) || 1,
    };
    
    onJobCreated(newJob);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Job</DialogTitle>
          <DialogDescription>
            Fill in the details below to create a new job.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="customer-search">Customer</Label>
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
            <div className="space-y-2">
              <Label htmlFor="vehicle">Vehicle</Label>
              <Select onValueChange={setSelectedVehicle} value={selectedVehicle} disabled={!selectedCustomer}>
                <SelectTrigger>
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
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Oil change and tire rotation"
              />
            </div>
             <div className="space-y-2">
              <Label>Scheduled Appointment</Label>
              <div className="grid grid-cols-2 gap-2">
                <DatePicker date={scheduledDate} setDate={setScheduledDate} />
                <Select onValueChange={setScheduledTime} value={scheduledTime}>
                    <SelectTrigger>
                        <SelectValue placeholder="Time" />
                    </SelectTrigger>
                    <SelectContent>
                        {timeSlots.map(time => (
                            <SelectItem key={time} value={time}>{format(new Date(`1970-01-01T${time}`), 'h:mm a')}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              </div>
            </div>
             <div className="space-y-2">
              <Label htmlFor="duration">Estimated Duration (hours)</Label>
              <Input
                id="duration"
                type="number"
                value={estimatedDuration}
                onChange={(e) => setEstimatedDuration(e.target.value)}
                min="0.5"
                step="0.5"
              />
            </div>
          </div>
          {formError && <p className="text-sm font-medium text-destructive">{formError}</p>}
          <DialogFooter className="pt-4">
            <Button type="submit">Create Job</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
