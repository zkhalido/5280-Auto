'use client';
import React, { useEffect, useState, useMemo } from 'react';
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
import { PlusCircle, Trash2, FilePenLine, ChevronDown, ArrowUpDown } from 'lucide-react';
import Link from 'next/link';
import type { Job, Customer, Vehicle, JobNote } from '@/lib/types';
import { CreateJobForm } from './_components/create-job-form';
import { EditJobForm } from './_components/edit-job-form';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import NoteSummary from './[id]/_components/note-summary';
import { Textarea } from '@/components/ui/textarea';

type SortableJobKeys = keyof Job | 'customerName' | 'vehicleName' | 'totalCost';

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [openRow, setOpenRow] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortableJobKeys; direction: 'ascending' | 'descending' } | null>({ key: 'createdAt', direction: 'descending' });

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

  const sortedJobs = useMemo(() => {
    let sortableItems = [...jobs];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        let aValue: any;
        let bValue: any;

        if (sortConfig.key === 'customerName') {
          aValue = getJobDetails(a.id).customerName;
          bValue = getJobDetails(b.id).customerName;
        } else if (sortConfig.key === 'vehicleName') {
          aValue = getJobDetails(a.id).vehicleName;
          bValue = getJobDetails(b.id).vehicleName;
        } else if (sortConfig.key === 'totalCost') {
          aValue = a.partsCost + a.laborCost;
          bValue = b.partsCost + b.laborCost;
        }
        else {
          aValue = a[sortConfig.key as keyof Job];
          bValue = b[sortConfig.key as keyof Job];
        }
        
        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [jobs, customers, vehicles, sortConfig]);

  const requestSort = (key: SortableJobKeys) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getStatusVariant = (
    status: Job['status']
  ): 'success' | 'secondary' | 'destructive' | 'warning' | 'pending' | 'default' => {
    switch (status) {
      case 'Completed':
        return 'success';
      case 'In Progress':
        return 'secondary';
      case 'Cancelled':
        return 'destructive';
      case 'Waiting for Parts':
        return 'warning';
      case 'Pending Payment':
        return 'pending';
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
                  <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('customerName')}>
                      Customer
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>
                     <Button variant="ghost" onClick={() => requestSort('vehicleName')}>
                      Vehicle
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    <Button variant="ghost" onClick={() => requestSort('description')}>
                      Service
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                   <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('createdAt')}>
                      Date
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('status')}>
                      Status
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">
                    <Button variant="ghost" onClick={() => requestSort('totalCost')}>
                      Cost
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="w-[100px] text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedJobs.map(job => {
                  const { customerName, vehicleName } = getJobDetails(job.id);
                  const isOpen = openRow === job.id;
                  const totalCost = job.partsCost + job.laborCost;
                  return (
                    <React.Fragment key={job.id}>
                      <TableRow onClick={() => setOpenRow(isOpen ? null : job.id)} className="cursor-pointer">
                        <TableCell>
                           <Button variant="ghost" size="icon">
                            <ChevronDown
                              className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")}
                            />
                            <span className="sr-only">Toggle notes</span>
                          </Button>
                        </TableCell>
                        <TableCell>
                          <Link
                            href={`/jobs/${job.id}`}
                            className="font-medium hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {customerName}
                          </Link>
                        </TableCell>
                        <TableCell>{vehicleName}</TableCell>
                        <TableCell className="hidden md:table-cell truncate max-w-xs">
                          {job.description}
                        </TableCell>
                        <TableCell>
                          {new Date(job.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusVariant(job.status)}>
                            {job.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          ${totalCost.toFixed(2)}
                        </TableCell>
                        <TableCell className="flex justify-end space-x-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => { e.stopPropagation(); handleEditClick(job); }}
                            className="h-8 w-8"
                          >
                            <FilePenLine className="h-4 w-4" />
                            <span className="sr-only">Edit job</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => { e.stopPropagation(); handleDeleteJob(job.id); }}
                            className="text-destructive hover:text-destructive h-8 w-8"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete job</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                      <Collapsible asChild open={isOpen}>
                        <CollapsibleContent asChild>
                          <tr>
                            <TableCell colSpan={8} className="p-0">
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
                                        onClick={(e) => e.stopPropagation()}
                                      />
                                      <Button onClick={(e) => { e.stopPropagation(); handleAddNote(job.id); }} size="sm" className="self-start">Add Note</Button>
                                  </div>
                                </div>
                            </TableCell>
                          </tr>
                        </CollapsibleContent>
                      </Collapsible>
                    </React.Fragment>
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
