'use client';

import { getJobDoc, getCustomerDoc, getVehicleDoc, addNoteToJob } from "@/lib/data";
import { notFound } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import NoteSummary from "./_components/note-summary";
import { User, Car, Wrench, Calendar, DollarSign } from "lucide-react";
import type { Job, Customer, Vehicle, JobNote } from "@/lib/types";
import { useEffect, useState, useMemo } from "react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";

type JobDetailPageProps = {
  params: {
    id: string;
  };
};

export default function JobDetailPage({ params }: JobDetailPageProps) {
  const db = useFirestore();
  const [newNote, setNewNote] = useState('');

  const jobRef = useMemoFirebase(() => db ? getJobDoc(db, params.id) : null, [db, params.id]);
  const { data: job, isLoading: jobLoading, error } = useDoc<Job>(jobRef);

  const customerRef = useMemoFirebase(() => (db && job) ? getCustomerDoc(db, job.customerId) : null, [db, job]);
  const { data: customer, isLoading: customerLoading } = useDoc<Customer>(customerRef);
  
  const vehicleRef = useMemoFirebase(() => (db && job) ? getVehicleDoc(db, job.vehicleId) : null, [db, job]);
  const { data: vehicle, isLoading: vehicleLoading } = useDoc<Vehicle>(vehicleRef);
  
  if (error) {
    notFound();
  }

  const isLoading = jobLoading || customerLoading || vehicleLoading;
  
  if (isLoading) {
    return <div>Loading...</div>; // Or a skeleton loader
  }
  
  if (!job) {
      return notFound();
  }

  const handleAddNote = () => {
    if (!newNote.trim() || !db) return;

    const noteToAdd: JobNote = {
      id: `note_${Date.now()}`,
      author: 'Admin', // Assuming the logged in user is Admin
      note: newNote,
      createdAt: new Date().toISOString(),
    };

    const updatedNotes = [...job.notes, noteToAdd];
    addNoteToJob(db, job.id, updatedNotes);
    setNewNote('');
  };

  const getStatusVariant = (status: Job['status']) => {
    switch (status) {
      case 'Completed': return 'success';
      case 'In Progress': return 'secondary';
      case 'Cancelled': return 'destructive';
      case 'Waiting for Parts': return 'warning';
      case 'Pending Payment': return 'pending';
      default: return 'default';
    }
  };

  const totalCost = job.partsCost + job.laborCost;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight">
        Job Details: {job.id.substring(0,7)}
      </h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2 grid auto-rows-max items-start gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Job Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6">
                <div className="grid gap-3">
                  <div className="font-semibold">Description</div>
                  <p className="text-sm text-muted-foreground">
                    {job.description}
                  </p>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-3">
                    <div className="font-semibold">Status</div>
                    <Badge variant={getStatusVariant(job.status)} className="w-fit">{job.status}</Badge>
                  </div>
                  <div className="grid gap-3">
                    <div className="font-semibold">Technician</div>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={job.technicianAvatarUrl} />
                        <AvatarFallback>{job.assignedTechnician.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span>{job.assignedTechnician}</span>
                    </div>
                  </div>
                </div>
                 <Separator />
                 <div className="grid grid-cols-3 gap-4">
                  <div className="grid gap-3">
                    <div className="font-semibold">Parts Cost</div>
                    <p className="text-sm text-muted-foreground">${job.partsCost.toFixed(2)}</p>
                  </div>
                  <div className="grid gap-3">
                    <div className="font-semibold">Labor Cost</div>
                    <p className="text-sm text-muted-foreground">${job.laborCost.toFixed(2)}</p>
                  </div>
                  <div className="grid gap-3">
                    <div className="font-semibold">Total Cost</div>
                    <p className="text-sm font-bold">${totalCost.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Job Notes</CardTitle>
              <CardDescription>Updates and important information on the job.</CardDescription>
              <NoteSummary notes={job.notes} />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {job.notes.map((note) => (
                  <div key={note.id} className="flex gap-3">
                    <Avatar className="h-8 w-8">
                       <AvatarImage src={`https://picsum.photos/seed/${note.author}/32/32`} />
                      <AvatarFallback>{note.author.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="grid gap-1.5">
                      <div className="flex items-center gap-2">
                        <div className="font-semibold">{note.author}</div>
                        <div className="text-xs text-muted-foreground">{new Date(note.createdAt).toLocaleString()}</div>
                      </div>
                      <p className="text-sm">{note.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-2">
               <Textarea 
                placeholder="Add a new note..." 
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
               />
               <Button onClick={handleAddNote}>Add Note</Button>
            </CardFooter>
          </Card>
        </div>
        <div className="grid auto-rows-max items-start gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent>
              {customer ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={customer.avatarUrl} />
                      <AvatarFallback>{customer.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="font-semibold">{customer.name}</div>
                  </div>
                  <Separator />
                  <div className="text-sm text-muted-foreground space-y-2">
                    <p>{customer.email}</p>
                    <p>{customer.phone}</p>
                  </div>
                </div>
              ) : <p>Customer not found.</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Vehicle</CardTitle>
            </CardHeader>
            <CardContent>
              {vehicle ? (
                <div className="space-y-2 text-sm">
                   <p className="font-semibold text-base">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                   <p className="text-muted-foreground">{vehicle.vin}</p>
                </div>
              ) : <p>Vehicle not found.</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
