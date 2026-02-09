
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
import { DollarSign, Wrench, Trash2, FilePenLine, ArrowUpDown, PlusCircle, ListTodo, ArrowUp, ArrowDown, FileText } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { Job, Customer, Vehicle, JobNote, UrgentAction } from '@/lib/types';
import { EditJobForm } from '../jobs/_components/edit-job-form';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { DataTablePagination } from '@/components/ui/data-table-pagination';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { type DateRange } from 'react-day-picker';


type SortableJobKeys = keyof Job | 'customerName' | 'vehicleName' | 'totalCost';
type SortConfig = { key: SortableJobKeys; direction: 'ascending' | 'descending' };

const TAX_RATE_KEY = '5280-tax-rate';
const DASHBOARD_SORT_CONFIG_KEY = '5280-dashboard-sort-config';
const DEFAULT_TAX_RATE = 8;
const SHOP_ADDRESS_KEY = '5280-shop-address';
const DEFAULT_SHOP_ADDRESS = '332 Norfolk St Unit C\nAurora CO 80011';
const SHOP_PHONE_KEY = '5280-shop-phone';
const DEFAULT_SHOP_PHONE = '(720) 235-9449';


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
  const [sortConfig, setSortConfig] = useState<SortConfig[]>([]);
  const [newActionText, setNewActionText] = useState('');
  const [taxRate, setTaxRate] = useState(DEFAULT_TAX_RATE);
  const [shopAddress, setShopAddress] = useState(DEFAULT_SHOP_ADDRESS);
  const [shopPhone, setShopPhone] = useState(DEFAULT_SHOP_PHONE);

  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(25);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCompleted, setShowCompleted] = useState(true);
  const [showEstimates, setShowEstimates] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  useEffect(() => {
    if (initialUrgentActions) {
      const sortedActions = [...initialUrgentActions].sort((a, b) => a.position - b.position);
      setUrgentActions(sortedActions);
    }
  }, [initialUrgentActions]);

  useEffect(() => {
    const savedTaxRate = localStorage.getItem(TAX_RATE_KEY);
    setTaxRate(savedTaxRate ? parseFloat(savedTaxRate) : DEFAULT_TAX_RATE);
    const savedAddress = localStorage.getItem(SHOP_ADDRESS_KEY);
    setShopAddress(savedAddress || DEFAULT_SHOP_ADDRESS);
    const savedPhone = localStorage.getItem(SHOP_PHONE_KEY);
    setShopPhone(savedPhone || DEFAULT_SHOP_PHONE);
  }, []);

  useEffect(() => {
    const savedSortConfig = localStorage.getItem(DASHBOARD_SORT_CONFIG_KEY);
    if (savedSortConfig) {
        try {
            const parsed = JSON.parse(savedSortConfig);
            // Allow empty array to be set, as it triggers default sort
            if (Array.isArray(parsed)) { 
                setSortConfig(parsed);
            }
        } catch (e) {
            console.error("Failed to parse dashboard sort config", e);
        }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(DASHBOARD_SORT_CONFIG_KEY, JSON.stringify(sortConfig));
  }, [sortConfig]);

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
    if (!job) return { customerName: 'N/A', vehicleName: 'N/A', customer: null, vehicle: null };
    const customer = customers?.find(c => c.id === job.customerId);
    const vehicle = vehicles?.find(v => v.id === job.vehicleId);
    return {
      customerName: customer?.name || 'N/A',
      vehicleName: vehicle ? `${vehicle.make} ${vehicle.model}` : 'N_A',
      customer,
      vehicle,
    };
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

  const generateAndShowPdf = (job: Job) => {
    const { customer, vehicle } = getJobDetails(job.id);
    if (!job || !customer || !vehicle) return;
    
    const partsSubtotal = (job.parts || []).reduce((total, part) => total + (part.quantity * part.unitCost), 0);
    const laborSubtotal = (job.labor || []).reduce((total, item) => total + (item.hours * item.rate), 0);
    const taxAmount = job.taxable ? partsSubtotal * (taxRate / 100) : 0;
    const totalCost = partsSubtotal + laborSubtotal + taxAmount;

    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
    let yPos = 20;

    // Header
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("5280 AUTO", 20, yPos);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(shopAddress.split('\n'), 20, yPos + 5);
    
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE", 190, yPos, { align: "right" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`# ${job.id.substring(0, 7).toUpperCase()}`, 190, yPos + 7, { align: "right" });
    doc.text(`Date: ${new Date(job.createdAt).toLocaleDateString()}`, 190, yPos + 12, { align: "right" });
    
    yPos += 30;
    
    // Bill To and Vehicle
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("BILL TO", 20, yPos);
    doc.setFont("helvetica", "normal");
    doc.text(customer.name, 20, yPos + 5);
    doc.text(customer.phone, 20, yPos + 10);

    doc.setFont("helvetica", "bold");
    doc.text("VEHICLE", 190, yPos, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.text(`${vehicle.year} ${vehicle.make} ${vehicle.model}`, 190, yPos + 5, { align: "right" });
    doc.text(`VIN: ${vehicle.vin}`, 190, yPos + 10, { align: "right" });
    
    yPos += 25;

    // Parts Table
    if (job.parts && job.parts.length > 0) {
        autoTable(doc, {
            startY: yPos,
            head: [['Description', 'Quantity', 'Unit Cost', 'Total']],
            body: job.parts.map(p => [p.description, p.quantity, `$${p.unitCost.toFixed(2)}`, `$${(p.quantity * p.unitCost).toFixed(2)}`]),
            theme: 'striped',
            headStyles: { fillColor: [220, 53, 69] },
            styles: { fontSize: 10 },
            didDrawPage: (data) => { yPos = data.cursor?.y || yPos },
            columnStyles: {
                0: { cellWidth: 'auto' },
                1: { cellWidth: 25, halign: 'center' },
                2: { cellWidth: 30, halign: 'right' },
                3: { cellWidth: 30, halign: 'right' },
            }
        });
        yPos = (doc as any).lastAutoTable.finalY + 10;
    }

    // Labor Table
    if (job.labor && job.labor.length > 0) {
        autoTable(doc, {
            startY: yPos,
            head: [['Description', 'Hours', 'Rate', 'Total']],
            body: job.labor.map(l => [l.description, l.hours.toFixed(2), `$${l.rate.toFixed(2)}`, `$${(l.hours * l.rate).toFixed(2)}`]),
            theme: 'striped',
            headStyles: { fillColor: [220, 53, 69] },
            styles: { fontSize: 10 },
            didDrawPage: (data) => { yPos = data.cursor?.y || yPos },
             columnStyles: {
                0: { cellWidth: 'auto' },
                1: { cellWidth: 25, halign: 'center' },
                2: { cellWidth: 30, halign: 'right' },
                3: { cellWidth: 30, halign: 'right' },
            }
        });
        yPos = (doc as any).lastAutoTable.finalY + 10;
    }

    // Totals
    if (yPos > pageHeight - 50) { // Check if there's enough space for totals
      doc.addPage();
      yPos = 20;
    }

    const totalsBody = [
        ['Parts Subtotal', `$${partsSubtotal.toFixed(2)}`],
        ['Labor Subtotal', `$${laborSubtotal.toFixed(2)}`],
    ];
    if (job.taxable) {
        totalsBody.push([`Tax (${taxRate.toFixed(2)}%)`, `$${taxAmount.toFixed(2)}`]);
    }
    totalsBody.push(['Total', `$${totalCost.toFixed(2)}`]);
    
    autoTable(doc, {
        startY: yPos,
        body: totalsBody,
        theme: 'plain',
        styles: { fontSize: 10 },
        columnStyles: {
            0: { halign: 'right', fontStyle: 'bold' },
            1: { halign: 'right' },
        },
        tableWidth: 80,
        margin: { left: 110 }
    });

    // Footer
    const footerY = pageHeight - 20;
    doc.setFontSize(8);
    doc.text("Thank you for your business!", doc.internal.pageSize.width / 2, footerY, { align: "center" });
    doc.text(`5280 Auto | ${shopPhone} | 5280AutoLLC@Gmail.com`, doc.internal.pageSize.width / 2, footerY + 5, { align: "center" });

    doc.output('dataurlnewwindow');
  };

  const filteredJobs = useMemo(() => {
    if (!jobs) return [];
    
    let jobsToFilter = jobs;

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
      const customerName = getJobDetails(job.id).customerName.toLowerCase();
      const vehicleName = getJobDetails(job.id).vehicleName.toLowerCase();
      return (
        customerName.includes(lowercasedQuery) ||
        vehicleName.includes(lowercasedQuery) ||
        job.description.toLowerCase().includes(lowercasedQuery) ||
        job.status.toLowerCase().includes(lowercasedQuery)
      );
    });
  }, [jobs, searchQuery, customers, vehicles, showCompleted, showEstimates, dateRange]);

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
            aValue = getJobDetails(a.id).customerName;
            bValue = getJobDetails(b.id).customerName;
          } else if (config.key === 'vehicleName') {
            aValue = getJobDetails(a.id).vehicleName;
            bValue = getJobDetails(b.id).vehicleName;
          } else if (config.key === 'totalCost') {
            aValue = calculateGrandTotal(a);
            bValue = calculateGrandTotal(b);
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
    } else {
      // Default sorting logic if no sortConfig is specified
      sortableItems.sort((a, b) => {
        const statusValueA = statusOrder[a.status] || 99;
        const statusValueB = statusOrder[b.status] || 99;
        if (statusValueA !== statusValueB) {
          return statusValueA - statusValueB;
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }
    return sortableItems;
  }, [filteredJobs, customers, vehicles, sortConfig, taxRate]);
  
  const paginatedJobs = useMemo(() => {
    const startIndex = page * perPage;
    return sortedJobs.slice(startIndex, startIndex + perPage);
  }, [sortedJobs, page, perPage]);


  const requestSort = (key: SortableJobKeys, isShiftHeld: boolean) => {
    if (!isShiftHeld) {
      // Default single-column sort behavior
      const currentSort = sortConfig.find(sc => sc.key === key);
      let direction: 'ascending' | 'descending' = 'ascending';
      if (currentSort && currentSort.direction === 'ascending') {
        direction = 'descending';
      }
      setSortConfig([{ key, direction }]);
    } else {
      // Multi-column sort behavior
      const existingSortIndex = sortConfig.findIndex(sc => sc.key === key);
      const newSortConfig = [...sortConfig];
      if (existingSortIndex > -1) {
        const currentDirection = newSortConfig[existingSortIndex].direction;
        if (currentDirection === 'ascending') {
          newSortConfig[existingSortIndex].direction = 'descending';
        } else {
          newSortConfig.splice(existingSortIndex, 1);
        }
      } else {
        newSortConfig.push({ key, direction: 'ascending' });
      }
      setSortConfig(newSortConfig);
    }
  };

  const jobsInProgress = jobs?.filter(j => j.status === 'In Progress').length || 0;
  
  const totalRevenue = useMemo(() => {
    return (jobs || [])
      ?.filter(j => j.status === 'Completed')
      .reduce((acc, job) => acc + calculateLaborTotal(job), 0) || 0;
  }, [jobs]);

  const getStatusVariant = (
    status: Job['status']
  ): 'success' | 'secondary' | 'destructive' | 'warning' | 'pending' | 'default' | 'outline' => {
    switch (status) {
      case 'Estimate':
        return 'outline';
      case 'Completed':
        return 'success';
      case 'In Progress':
        return 'secondary';
      case 'Cancelled':
        return 'destructive';
      case 'Waiting for Parts':
        return 'warning';
      case 'Pen Payment':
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
      setSelectedJob(null);
    }
  };
  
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


  const isLoading = jobsLoading || customersLoading || vehiclesLoading || actionsLoading;

  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <h2 className="text-3xl font-bold tracking-tight">
          Dashboard
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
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
                From completed jobs (labor only)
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
        </div>

        <div className="grid grid-cols-1 gap-4 lg:gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Urgent Actions</CardTitle>
              <CardDescription>A to-do list for important tasks.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-2 mb-4">
                <Input 
                  placeholder="Add a new action..."
                  value={newActionText}
                  onChange={(e) => setNewActionText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddAction()}
                  className="flex-grow"
                />
                <Button onClick={handleAddAction} className="w-full sm:w-auto">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add
                </Button>
              </div>
              {isLoading && <p className="text-sm text-muted-foreground text-center py-4">Loading actions...</p>}
              {!isLoading && urgentActions && urgentActions.length > 0 ? (
                <ul className="space-y-2">
                  {urgentActions.map((action, index) => (
                    <li key={action.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-muted/50 p-3 rounded-md gap-2">
                      <div className="flex items-center gap-3">
                        <ListTodo className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                        <span className="font-bold text-destructive break-words">{action.text}</span>
                      </div>
                      <div className="flex items-center self-end sm:self-center">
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
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>All Jobs</CardTitle>
                  <CardDescription>A list of all jobs.</CardDescription>
                </div>
                <div className="flex items-center gap-2 w-full flex-wrap justify-end sm:w-auto">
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
                    <TableHead>
                      <Button variant="ghost" onClick={(e) => requestSort('customerName', e.shiftKey)}>
                        Customer
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="hidden sm:table-cell">
                      <Button variant="ghost" onClick={(e) => requestSort('vehicleName', e.shiftKey)}>
                        Vehicle
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="hidden md:table-cell">
                       <Button variant="ghost" onClick={(e) => requestSort('description', e.shiftKey)}>
                        Service
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="hidden lg:table-cell">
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
                    <TableHead className="text-right hidden sm:table-cell">
                      <Button variant="ghost" onClick={(e) => requestSort('totalCost', e.shiftKey)}>
                        Total Price
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="w-[100px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading && <TableRow><TableCell colSpan={7} className="text-center">Loading...</TableCell></TableRow>}
                  {!isLoading && paginatedJobs.map(job => {
                    const { customerName, vehicleName } = getJobDetails(job.id);
                    const totalCost = calculateGrandTotal(job);
                    return (
                       <TableRow key={job.id}>
                          <TableCell>
                            <Link
                              href={`/jobs/${job.id}`}
                              className="font-medium hover:underline"
                            >
                              {customerName}
                            </Link>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">{vehicleName}</TableCell>
                          <TableCell className="hidden md:table-cell">{job.description}</TableCell>
                           <TableCell className="hidden lg:table-cell">{new Date(job.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell>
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
                          <TableCell className="text-right hidden sm:table-cell">${totalCost.toFixed(2)}</TableCell>
                          <TableCell className="flex justify-end space-x-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => generateAndShowPdf(job)}
                                className="h-8 w-8"
                              >
                                <FileText className="h-4 w-4" />
                                <span className="sr-only">View Invoice</span>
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
                    );
                  })}
                </TableBody>
              </Table>
              <DataTablePagination
                count={sortedJobs.length}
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
      </div>
      <EditJobForm
        isOpen={isEditModalOpen}
        onOpenChange={setEditModalOpen}
        onJobUpdated={handleUpdateJob}
        onJobDeleted={handleDeleteJob}
        job={selectedJob}
        customers={customers || []}
        vehicles={vehicles || []}
      />
    </>
  );
}
