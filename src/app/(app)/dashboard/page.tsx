'use client';
import React, { useMemo, useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { getJobsCollection, getCustomersCollection, getVehiclesCollection, updateJob, deleteJob, addNoteToJob, getUrgentActionsCollection, addUrgentAction, deleteUrgentAction, updateUrgentActionsOrder } from '@/lib/data';
import { DollarSign, Wrench, CheckCircle, Trash2, FilePenLine, ChevronDown, ArrowUpDown, PlusCircle, ListTodo, ArrowUp, ArrowDown } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { Job, Customer, Vehicle, JobNote, UrgentAction } from '@/lib/types';
import { EditJobForm } from '../jobs/_components/edit-job-form';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import NoteSummary from '../jobs/[id]/_components/note-summary';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { Input } from '@/components/ui/input';


type SortableJobKeys = keyof Job | 'customerName' | 'vehicleName' | 'totalCost';

export default function Dashboard() {
  const db = useFirestore();
  const jobsCollection = useMemoFirebase(() => db ? getJobsCollection(db) : null, [db]);
  const customersCollection = useMemoFirebase(() => db ? getCustomersCollection(db) : null, [db]);
  const vehiclesCollection = useMemoFirebase(() => db ? getVehiclesCollection(db) : null, [db]);
  const urgentActionsCollection = useMemoFirebase(() => db ? getUrgentActionsCollection(db) : null, [db]);

  const { data: jobs, isLoading: jobsLoading } = useCollection<Job>(jobsCollection);
  const { data: customers, isLoading: customersLoading } = useCollection<Customer>(customersCollection);
  const { data: vehicles, isLoading: vehiclesLoading } = useCollection<Vehicle>(vehiclesCollection);
  const { data: initialUrgentActions, isLoading: actionsLoading } = useCollection<UrgentAction>(urgentActionsCollection);

  const [urgentActions, setUrgentActions] = useState<UrgentAction[]>([]);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [openRow, setOpenRow] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortableJobKeys; direction: 'ascending' | 'descending' } | null>({ key: 'createdAt', direction: 'descending' });
  const [newActionText, setNewActionText] = useState('');

  useEffect(() => {
    if (initialUrgentActions) {
      const sortedActions = [...initialUrgentActions].sort((a, b) => a.position - b.position);
      setUrgentActions(sortedActions);
    }
  }, [initialUrgentActions]);

  const handleAddAction = () => {
    if (newActionText.trim() !== '' && db) {
      const highestPosition = urgentActions.reduce((max, action) => Math.max(max, action.position), 0);
      addUrgentAction(db, { text: newActionText.trim() }, highestPosition);
      setNewActionText('');
    }
  };

  const handleRemoveAction = (actionId: string) => {
    if (db) {
      deleteUrgentAction(db, actionId);
    }
  };

  const handleMoveAction = (index: number, direction: 'up' | 'down') => {
    if (!db) return;

    const newActions = [...urgentActions];
    const itemToMove = newActions[index];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;

    if (swapIndex < 0 || swapIndex >= newActions.length) {
      return; // Cannot move outside of bounds
    }

    const itemToSwap = newActions[swapIndex];
    
    // Swap items locally for immediate UI feedback
    newActions[index] = itemToSwap;
    newActions[swapIndex] = itemToMove;

    // Swap their positions
    const tempPosition = itemToMove.position;
    itemToMove.position = itemToSwap.position;
    itemToSwap.position = tempPosition;

    setUrgentActions(newActions);

    // Update the two affected documents in Firestore
    updateUrgentActionsOrder(db, [itemToMove, itemToSwap]);
  };


  const getJobDetails = (jobId: string) => {
    const job = jobs?.find(j => j.id === jobId);
    if (!job) return { customerName: 'N/A', vehicleName: 'N/A' };
    const customer = customers?.find(c => c.id === job.customerId);
    const vehicle = vehicles?.find(v => v.id === job.vehicleId);
    return {
      customerName: customer?.name || 'N/A',
      vehicleName: vehicle ? `${vehicle.make} ${vehicle.model}` : 'N/A',
    };
  };

  const sortedJobs = useMemo(() => {
    let sortableItems = [...(jobs || [])];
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

  const jobsInProgress = jobs?.filter(j => j.status === 'In Progress').length || 0;
  const completedJobsCount = jobs?.filter(j => j.status === 'Completed').length || 0;
  const totalRevenue = jobs
    ?.filter(j => j.status === 'Completed')
    .reduce((acc, job) => acc + job.laborCost, 0) || 0;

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
    if (db) {
      deleteJob(db, jobId);
    }
  };
  
  const handleUpdateJob = (updatedJob: Job) => {
    if (db) {
      const { id, ...jobData } = updatedJob;
      updateJob(db, id, jobData);
    }
  };

  const handleAddNote = (jobId: string) => {
    if (!newNote.trim() || !db) return;

    const job = jobs?.find(j => j.id === jobId);
    if (!job) return;

    const noteToAdd: JobNote = {
      id: `note_${Date.now()}`,
      author: 'Admin', // Assuming the logged in user is Admin
      note: newNote,
      createdAt: new Date().toISOString(),
    };

    const updatedNotes = [...job.notes, noteToAdd];
    addNoteToJob(db, jobId, updatedNotes);
    setNewNote('');
  };

  const isLoading = jobsLoading || customersLoading || vehiclesLoading || actionsLoading;

  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <h2 className="text-3xl font-bold tracking-tight">
          Dashboard
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Revenue
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground">
                From completed jobs
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Jobs In Progress
              </CardTitle>
              <Wrench className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{jobsInProgress}</div>
              <p className="text-xs text-muted-foreground">
                Currently active jobs
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Completed This Month
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{completedJobsCount}</div>
              <p className="text-xs text-muted-foreground">
                Jobs finished recently
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Urgent Actions</CardTitle>
              <CardDescription>A to-do list for important tasks.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-4">
                <Input 
                  placeholder="Add a new action..."
                  value={newActionText}
                  onChange={(e) => setNewActionText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddAction()}
                />
                <Button onClick={handleAddAction}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add
                </Button>
              </div>
              {isLoading && <p className="text-sm text-muted-foreground text-center py-4">Loading actions...</p>}
              {!isLoading && urgentActions && urgentActions.length > 0 ? (
                <ul className="space-y-2">
                  {urgentActions.map((action, index) => (
                    <li key={action.id} className="flex items-center justify-between bg-muted/50 p-3 rounded-md">
                      <div className="flex items-center gap-3">
                        <ListTodo className="h-5 w-5 text-muted-foreground" />
                        <span className="font-bold text-destructive">{action.text}</span>
                      </div>
                      <div className="flex items-center">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleMoveAction(index, 'up')} disabled={index === 0}>
                            <ArrowUp className="h-4 w-4" />
                            <span className="sr-only">Move up</span>
                        </Button>
                         <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleMoveAction(index, 'down')} disabled={index === urgentActions.length - 1}>
                            <ArrowDown className="h-4 w-4" />
                            <span className="sr-only">Move down</span>
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleRemoveAction(action.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                            <span className="sr-only">Remove action</span>
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                !isLoading && <p className="text-sm text-muted-foreground text-center py-4">No urgent actions right now.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>All Jobs</CardTitle>
              <CardDescription>
                A list of all jobs and their status.
              </CardDescription>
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
                    <TableHead>
                      <Button variant="ghost" onClick={() => requestSort('status')}>
                        Status
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>
                       <Button variant="ghost" onClick={() => requestSort('createdAt')}>
                        Date
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">
                      <Button variant="ghost" onClick={() => requestSort('totalCost')}>
                        Total Price
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="w-[100px] text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading && <TableRow><TableCell colSpan={7} className="text-center">Loading...</TableCell></TableRow>}
                  {!isLoading && sortedJobs.map(job => {
                    const { customerName, vehicleName } = getJobDetails(job.id);
                    const isOpen = openRow === job.id;
                    const totalCost = job.partsCost + job.laborCost;
                    return (
                      <React.Fragment key={job.id}>
                        <TableRow className="cursor-pointer" onClick={() => setOpenRow(isOpen ? null : job.id)}>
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
                          <TableCell>
                              <Badge variant={getStatusVariant(job.status)}>{job.status}</Badge>
                          </TableCell>
                          <TableCell>{new Date(job.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">
                            ${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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
                        {isOpen && (
                          <TableRow>
                            <TableCell colSpan={7}>
                              <div className="p-4 bg-muted/50">
                                <div className="flex justify-between items-center mb-2">
                                  <h4 className="font-semibold">Job Notes</h4>
                                  <NoteSummary notes={job.notes} />
                                </div>
                                {job.notes.length > 0 ? (
                                  <div className="space-y-3 mb-4">
                                    {job.notes.map((note) => (
                                      <div key={note.id} className="flex items-start gap-3 text-sm">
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
                          </TableRow>
                        )}
                      </React.Fragment>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
      <EditJobForm
        isOpen={isEditModalOpen}
        onOpenChange={setEditModalOpen}
        onJobUpdated={handleUpdateJob}
        job={selectedJob}
        customers={customers || []}
        vehicles={vehicles || []}
      />
    </>
  );
}
