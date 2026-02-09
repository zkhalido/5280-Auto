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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import { format } from 'date-fns';

type EditJobFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onJobUpdated: (job: Job) => void;
  onJobDeleted: (jobId: string) => void;
  job: Job | null;
  customers: Customer[];
  vehicles: Vehicle[];
};

export function EditJobForm({ isOpen, onOpenChange, onJobUpdated, onJobDeleted, job, customers }: EditJobFormProps) {
  const db = useFirestore();
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedVehicle, setSelectedVehicle] = useState<string>('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<Job['status']>('In Progress');
  const [createdAt, setCreatedAt] = useState<Date | undefined>();
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>();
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
      } else {
        setScheduledDate(undefined);
      }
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
    if (scheduledDate) {
        scheduledAtISO = scheduledDate.toISOString();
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
    
    if (scheduledAtISO) {
        updatedJob.scheduledAt = scheduledAtISO;
    } else {
        delete (updatedJob as Partial<Job>).scheduledAt;
    }
    
    onJobUpdated(updatedJob);
    onOpenChange(false);
  };
  
  const handleDelete = () => {
    if (!job) return;
    onJobDeleted(job.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        onPointerDownOutside={(e) => {
          const target = e.target as HTMLElement;
          if (
            target.closest('[data-radix-select-content]')
          ) {
            e.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>Edit Job</DialogTitle>
          <DialogDescription>
            Update the details for job #{job.id.substring(0,7)}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
             <div className="space-y-2">
              <Label htmlFor="customer-search-edit">Customer</Label>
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
              <Label htmlFor="description-edit">Description</Label>
              <Textarea
                id="description-edit"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Oil change and tire rotation"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="created-date-edit">Job Date</Label>
              <Input
                id="created-date-edit"
                type="date"
                value={createdAt ? format(createdAt, 'yyyy-MM-dd') : ''}
                onChange={(e) => {
                    if (e.target.value) {
                        const date = new Date(e.target.value);
                        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
                        setCreatedAt(new Date(date.getTime() + userTimezoneOffset));
                    } else {
                        setCreatedAt(undefined);
                    }
                }}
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
              <Label htmlFor="scheduled-date-edit">Scheduled Appointment</Label>
              <Input
                id="scheduled-date-edit"
                type="date"
                value={scheduledDate ? format(scheduledDate, 'yyyy-MM-dd') : ''}
                onChange={(e) => {
                    if (e.target.value) {
                        const date = new Date(e.target.value);
                        // Adjust for timezone offset to ensure the correct day is selected
                        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
                        setScheduledDate(new Date(date.getTime() + userTimezoneOffset));
                    } else {
                        setScheduledDate(undefined);
                    }
                }}
              />
            </div>
          </div>
          <DialogFooter className="sm:justify-between pt-4">
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button type="button" variant="destructive">
                        Delete Job
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete this
                        job and remove its data from our servers.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
