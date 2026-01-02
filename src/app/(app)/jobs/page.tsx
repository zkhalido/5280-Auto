'use client';
import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getJobs, getCustomers, getVehicles } from '@/lib/data';
import { PlusCircle, Trash2, FilePenLine, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import type { Job, Customer, Vehicle, JobNote } from '@/lib/types';
import { CreateJobForm } from './_components/create-job-form';
import { EditJobForm } from './_components/edit-job-form';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import NoteSummary from './[id]/_components/note-summary';
import { Textarea } from '@/components/ui/textarea';

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [openRow, setOpenRow] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    async function fetchData() {
      const [jobsData, customersData, vehiclesData] = await Promise.all([
        getJobs(),
        getCustomers(),
        getVehicles(),
      ]);
      setJobs(jobsData);
      setCustomers(customersData);
      setVehicles(vehiclesData);
    }
    fetchData();
  }, []);

  const getJobDetails = (jobId: string) => {
    const job = jobs.find(j => j.id === jobId);
    if (!job) return { customerName: 'N/A', vehicleName: 'N/A' };
    const customer = customers.find(c => c.id === job.customerId);
    const vehicle = vehicles.find(v => v.id === job.vehicleId);
    return {
      customerName: customer?.name || 'N/A',
      vehicleName: vehicle ? `${vehicle.make} ${vehicle.model}` : 'N/A',
    };
  };

  const getStatusVariant = (
    status: Job['status']
  ) => {
    switch (status) {
      case 'Completed':
        return 'success';
      case 'In Progress':
        return 'secondary';
      case 'Pending':
        return 'outline';
      case 'Cancelled':
        return 'destructive';
      case 'Waiting for Parts':
        return 'warning';
      default:
        return 'default';
    }
  };

  const handleEditClick = (job: Job) => {
    setSelectedJob(job);
    setEditModalOpen(true);
  };

  const handleDeleteJob = (jobId: string) => {
    setJobs(jobs.filter(job => job.id !== jobId));
  };
  
  const handleAddJob = (newJob: Job) => {
    setJobs(prevJobs => [newJob, ...prevJobs]);
  };

  const handleUpdateJob = (updatedJob: Job) => {
    setJobs(jobs.map(job => (job.id === updatedJob.id ? updatedJob : job)));
  };

  const handleAddNote = (jobId: string) => {
    if (!newNote.trim()) return;

    const noteToAdd: JobNote = {
      id: `note_${Date.now()}`,
      author: 'Admin', // Assuming the logged in user is Admin
      note: newNote,
      createdAt: new Date().toISOString(),
    };

    const updatedJobs = jobs.map(j => {
      if (j.id === jobId) {
        return {
          ...j,
          notes: [...j.notes, noteToAdd],
        };
      }
      return j;
    });

    setJobs(updatedJobs);
    setNewNote('');
  };

  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Jobs</h2>
          <div className="flex items-center space-x-2">
            <Button onClick={() => setCreateModalOpen(true)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Job
            </Button>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Job List</CardTitle>
            <CardDescription>Manage and track all repair jobs.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[48px]"></TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead className="hidden md:table-cell">Service</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                  <TableHead className="w-[100px] text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobs.map(job => {
                  const { customerName, vehicleName } = getJobDetails(job.id);
                  const isOpen = openRow === job.id;
                  return (
                    <Collapsible asChild key={job.id} open={isOpen} onOpenChange={() => setOpenRow(isOpen ? null : job.id)}>
                      <>
                        <TableRow>
                          <TableCell>
                            <CollapsibleTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <ChevronDown
                                  className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")}
                                />
                                <span className="sr-only">Toggle notes</span>
                              </Button>
                            </CollapsibleTrigger>
                          </TableCell>
                          <TableCell>
                            <Link
                              href={`/jobs/${job.id}`}
                              className="font-medium hover:underline"
                            >
                              {customerName}
                            </Link>
                          </TableCell>
                          <TableCell>{vehicleName}</TableCell>
                          <TableCell className="hidden md:table-cell truncate max-w-xs">
                            {job.description}
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusVariant(job.status)}>
                              {job.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            ${job.cost.toFixed(2)}
                          </TableCell>
                          <TableCell className="flex justify-end space-x-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditClick(job)}
                              className="h-8 w-8"
                            >
                              <FilePenLine className="h-4 w-4" />
                              <span className="sr-only">Edit job</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteJob(job.id)}
                              className="text-destructive hover:text-destructive h-8 w-8"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Delete job</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                        <CollapsibleContent asChild>
                          <TableRow>
                            <TableCell colSpan={7} className="p-0">
                               <div className="p-4 bg-muted/50">
                                  <div className="flex justify-between items-center mb-2">
                                    <h4 className="font-semibold">Job Notes</h4>
                                    <NoteSummary notes={job.notes} />
                                  </div>
                                  {job.notes.length > 0 ? (
                                    <div className="space-y-3 mb-4">
                                      {job.notes.map((note) => (
                                        <div key={note.id} className="flex items-start gap-3 text-sm">
                                           <Avatar className="h-8 w-8">
                                              <AvatarImage src={`https://picsum.photos/seed/${note.author}/32/32`} />
                                              <AvatarFallback>{note.author.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                          <div>
                                            <p className="font-semibold">{note.author} <span className="text-xs text-muted-foreground font-normal">{new Date(note.createdAt).toLocaleString()}</span></p>
                                            <p className="text-muted-foreground">{note.note}</p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-sm text-muted-foreground mb-4">No notes for this job.</p>
                                  )}
                                  <div className="flex flex-col gap-2">
                                      <Textarea
                                        placeholder="Add a new note..."
                                        value={openRow === job.id ? newNote : ''}
                                        onChange={(e) => setNewNote(e.target.value)}
                                      />
                                      <Button onClick={() => handleAddNote(job.id)} size="sm" className="self-start">Add Note</Button>
                                  </div>
                                </div>
                            </TableCell>
                          </TableRow>
                        </CollapsibleContent>
                      </>
                    </Collapsible>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <CreateJobForm 
        isOpen={isCreateModalOpen}
        onOpenChange={setCreateModalOpen}
        onJobCreated={handleAddJob}
        customers={customers}
        vehicles={vehicles}
      />
      <EditJobForm
        isOpen={isEditModalOpen}
        onOpenChange={setEditModalOpen}
        onJobUpdated={handleUpdateJob}
        job={selectedJob}
        customers={customers}
        vehicles={vehicles}
      />
    </>
  );
}
