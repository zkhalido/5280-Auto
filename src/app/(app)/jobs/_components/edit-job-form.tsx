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
import { format, setHours, setMinutes } from 'date-fns';


const timeSlots = Array.from({ length: (18 - 8) * 2 }, (_, i) => {
  const hour = 8 + Math.floor(i / 2);
  const minute = i % 2 === 0 ? '00' : '30';
  return `${String(hour).padStart(2, '0')}:${minute}`;
});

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
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>();
  const [scheduledTime, setScheduledTime] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState('1');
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

      if (job.scheduledAt) {
        const d = new Date(job.scheduledAt);
        setScheduledDate(d);
        setScheduledTime(format(d, 'HH:mm'));
      } else {
        setScheduledDate(undefined);
        setScheduledTime('');
      }
      setEstimatedDuration(job.estimatedDuration?.toString() ?? '1');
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
    
    let scheduledAtISO: string | undefined;
    if (scheduledDate && scheduledTime) {
        const [hours, minutes] = scheduledTime.split(':').map(Number);
        let scheduledDateTime = setHours(scheduledDate, hours);
        scheduledDateTime = setMinutes(scheduledDateTime, minutes);
        scheduledAtISO = scheduledDateTime.toISOString();
    }


    const updatedJob: Job = {
        ...job,
        customerId: selectedCustomer,
        vehicleId: selectedVehicle,
        description,
        status,
        createdAt: createdAt.toISOString(),
        notes,
        estimatedDuration: parseFloat(estimatedDuration) || 1,
    };
    
    if (scheduledAtISO) {
        updatedJob.scheduledAt = scheduledAtISO;
    } else {
        delete (updatedJob as Partial<Job>).scheduledAt;
    }
    
    onJobUpdated(updatedJob);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Job</DialogTitle>
          <DialogDescription>
            Update the details for job #{job.id.substring(0,7)}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
             <div className="space-y-2">
              <Label htmlFor="customer-search">Customer</Label>
              <Input
                  id="customer-search-edit"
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
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description-edit"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Oil change and tire rotation"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
               <Select onValueChange={(value) => setStatus(value as Job['status'])} value={status}>
                <SelectTrigger>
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
              <Label htmlFor="duration-edit">Estimated Duration (hours)</Label>
              <Input
                id="duration-edit"
                type="number"
                value={estimatedDuration}
                onChange={(e) => setEstimatedDuration(e.target.value)}
                min="0.5"
                step="0.5"
              />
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
