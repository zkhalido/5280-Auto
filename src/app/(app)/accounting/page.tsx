'use client';
import React, { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { getJobsCollection, getCustomersCollection, addNoteToJob, updateJob } from "@/lib/data";
import { DollarSign, FileText, ChevronDown, Sparkles, ArrowUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Job, JobNote, Customer } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import NoteSummary from "../jobs/[id]/_components/note-summary";
import { Textarea } from "@/components/ui/textarea";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type SortableJobKeys = keyof Job | 'customerName' | 'totalCost' | 'revenue';

export default function AccountingPage() {
  const db = useFirestore();
  const jobsCollection = useMemoFirebase(() => db ? getJobsCollection(db) : null, [db]);
  const customersCollection = useMemoFirebase(() => db ? getCustomersCollection(db) : null, [db]);
  
  const { data: jobs, isLoading: jobsLoading } = useCollection<Job>(jobsCollection);
  const { data: customers, isLoading: customersLoading } = useCollection<Customer>(customersCollection);

  const [openRow, setOpenRow] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortableJobKeys; direction: 'ascending' | 'descending' } | null>({ key: 'createdAt', direction: 'descending' });

  const getCustomerName = (customerId: string) => {
    return customers?.find(c => c.id === customerId)?.name || 'N/A';
  };

  const sortedJobs = useMemo(() => {
    let sortableItems = [...(jobs || [])];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        let aValue: any;
        let bValue: any;

        if (sortConfig.key === 'customerName') {
          aValue = getCustomerName(a.customerId);
          bValue = getCustomerName(b.customerId);
        } else if (sortConfig.key === 'totalCost') {
            aValue = a.partsCost + a.laborCost;
            bValue = b.partsCost + b.laborCost;
        } else if (sortConfig.key === 'revenue') {
            aValue = a.laborCost;
            bValue = b.laborCost;
        } else {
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
  }, [jobs, customers, sortConfig]);

  const requestSort = (key: SortableJobKeys) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };


  const jobsToShow = sortedJobs.filter(job => job.status !== 'Cancelled');
  const completedJobs = jobs?.filter(job => job.status === 'Completed') || [];
  const totalRevenue = completedJobs.reduce((acc, job) => acc + job.laborCost, 0);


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
  
  const handleStatusChange = (job: Job, newStatus: Job['status']) => {
    if (!db) return;

    const newNote: JobNote = {
      id: `note_${Date.now()}`,
      author: 'System',
      note: `Status changed from ${job.status} to ${newStatus}.`,
      createdAt: new Date().toISOString(),
    };

    const updatedJob = {
      ...job,
      status: newStatus,
      notes: [...job.notes, newNote],
    };

    const { id, ...jobData } = updatedJob;
    updateJob(db, id, jobData);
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

  const isLoading = jobsLoading || customersLoading;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight">Accounting Summary</h2>
      
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground">From all completed jobs</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jobs Billed</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedJobs.length}</div>
            <p className="text-xs text-muted-foreground">Total number of completed jobs</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Jobs</CardTitle>
          <CardDescription>A detailed list of all jobs, excluding cancelled ones.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[48px]"></TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => requestSort('id')}>
                    Job ID
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => requestSort('customerName')}>
                    Customer
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="hidden md:table-cell">
                   <Button variant="ghost" onClick={() => requestSort('description')}>
                    Service
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="hidden md:table-cell">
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
                  <Button variant="ghost" onClick={() => requestSort('partsCost')}>
                    Parts Cost
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button variant="ghost" onClick={() => requestSort('totalCost')}>
                    Total Price
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button variant="ghost" onClick={() => requestSort('revenue')}>
                    Revenue
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && <TableRow><TableCell colSpan={9} className="text-center">Loading...</TableCell></TableRow>}
              {!isLoading && jobsToShow.map((job) => {
                const isOpen = openRow === job.id;
                const totalCost = job.partsCost + job.laborCost;
                const revenue = job.laborCost;
                return (
                  <Collapsible asChild key={job.id} open={isOpen} onOpenChange={() => setOpenRow(isOpen ? null : job.id)}>
                    <React.Fragment>
                      <TableRow className="cursor-pointer">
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
                        <TableCell className="font-medium">{job.id.substring(0, 7)}</TableCell>
                        <TableCell>{getCustomerName(job.customerId)}</TableCell>
                        <TableCell className="hidden md:table-cell">{job.description}</TableCell>
                        <TableCell className="hidden md:table-cell">{new Date(job.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Select onValueChange={(newStatus) => handleStatusChange(job, newStatus as Job['status'])} value={job.status}>
                              <SelectTrigger className={cn("w-36 border-none focus:ring-0", `text-${getStatusVariant(job.status)}`)}>
                                  <Badge variant={getStatusVariant(job.status)}>
                                    <SelectValue placeholder="Select status" />
                                  </Badge>
                              </SelectTrigger>
                              <SelectContent>
                                  <SelectItem value="In Progress">In Progress</SelectItem>
                                  <SelectItem value="Waiting for Parts">Waiting for Parts</SelectItem>
                                  <SelectItem value="Pending Payment">Pending Payment</SelectItem>
                                  <SelectItem value="Completed">Completed</SelectItem>
                                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                              </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right">${job.partsCost.toFixed(2)}</TableCell>
                        <TableCell className="text-right">${totalCost.toFixed(2)}</TableCell>
                        <TableCell className="text-right">${revenue.toFixed(2)}</TableCell>
                      </TableRow>
                      <CollapsibleContent asChild>
                        <TableRow>
                          <TableCell colSpan={9} className="p-0">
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
                                    />
                                    <Button onClick={() => handleAddNote(job.id)} size="sm" className="self-start">Add Note</Button>
                                </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      </CollapsibleContent>
                    </React.Fragment>
                  </Collapsible>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
