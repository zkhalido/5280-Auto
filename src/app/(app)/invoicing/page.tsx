
'use client';
import React, { useMemo, useState, useEffect } from 'react';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getJobsCollection, getCustomersCollection, getVehiclesCollection, updateJob } from '@/lib/data';
import { FileText, ArrowUpDown, Eye } from 'lucide-react';
import type { Job, Customer, Vehicle } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { EditInvoiceDialog } from './_components/edit-invoice-dialog';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { AppLogo } from '@/components/app-logo';
import { Icons } from '@/components/icons';

type SortableKeys = keyof Job | 'customerName' | 'vehicleName' | 'totalCost';

const statusOrder: Record<Job['status'], number> = {
  'In Progress': 1,
  'Waiting for Parts': 2,
  'Pending Payment': 3,
  'Completed': 4,
  'Cancelled': 5,
};

const TAX_RATE_KEY = '5280-tax-rate';
const DEFAULT_TAX_RATE = 8;
const SHOP_ADDRESS_KEY = '5280-shop-address';
const DEFAULT_SHOP_ADDRESS = '332 Norfolk St Unit C\nAurora CO 80011';
const SHOP_PHONE_KEY = '5280-shop-phone';
const DEFAULT_SHOP_PHONE = '(720) 235-9449';


export default function InvoicingPage() {
  const db = useFirestore();
  const jobsCollection = useMemoFirebase(() => db ? getJobsCollection(db) : null, [db]);
  const customersCollection = useMemoFirebase(() => db ? getCustomersCollection(db) : null, [db]);
  const vehiclesCollection = useMemoFirebase(() => db ? getVehiclesCollection(db) : null, [db]);

  const { data: jobs, isLoading: jobsLoading } = useCollection<Job>(jobsCollection);
  const { data: customers, isLoading: customersLoading } = useCollection<Customer>(customersCollection);
  const { data: vehicles, isLoading: vehiclesLoading } = useCollection<Vehicle>(vehiclesCollection);
  
  const [sortConfig, setSortConfig] = useState<{ key: SortableKeys; direction: 'ascending' | 'descending' } | null>(null);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [taxRate, setTaxRate] = useState(DEFAULT_TAX_RATE);
  const [shopAddress, setShopAddress] = useState(DEFAULT_SHOP_ADDRESS);
  const [shopPhone, setShopPhone] = useState(DEFAULT_SHOP_PHONE);

   useEffect(() => {
    const savedTaxRate = localStorage.getItem(TAX_RATE_KEY);
    setTaxRate(savedTaxRate ? parseFloat(savedTaxRate) : DEFAULT_TAX_RATE);
    const savedAddress = localStorage.getItem(SHOP_ADDRESS_KEY);
    setShopAddress(savedAddress || DEFAULT_SHOP_ADDRESS);
    const savedPhone = localStorage.getItem(SHOP_PHONE_KEY);
    setShopPhone(savedPhone || DEFAULT_SHOP_PHONE);
  }, []);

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

  const sortedJobs = useMemo(() => {
    let sortableItems = [...(jobs || [])];
    
    if (!sortConfig) {
      sortableItems.sort((a, b) => {
        const statusSort = statusOrder[a.status] - statusOrder[b.status];
        if (statusSort !== 0) return statusSort;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      return sortableItems;
    }
    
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
        aValue = calculateGrandTotal(a);
        bValue = calculateGrandTotal(b);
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
    
    return sortableItems;
  }, [jobs, customers, vehicles, sortConfig, taxRate]);

  const requestSort = (key: SortableKeys) => {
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

  const handleUpdateJob = (updatedJob: Job) => {
    if (db) {
      const { id, ...jobData } = updatedJob;
      updateJob(db, id, jobData);
    }
    setEditModalOpen(false);
  };

  const isLoading = jobsLoading || customersLoading || vehiclesLoading;

  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <h2 className="text-3xl font-bold tracking-tight">Invoicing</h2>
        <Card>
          <CardHeader>
            <CardTitle>All Jobs / Invoices</CardTitle>
            <CardDescription>
              Every job automatically generates an invoice item. Click Edit to modify line items or Preview to see the printable invoice.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('customerName')}>
                      Customer
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="hidden sm:table-cell">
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
                      Total
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="w-[180px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && <TableRow><TableCell colSpan={7} className="text-center">Loading invoices...</TableCell></TableRow>}
                {!isLoading && sortedJobs.map(job => {
                  const { customerName, vehicleName } = getJobDetails(job.id);
                  const grandTotal = calculateGrandTotal(job);
                  return (
                    <TableRow key={job.id}>
                      <TableCell className="font-medium">{customerName}</TableCell>
                      <TableCell className="hidden sm:table-cell">{vehicleName}</TableCell>
                      <TableCell className="hidden md:table-cell">{job.description}</TableCell>
                      <TableCell>{new Date(job.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(job.status)}>{job.status}</Badge>
                      </TableCell>
                       <TableCell className="text-right font-medium">${grandTotal.toFixed(2)}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditClick(job)}>
                            <FileText className="mr-2 h-4 w-4" />
                            Edit
                        </Button>
                         <Button variant="secondary" size="sm" onClick={() => generateAndShowPdf(job)}>
                            <Eye className="mr-2 h-4 w-4" />
                            Preview
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
       <EditInvoiceDialog
        isOpen={isEditModalOpen}
        onOpenChange={setEditModalOpen}
        job={selectedJob}
        onJobUpdated={handleUpdateJob}
      />
    </>
  );
}
    

    
