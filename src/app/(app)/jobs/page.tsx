
'use client';
import React, { useState, useMemo, useEffect } from 'react';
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
import { Button } from '@/components/ui/button';
import { getJobsCollection, getCustomersCollection, getVehiclesCollection, updateJob, deleteJob, addJob, addNoteToJob, getCustomerDoc, getVehicleDoc } from '@/lib/data';
import { PlusCircle, Trash2, FilePenLine, ChevronDown, ArrowUpDown, FileText, Eye, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import type { Job, Customer, Vehicle, JobNote } from '@/lib/types';
import { CreateJobForm } from './_components/create-job-form';
import { EditJobForm } from './_components/edit-job-form';
import { EditInvoiceDialog } from './_components/edit-invoice-dialog';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getDoc, setDoc } from 'firebase/firestore';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { DataTablePagination } from '@/components/ui/data-table-pagination';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { SendMessageDialog } from './_components/send-message-dialog';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { type DateRange } from 'react-day-picker';

type SortableJobKeys = keyof Job | 'customerName' | 'vehicleName' | 'totalCost';
type SortConfig = { key: SortableJobKeys; direction: 'ascending' | 'descending' };


const TAX_RATE_KEY = '5280-tax-rate';
const JOBS_SORT_CONFIG_KEY = '5280-jobs-sort-config';
const DEFAULT_SORT_CONFIG: SortConfig[] = [{ key: 'status', direction: 'ascending' }];
const DEFAULT_TAX_RATE = 8;
const SHOP_ADDRESS_KEY = '5280-shop-address';
const DEFAULT_SHOP_ADDRESS = '332 Norfolk St Unit C\nAurora CO 80011';
const SHOP_PHONE_KEY = '5280-shop-phone';
const DEFAULT_SHOP_PHONE = '(720) 235-9449';

export default function JobsPage() {
  const db = useFirestore();
  const jobsCollection = useMemoFirebase(() => db ? getJobsCollection(db) : null, [db]);
  const customersCollection = useMemoFirebase(() => db ? getCustomersCollection(db) : null, [db]);
  const vehiclesCollection = useMemoFirebase(() => db ? getVehiclesCollection(db) : null, [db]);

  const { data: jobs, isLoading: jobsLoading } = useCollection<Job>(jobsCollection);
  const { data: customers, isLoading: customersLoading } = useCollection<Customer>(customersCollection);
  const { data: vehicles, isLoading: vehiclesLoading } = useCollection<Vehicle>(vehiclesCollection);

  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isEditInvoiceModalOpen, setEditInvoiceModalOpen] = useState(false);
  const [isSendMessageModalOpen, setSendMessageModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [openRow, setOpenRow] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig[]>(DEFAULT_SORT_CONFIG);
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
    const savedTaxRate = localStorage.getItem(TAX_RATE_KEY);
    setTaxRate(savedTaxRate ? parseFloat(savedTaxRate) : DEFAULT_TAX_RATE);
    const savedAddress = localStorage.getItem(SHOP_ADDRESS_KEY);
    setShopAddress(savedAddress || DEFAULT_SHOP_ADDRESS);
    const savedPhone = localStorage.getItem(SHOP_PHONE_KEY);
    setShopPhone(savedPhone || DEFAULT_SHOP_PHONE);
  }, []);

  useEffect(() => {
    if (!db) return;

    const setupPlaceholderCustomer = async () => {
        const customerId = 'placeholder-customer';
        const customerRef = getCustomerDoc(db, customerId);
        try {
            const docSnap = await getDoc(customerRef);
            if (!docSnap.exists()) {
                console.log("Creating placeholder customer...");
                await setDoc(customerRef, {
                    id: customerId,
                    name: 'Shop Account',
                    email: '',
                    phone: '',
                    avatarUrl: '',
                    vehicleIds: [],
                });
            }
        } catch (error) {
            console.error("Error setting up placeholder customer:", error);
        }
    };

    const setupShopVehicle = async () => {
      const shopVehicleId = 'shop-task-vehicle';
      const vehicleRef = getVehicleDoc(db, shopVehicleId);
      
      try {
        const docSnap = await getDoc(vehicleRef);
        if (!docSnap.exists()) {
          console.log("Creating shop task vehicle...");
          await setDoc(vehicleRef, {
            id: shopVehicleId,
            make: 'Shop',
            model: 'Task',
            year: new Date().getFullYear(),
            vin: 'N/A',
            customerId: 'placeholder-customer',
            serviceHistory: []
          });
        }
      } catch (error) {
        console.error("Error setting up shop vehicle:", error);
      }
    };
    
    setupPlaceholderCustomer().then(() => {
        setupShopVehicle();
    });
  }, [db]);


  useEffect(() => {
    const savedSortConfig = localStorage.getItem(JOBS_SORT_CONFIG_KEY);
    if (savedSortConfig) {
      try {
        const parsed = JSON.parse(savedSortConfig);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSortConfig(parsed);
        }
      } catch (e) {
        console.error("Failed to parse jobs sort config", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(JOBS_SORT_CONFIG_KEY, JSON.stringify(sortConfig));
  }, [sortConfig]);

  const getJobDetails = (jobId: string) => {
    const job = jobs?.find(j => j.id === jobId);
    if (!job) return { customerName: 'N/A', vehicleName: 'N/A', customer: null, vehicle: null };
    const customer = customers?.find(c => c.id === job.customerId);
    const vehicle = vehicles?.find(v => v.id === job.vehicleId);
    return {
      customerName: customer?.name || 'N/A',
      vehicleName: vehicle ? `${vehicle.make} ${vehicle.model}` : 'N/A',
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
    let sortableItems = [...filteredJobs];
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

  const handleEditClick = (job: Job) => {
    setSelectedJob(job);
    setEditModalOpen(true);
  };
  
  const handleEditInvoiceClick = (job: Job) => {
    setSelectedJob(job);
    setEditInvoiceModalOpen(true);
  }
  
  const handleSendMessageClick = (job: Job) => {
    setSelectedJob(job);
    setSendMessageModalOpen(true);
  }

  const handleDeleteJob = (jobId: string) => {
    if (db) {
      deleteJob(db, jobId);
      setSelectedJob(null);
    }
  };
  
  const handleAddJob = (newJob: Omit<Job, 'id'>) => {
    if (db) {
      addJob(db, newJob);
    }
  };

  const handleUpdateJob = (updatedJob: Job) => {
    if (db) {
      const { id, ...jobData } = updatedJob;
      updateJob(db, id, jobData);
    }
    // Close the invoice modal if it's open
    setEditInvoiceModalOpen(false);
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

  const isLoading = jobsLoading || customersLoading || vehiclesLoading;
  
  const { customer: selectedCustomerForMessage, vehicle: selectedVehicleForMessage } = selectedJob ? getJobDetails(selectedJob.id) : { customer: null, vehicle: null };


  return (
    <>
      <div className="flex h-full flex-col space-y-4 p-4 md:p-8 pt-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <h2 className="text-3xl font-bold tracking-tight">Jobs</h2>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <Button onClick={() => setCreateModalOpen(true)} disabled={isLoading} className="w-full sm:w-auto justify-center">
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Job
            </Button>
          </div>
        </div>
        <Card className="flex flex-col flex-grow">
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <CardTitle>Job List</CardTitle>
                <CardDescription>Manage and track all repair jobs.</CardDescription>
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
          <CardContent className="flex-grow overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[48px]"></TableHead>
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
                  <TableHead className="text-right hidden md:table-cell">
                    <Button variant="ghost" onClick={(e) => requestSort('totalCost', e.shiftKey)}>
                      Total
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="w-[180px] text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && <TableRow><TableCell colSpan={8} className="text-center">Loading...</TableCell></TableRow>}
                {!isLoading && paginatedJobs.map(job => {
                  const { customerName, vehicleName } = getJobDetails(job.id);
                  const isOpen = openRow === job.id;
                  const totalCost = calculateGrandTotal(job);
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
                        <TableCell className="hidden sm:table-cell">{vehicleName}</TableCell>
                        <TableCell className="hidden md:table-cell">
                          {job.description}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          {new Date(job.createdAt).toLocaleDateString()}
                        </TableCell>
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
                        <TableCell className="text-right hidden md:table-cell">
                          ${totalCost.toFixed(2)}
                        </TableCell>
                        <TableCell className="flex justify-end space-x-1" onClick={(e) => e.stopPropagation()}>
                           <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditInvoiceClick(job)}>
                              <FileText className="h-4 w-4" />
                              <span className="sr-only">Edit Invoice</span>
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => generateAndShowPdf(job)}>
                              <Eye className="h-4 w-4" />
                              <span className="sr-only">Preview Invoice</span>
                            </Button>
                           <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleSendMessageClick(job)}>
                              <MessageSquare className="h-4 w-4" />
                              <span className="sr-only">Send Message</span>
                            </Button>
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
                      {isOpen && (
                        <TableRow>
                          <TableCell colSpan={8}>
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
      <CreateJobForm 
        isOpen={isCreateModalOpen}
        onOpenChange={setCreateModalOpen}
        onJobCreated={handleAddJob}
        customers={customers || []}
        vehicles={vehicles || []}
      />
      <EditJobForm
        isOpen={isEditModalOpen}
        onOpenChange={setEditModalOpen}
        onJobUpdated={handleUpdateJob}
        onJobDeleted={handleDeleteJob}
        job={selectedJob}
        customers={customers || []}
        vehicles={vehicles || []}
      />
      <EditInvoiceDialog
        isOpen={isEditInvoiceModalOpen}
        onOpenChange={setEditInvoiceModalOpen}
        job={selectedJob}
        onJobUpdated={handleUpdateJob}
      />
      <SendMessageDialog
        isOpen={isSendMessageModalOpen}
        onOpenChange={setSendMessageModalOpen}
        job={selectedJob}
        customer={selectedCustomerForMessage}
        vehicle={selectedVehicleForMessage}
        onMessageSent={(jobId) => {
            const job = jobs?.find(j => j.id === jobId);
            if (job) handleStatusChange(job, 'Completed');
        }}
      />
    </>
  );
}
