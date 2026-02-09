'use client';
import React, { useState, useMemo, useEffect } from "react";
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
import { getJobsCollection, getCustomersCollection, addNoteToJob, updateJob } from "@/lib/data";
import { DollarSign, FileText, ChevronDown, ArrowUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Job, JobNote, Customer } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { type DateRange } from "react-day-picker";

type SortableJobKeys = keyof Job | 'customerName' | 'totalCost' | 'revenue';
type SortConfig = { key: SortableJobKeys; direction: 'ascending' | 'descending' };


const TAX_RATE_KEY = '5280-tax-rate';
const ACCOUNTING_SORT_CONFIG_KEY = '5280-accounting-sort-config';
const DEFAULT_TAX_RATE = 8;
const DEFAULT_SORT_CONFIG: SortConfig[] = [{ key: 'status', direction: 'ascending' }];

export default function AccountingPage() {
  const db = useFirestore();
  const jobsCollection = useMemoFirebase(() => db ? getJobsCollection(db) : null, [db]);
  const customersCollection = useMemoFirebase(() => db ? getCustomersCollection(db) : null, [db]);
  
  const { data: jobs, isLoading: jobsLoading } = useCollection<Job>(jobsCollection);
  const { data: customers, isLoading: customersLoading } = useCollection<Customer>(customersCollection);

  const [openRow, setOpenRow] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig[]>(DEFAULT_SORT_CONFIG);
  const [taxRate, setTaxRate] = useState(DEFAULT_TAX_RATE);
  
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(25);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCompleted, setShowCompleted] = useState(true);
  const [showEstimates, setShowEstimates] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();


  useEffect(() => {
    const savedTaxRate = localStorage.getItem(TAX_RATE_KEY);
    setTaxRate(savedTaxRate ? parseFloat(savedTaxRate) : DEFAULT_TAX_RATE);
  }, []);

  useEffect(() => {
    const savedSortConfig = localStorage.getItem(ACCOUNTING_SORT_CONFIG_KEY);
    if (savedSortConfig) {
      try {
        const parsed = JSON.parse(savedSortConfig);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSortConfig(parsed);
        }
      } catch (e) {
        console.error("Failed to parse accounting sort config", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(ACCOUNTING_SORT_CONFIG_KEY, JSON.stringify(sortConfig));
  }, [sortConfig]);


  const getCustomerName = (customerId: string) => {
    return customers?.find(c => c.id === customerId)?.name || 'N/A';
  };

  const calculateGrandTotal = (job: Job) => {
      const partsSubtotal = (job.parts || []).reduce((total, part) => total + (part.quantity * part.unitCost), 0);
      const laborSubtotal = (job.labor || []).reduce((total, item) => total + (item.hours * item.rate), 0);
      const taxAmount = job.taxable ? partsSubtotal * (taxRate / 100) : 0;
      return partsSubtotal + laborSubtotal + taxAmount;
  }
  
  const calculateLaborTotal = (job: Job) => {
      return (job.labor || []).reduce((total, item) => total + (item.hours * item.rate), 0);
  }

  const filteredJobs = useMemo(() => {
    if (!jobs) return [];
    
    let jobsToFilter = jobs.filter(job => job.status !== 'Cancelled');

    if (dateRange?.from) {
        jobsToFilter = jobsToFilter.filter(job => {
            const jobDate = new Date(job.createdAt);
            const fromDate = new Date(dateRange.from!);
            fromDate.setHours(0, 0, 0, 0);
    
            const toDate = dateRange.to ? new Date(dateRange.to) : new Date(dateRange.from!);
            toDate.setHours(23, 59, 59, 999);
            
            return jobDate >= fromDate && jobDate <= toDate;
        });
    }

    if (!showCompleted) {
        jobsToFilter = jobsToFilter.filter(job => job.status !== 'Completed');
    }

    if (!showEstimates) {
        jobsToFilter = jobsToFilter.filter(job => job.status !== 'Estimate');
    }

    const lowercasedQuery = searchQuery.toLowerCase();
    return jobsToFilter.filter(job => {
      const customerName = getCustomerName(job.customerId).toLowerCase();
      return (
        job.id.toLowerCase().includes(lowercasedQuery) ||
        customerName.includes(lowercasedQuery) ||
        job.description.toLowerCase().includes(lowercasedQuery) ||
        job.status.toLowerCase().includes(lowercasedQuery)
      );
    });
  }, [jobs, searchQuery, customers, showCompleted, showEstimates, dateRange]);

  const sortedJobs = useMemo(() => {
    let sortableItems = [...(filteredJobs || [])];
    const statusOrder: { [key in Job['status']]: number } = {
        'Estimate': 1,
        'Pen Payment': 2,
        'In Progress': 3,
        'Waiting for Parts': 4,
        'Completed': 5,
        'Cancelled': 6,
    };
    if (sortConfig.length > 0) {
      sortableItems.sort((a, b) => {
        for (const config of sortConfig) {
          let aValue: any;
          let bValue: any;

          if (config.key === 'customerName') {
            aValue = getCustomerName(a.customerId);
            bValue = getCustomerName(b.customerId);
          } else if (config.key === 'totalCost') {
            aValue = calculateGrandTotal(a);
            bValue = calculateGrandTotal(b);
          } else if (config.key === 'revenue') {
            aValue = calculateLaborTotal(a);
            bValue = calculateLaborTotal(b);
          } else if (config.key === 'status') {
            aValue = statusOrder[a.status] || 99;
            bValue = statusOrder[b.status] || 99;
          } else {
            aValue = a[config.key as keyof Job];
            bValue = b[config.key as keyof Job];
          }

          if (aValue < bValue) {
            return config.direction === 'ascending' ? -1 : 1;
          }
          if (aValue > bValue) {
            return config.direction === 'ascending' ? 1 : -1;
          }
        }
        return 0;
      });
    }
    return sortableItems;
  }, [filteredJobs, customers, sortConfig, taxRate]);

  const jobsToShow = useMemo(() => {
      return sortedJobs;
  }, [sortedJobs]);

  const paginatedJobs = useMemo(() => {
    const startIndex = page * perPage;
    return jobsToShow.slice(startIndex, startIndex + perPage);
  }, [jobsToShow, page, perPage]);

  const requestSort = (key: SortableJobKeys, isShiftHeld: boolean) => {
    if (!isShiftHeld) {
      // Default single-column sort behavior
      let direction: 'ascending' | 'descending' = 'ascending';
      const currentSort = sortConfig.find(sc => sc.key === key);
      if (currentSort && currentSort.direction === 'ascending') {
        direction = 'descending';
      }
      setSortConfig([{ key, direction }]);
    } else {
      // Multi-column sort behavior
      const existingSortIndex = sortConfig.findIndex(sc => sc.key === key);
      const newSortConfig = [...sortConfig];
      if (existingSortIndex > -1) {
        // The key already exists, just toggle its direction
        const currentDirection = newSortConfig[existingSortIndex].direction;
        if (currentDirection === 'ascending') {
          newSortConfig[existingSortIndex].direction = 'descending';
        } else {
          // If descending, remove it from sort
          newSortConfig.splice(existingSortIndex, 1);
        }
      } else {
        // Key doesn't exist, add it
        newSortConfig.push({ key, direction: 'ascending' });
      }
      setSortConfig(newSortConfig);
    }
  };


  const completedJobs = jobs?.filter(job => job.status === 'Completed') || [];
  
  const totalRevenue = useMemo(() => {
    return completedJobs.reduce((acc, job) => {
        return acc + calculateLaborTotal(job);
    }, 0);
  }, [completedJobs]);

  const handleUpdateJob = (updatedJob: Job) => {
    if (db) {
      const { id, ...jobData } = updatedJob;
      updateJob(db, id, jobData);
    }
  };

  const handleStatusChange = (job: Job, newStatus: Job['status']) => {
    if (db && job.status !== newStatus) {
      const newNote: JobNote = {
        id: `note_${Date.now()}`,
        author: 'System',
        note: `Status changed from ${job.status} to ${newStatus}.`,
        createdAt: new Date().toISOString(),
      };
      
      const updatedJob = {
        ...job,
        status: newStatus,
        notes: [...(job.notes || []), newNote],
      };
      
      handleUpdateJob(updatedJob);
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
            <p className="text-xs text-muted-foreground">From all completed jobs (labor only)</p>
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
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <CardTitle>All Jobs</CardTitle>
              <CardDescription>A detailed list of all jobs, excluding cancelled ones.</CardDescription>
            </div>
             <div className="flex items-center gap-2 flex-wrap justify-end w-full sm:w-auto">
                <Input
                placeholder="Search jobs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:max-w-xs"
                />
                <DateRangePicker date={dateRange} setDate={setDateRange} />
                <div className="flex items-center space-x-2">
                    <Switch id="show-estimates" checked={showEstimates} onCheckedChange={setShowEstimates} />
                    <Label htmlFor="show-estimates" className="whitespace-nowrap">Show Estimates</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <Switch id="show-completed" checked={showCompleted} onCheckedChange={setShowCompleted} />
                    <Label htmlFor="show-completed" className="whitespace-nowrap">Show Completed</Label>
                </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[48px]"></TableHead>
                <TableHead className="hidden sm:table-cell">
                  <Button variant="ghost" onClick={(e) => requestSort('id', e.shiftKey)}>
                    Job ID
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={(e) => requestSort('customerName', e.shiftKey)}>
                    Customer
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="hidden lg:table-cell">
                   <Button variant="ghost" onClick={(e) => requestSort('description', e.shiftKey)}>
                    Service
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="hidden md:table-cell">
                   <Button variant="ghost" onClick={(e) => requestSort('createdAt', e.shiftKey)}>
                    Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                   <Button variant="ghost" onClick={(e) => requestSort('status', e.shiftKey)}>
                    Status
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button variant="ghost" onClick={(e) => requestSort('totalCost', e.shiftKey)}>
                    Total
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-right hidden lg:table-cell">
                  <Button variant="ghost" onClick={(e) => requestSort('revenue', e.shiftKey)}>
                    Revenue (Labor)
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                 <TableHead className="w-[100px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && <TableRow><TableCell colSpan={9} className="text-center">Loading...</TableCell></TableRow>}
              {!isLoading && paginatedJobs.map((job) => {
                const isOpen = openRow === job.id;
                const totalCost = calculateGrandTotal(job);
                const revenue = calculateLaborTotal(job);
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
                      <TableCell className="font-medium hidden sm:table-cell">{job.id.substring(0, 7)}</TableCell>
                      <TableCell>{getCustomerName(job.customerId)}</TableCell>
                      <TableCell className="hidden lg:table-cell">{job.description}</TableCell>
                      <TableCell className="hidden md:table-cell">{new Date(job.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Select
                            value={job.status}
                            onValueChange={(newStatus: Job['status']) => handleStatusChange(job, newStatus)}
                          >
                            <SelectTrigger className={`w-[150px] focus:ring-0 border-none !bg-transparent ${
                                  job.status === 'Estimate' ? 'text-purple-500' :
                                  job.status === 'Completed' ? 'text-green-500' :
                                  job.status === 'In Progress' ? 'text-blue-500' :
                                  job.status === 'Waiting for Parts' ? 'text-yellow-500' :
                                  job.status === 'Pen Payment' ? 'text-orange-500' :
                                  'text-red-500'
                                }`}>
                              <SelectValue />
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
                      </TableCell>
                      <TableCell className="text-right">${totalCost.toFixed(2)}</TableCell>
                      <TableCell className="text-right hidden lg:table-cell">${revenue.toFixed(2)}</TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                         <Button asChild variant="outline" size="icon" className="h-8 w-8">
                              <Link href={`/jobs/${job.id}`}>
                                <FileText className="h-4 w-4" />
                                <span className="sr-only">View Job Details</span>
                              </Link>
                            </Button>
                      </TableCell>
                    </TableRow>
                    {isOpen && (
                      <TableRow>
                        <TableCell colSpan={9}>
                            <div className="p-4 bg-muted/50">
                                <div className="flex justify-between items-center mb-2">
                                  <h4 className="font-semibold">Job Notes</h4>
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
                    )}
                  </React.Fragment>
                )
              })}
            </TableBody>
          </Table>
           <DataTablePagination
              count={jobsToShow.length}
              page={page}
              perPage={perPage}
              onPageChange={setPage}
              onPerPageChange={(value) => {
                setPerPage(value);
                setPage(0);
              }}
            />
        </CardContent>
      </Card>
    </div>
  );
}

    

    
