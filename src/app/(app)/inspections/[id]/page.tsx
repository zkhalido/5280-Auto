
'use client';

import { getInspectionDoc, getCustomerDoc, getVehicleDoc } from "@/lib/data";
import { useParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Inspection, Customer, Vehicle, InspectionItem } from "@/lib/types";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { FileText } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useEffect, useState, useMemo } from "react";
import { notFound } from "next/navigation";
import { useToast } from "@/hooks/use-toast";


const SHOP_ADDRESS_KEY = '5280-shop-address';
const DEFAULT_SHOP_ADDRESS = '332 Norfolk St Unit C\nAurora CO 80011';
const SHOP_PHONE_KEY = '5280-shop-phone';
const DEFAULT_SHOP_PHONE = '(720) 235-9449';

export default function InspectionDetailPage() {
  const db = useFirestore();
  const params = useParams();
  const id = params.id as string;

  const [shopAddress, setShopAddress] = useState(DEFAULT_SHOP_ADDRESS);
  const [shopPhone, setShopPhone] = useState(DEFAULT_SHOP_PHONE);
  const { toast } = useToast();

  useEffect(() => {
    const savedAddress = localStorage.getItem(SHOP_ADDRESS_KEY);
    setShopAddress(savedAddress || DEFAULT_SHOP_ADDRESS);
    const savedPhone = localStorage.getItem(SHOP_PHONE_KEY);
    setShopPhone(savedPhone || DEFAULT_SHOP_PHONE);
  }, []);
  
  const inspectionRef = useMemoFirebase(() => db ? getInspectionDoc(db, id) : null, [db, id]);
  const { data: inspection, isLoading: inspectionLoading, error } = useDoc<Inspection>(inspectionRef);

  const customerRef = useMemoFirebase(() => (db && inspection) ? getCustomerDoc(db, inspection.customerId) : null, [db, inspection]);
  const { data: customer, isLoading: customerLoading } = useDoc<Customer>(customerRef);
  
  const vehicleRef = useMemoFirebase(() => (db && inspection) ? getVehicleDoc(db, inspection.vehicleId) : null, [db, inspection]);
  const { data: vehicle, isLoading: vehicleLoading } = useDoc<Vehicle>(vehicleRef);
  
  if (error) {
    notFound();
  }

  const isLoading = inspectionLoading || customerLoading || vehicleLoading;

  const getStatusVariant = (status: 'good' | 'attention' | 'urgent') => {
    switch (status) {
      case 'good': return 'success';
      case 'attention': return 'warning';
      case 'urgent': return 'destructive';
      default: return 'default';
    }
  };
  
  const groupedItems = useMemo(() => {
    if (!inspection?.items) return {};
    return inspection.items.reduce((acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    }, {} as Record<string, InspectionItem[]>);
  }, [inspection]);

  const generateAndShowPdf = () => {
    try {
      if (!inspection || !customer || !vehicle) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Cannot generate PDF. Missing inspection, customer, or vehicle data.",
        });
        return;
      }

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
      doc.text("Vehicle Inspection Report", 190, yPos, { align: "right" });
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(`Report ID: ${inspection.id.substring(0, 7).toUpperCase()}`, 190, yPos + 7, { align: "right" });
      doc.text(`Date: ${new Date(inspection.inspectionDate).toLocaleDateString()}`, 190, yPos + 12, { align: "right" });
      
      yPos += 30;
      
      // Customer and Vehicle
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text("CUSTOMER", 20, yPos);
      doc.setFont("helvetica", "normal");
      doc.text(customer.name, 20, yPos + 5);

      doc.setFont("helvetica", "bold");
      doc.text("VEHICLE", 190, yPos, { align: "right" });
      doc.setFont("helvetica", "normal");
      doc.text(`${vehicle.year} ${vehicle.make} ${vehicle.model}`, 190, yPos + 5, { align: "right" });
      doc.text(`VIN: ${vehicle.vin}`, 190, yPos + 10, { align: "right" });
      
      yPos += 25;

      const tableBody: any[] = [];
      Object.keys(groupedItems).forEach(category => {
          tableBody.push([{
              content: category,
              colSpan: 3,
              styles: { fontStyle: 'bold', fillColor: [230, 230, 230], textColor: [20, 20, 20] },
          }]);
          groupedItems[category].forEach(item => {
              let statusStyle = {};
              switch (item.status) {
                  case 'good':
                      statusStyle = { textColor: [0, 150, 0] };
                      break;
                  case 'attention':
                      statusStyle = { textColor: [255, 165, 0] };
                      break;
                  case 'urgent':
                      statusStyle = { textColor: [220, 53, 69] };
                      break;
              }
              tableBody.push([
                  item.name,
                  { content: item.status.charAt(0).toUpperCase() + item.status.slice(1), styles: { ...statusStyle, fontStyle: 'bold', halign: 'center' } },
                  item.notes || 'N/A'
              ]);
          });
      });

      autoTable(doc, {
          startY: yPos,
          head: [['Item', 'Status', 'Notes']],
          body: tableBody,
          theme: 'grid',
          headStyles: { fillColor: [220, 53, 69], textColor: [255, 255, 255] },
          styles: { fontSize: 10 },
          didDrawPage: (data) => { yPos = data.cursor?.y || yPos },
      });
      
      yPos = (doc as any).lastAutoTable.finalY + 10;

      // Technician Summary
      if (inspection.summaryNotes) {
        if (yPos > pageHeight - 40) {
          doc.addPage();
          yPos = 20;
        }
        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.text("Technician Summary", 20, yPos);
        yPos += 7;
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        const summaryLines = doc.splitTextToSize(inspection.summaryNotes, 170);
        doc.text(summaryLines, 20, yPos);
        yPos += summaryLines.length * 5;
      }

      // Footer
      const footerY = pageHeight - 20;
      doc.setFontSize(8);
      doc.text("Thank you for your business!", doc.internal.pageSize.width / 2, footerY, { align: "center" });
      doc.text(`5280 Auto | ${shopPhone} | 5280AutoLLC@Gmail.com`, doc.internal.pageSize.width / 2, footerY + 5, { align: "center" });

      doc.output('dataurlnewwindow');
    } catch (e: any) {
      console.error("Failed to generate PDF:", e);
      toast({
        variant: "destructive",
        title: "PDF Generation Failed",
        description: "An unexpected error occurred while creating the PDF.",
      });
    }
  };
  
  if (isLoading) {
    return <div className="p-8">Loading...</div>; // Or a skeleton loader
  }
  
  if (!inspection) {
      return notFound();
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">
          Inspection Report: {inspection.id.substring(0,7)}
        </h2>
        <Button onClick={generateAndShowPdf}>
            <FileText className="mr-2 h-4 w-4" />
            Generate PDF
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent>
              {customer ? (
                <div className="space-y-1 text-sm">
                  <p className="font-semibold">{customer.name}</p>
                  <p className="text-muted-foreground">{customer.email}</p>
                  <p className="text-muted-foreground">{customer.phone}</p>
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
                <div className="space-y-1 text-sm">
                   <p className="font-semibold">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                   <p className="text-muted-foreground">VIN: {vehicle.vin}</p>
                </div>
              ) : <p>Vehicle not found.</p>}
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
              <CardTitle>Inspection Details</CardTitle>
            </CardHeader>
            <CardContent>
                 <div className="space-y-1 text-sm">
                   <p><span className="font-semibold">Technician:</span> {inspection.technicianName}</p>
                   <p><span className="font-semibold">Date:</span> {new Date(inspection.inspectionDate).toLocaleString()}</p>
                </div>
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Checklist Results</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
            {groupedItems && Object.entries(groupedItems).map(([category, items]) => (
                <div key={category}>
                    <h3 className="text-lg font-semibold mb-2">{category}</h3>
                    <div className="grid gap-4">
                        {(items as InspectionItem[]).map((item, index) => (
                             <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-2 items-start p-3 rounded-md border bg-muted/50">
                                <span className="font-medium">{item.name}</span>
                                <div className="flex items-center">
                                    <Badge variant={getStatusVariant(item.status)} className="capitalize">{item.status}</Badge>
                                </div>
                                <p className="text-sm text-muted-foreground md:col-span-3">{item.notes || 'No notes'}</p>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </CardContent>
      </Card>
       {inspection.summaryNotes && (
          <Card>
            <CardHeader>
              <CardTitle>Technician Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{inspection.summaryNotes}</p>
            </CardContent>
          </Card>
        )}
    </div>
  );
}
