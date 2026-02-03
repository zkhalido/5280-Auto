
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
import type { Customer, Vehicle, Job, JobNote } from '@/lib/types';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore } from '@/firebase';
import { getVehiclesByCustomer } from '@/lib/data';
import { DatePicker } from '@/components/ui/date-picker';

type EditJobFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onJobUpdated: (job: Job) => void;
  job: Job | null;
  customers: Customer[];
  vehicles: Vehicle[];
};

export function EditJobForm({ isOpen, onOpenChange, onJobUpdated, job, customers }: EditJobFormProps) {
  const db = useFirestore();
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedVehicle, setSelectedVehicle] = useState<string>('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<Job['status']>('In Progress');
  const [createdAt, setCreatedAt] = useState<Date | undefined>();
  const [customerVehicles, setCustomerVehicles] = useState<Vehicle[]>([]);
  const [customerSearch, setCustomerSearch] = useState('');

  useEffect(() => {
    if (job) {
      setSelectedCustomer(job.customerId);
      setSelectedVehicle(job.vehicleId);
      setDescription(job.description);
      setStatus(job.status);
      setCreatedAt(new Date(job.createdAt));
      setCustomerSearch(''); // Reset search on new job
    }
  }, [job]);

  useEffect(() => {
    if (selectedCustomer && db) {
      getVehiclesByCustomer(db, selectedCustomer).then(setCustomerVehicles);
    } else {
      setCustomerVehicles([]);
    }
  }, [selectedCustomer, db]);
  
  const sortedAndFilteredCustomers = useMemo(() => {
    const filtered = (customers || []).filter(c => 
        c.name.toLowerCase().includes(customerSearch.toLowerCase())
    );
    return filtered.sort((a, b) => a.name.localeCompare(b.name));
  }, [customers, customerSearch]);

  if (!job) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !selectedVehicle || !description || !job || !createdAt) return;
    
    let notes = job.notes;
    // If status has changed, add a new note
    if (job.status !== status) {
      const newNote: JobNote = {
        id: `note_${Date.now()}`,
        author: 'System', // Or a logged in user's name
        note: `Status changed from ${job.status} to ${status}.`,
        createdAt: new Date().toISOString(),
      };
      notes = [...notes, newNote];
    }

    const updatedJob: Job = {
        ...job,
        customerId: selectedCustomer,
        vehicleId: selectedVehicle,
        description,
        status,
        createdAt: createdAt.toISOString(),
        notes,
    };
    
    onJobUpdated(updatedJob);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Job</DialogTitle>
          <DialogDescription>
            Update the details for job #{job.id.substring(0,7)}.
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
              <Label htmlFor="status" className="text-right">
                Status
              </Label>
               <Select onValueChange={(value) => setStatus(value as Job['status'])} value={status}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Estimate">Estimate</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Waiting for Parts">Waiting for Parts</SelectItem>
                  <SelectItem value="Pen Payment">Pen Payment</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="date" className="text-right">
                Date
              </Label>
              <DatePicker date={createdAt} setDate={setCreatedAt} className="col-span-3" />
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
