
'use client';
import { notFound, useParams } from "next/navigation";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { getJobDoc, getCustomerDoc, getVehicleDoc } from "@/lib/data";
import { useMemo, useEffect, useState } from "react";
import type { Job, Customer, Vehicle, PartLineItem, LaborLineItem } from "@/lib/types";
import { AppLogo } from "@/components/app-logo";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Printer } from "lucide-react";
import Link from "next/link";
import './invoice.css';


const TAX_RATE_KEY = '5280-tax-rate';
const DEFAULT_TAX_RATE = 8;
const SHOP_ADDRESS_KEY = '5280-shop-address';
const DEFAULT_SHOP_ADDRESS = '332 Norfolk St Unit C\nAurora CO 80011';
const SHOP_PHONE_KEY = '5280-shop-phone';
const DEFAULT_SHOP_PHONE = '(720) 235-9449';

export default function InvoicePage() {
    const db = useFirestore();
    const params = useParams();
    const id = params.id as string;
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

    const jobRef = useMemoFirebase(() => db ? getJobDoc(db, id) : null, [db, id]);
    const { data: job, isLoading: jobLoading, error } = useDoc<Job>(jobRef);

    const customerRef = useMemoFirebase(() => (db && job?.customerId) ? getCustomerDoc(db, job.customerId) : null, [db, job?.customerId]);
    const { data: customer, isLoading: customerLoading } = useDoc<Customer>(customerRef);
    
    const vehicleRef = useMemoFirebase(() => (db && job?.vehicleId) ? getVehicleDoc(db, job.vehicleId) : null, [db, job?.vehicleId]);
    const { data: vehicle, isLoading: vehicleLoading } = useDoc<Vehicle>(vehicleRef);

    const isLoading = jobLoading || customerLoading || vehicleLoading;

    const partsSubtotal = useMemo(() => {
      if (!job || !job.parts) return 0;
      return (job.parts || []).reduce((total, part) => total + (part.quantity * part.unitCost), 0);
    }, [job]);

    const laborSubtotal = useMemo(() => {
      if (!job || !job.labor) return 0;
      return (job.labor || []).reduce((total, item) => total + (item.hours * item.rate), 0);
    }, [job]);
    
    const taxAmount = (job && job.taxable) ? partsSubtotal * (taxRate / 100) : 0;
    const totalCost = partsSubtotal + laborSubtotal + taxAmount;

    if (error) notFound();
    if (isLoading) return <div className="p-8">Loading...</div>;
    if (!job) notFound();

    return (
        <div className="bg-background min-h-screen">
            <header className="bg-muted p-4 print:hidden">
                <div className="max-w-4xl mx-auto flex justify-between items-center">
                    <h1 className="text-xl font-semibold">Invoice</h1>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" asChild>
                            <Link href="/jobs">Back to Jobs</Link>
                        </Button>
                        <Button onClick={() => window.print()}>
                            <Printer className="mr-2 h-4 w-4" />
                            Print / Save as PDF
                        </Button>
                    </div>
                </div>
            </header>
            <main className="p-4 sm:p-8">
                <div id="invoice-content" className="max-w-4xl mx-auto bg-card text-card-foreground rounded-lg shadow-lg p-8 sm:p-12 border">
                    <header className="flex justify-between items-start mb-10">
                        <div>
                            <AppLogo />
                            <p className="text-muted-foreground text-sm mt-2 whitespace-pre-line">{shopAddress}</p>
                        </div>
                        <div className="text-right">
                            <h1 className="text-4xl font-bold text-primary">INVOICE</h1>
                            <p className="text-muted-foreground"># {job.id.substring(0, 7).toUpperCase()}</p>
                            <p className="text-muted-foreground mt-1">Date: {new Date(job.createdAt).toLocaleDateString()}</p>
                        </div>
                    </header>
                    
                    <section className="grid grid-cols-2 gap-8 mb-10">
                        <div>
                            <h2 className="text-sm font-semibold uppercase text-muted-foreground mb-2">Bill To</h2>
                            <p className="font-bold">{customer?.name}</p>
                            <p className="text-muted-foreground">{customer?.email}</p>
                            <p className="text-muted-foreground">{customer?.phone}</p>
                        </div>
                        <div className="text-right">
                             <h2 className="text-sm font-semibold uppercase text-muted-foreground mb-2">Vehicle</h2>
                             {vehicle && (
                                <>
                                    <p className="font-bold">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                                    <p className="text-muted-foreground">VIN: {vehicle.vin}</p>
                                </>
                             )}
                        </div>
                    </section>
                    
                    <section>
                         {job.parts?.length > 0 && (
                            <div className="mb-8">
                                <h3 className="text-lg font-semibold mb-2 border-b pb-2">Parts</h3>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Description</TableHead>
                                            <TableHead className="text-center">Quantity</TableHead>
                                            <TableHead className="text-right">Unit Cost</TableHead>
                                            <TableHead className="text-right">Total</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {job.parts.map(part => (
                                            <TableRow key={part.id}>
                                                <TableCell>{part.description}</TableCell>
                                                <TableCell className="text-center">{part.quantity}</TableCell>
                                                <TableCell className="text-right">${part.unitCost.toFixed(2)}</TableCell>
                                                <TableCell className="text-right">${(part.quantity * part.unitCost).toFixed(2)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {job.labor?.length > 0 && (
                            <div className="mb-8">
                                <h3 className="text-lg font-semibold mb-2 border-b pb-2">Labor</h3>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Description</TableHead>
                                            <TableHead className="text-center">Hours</TableHead>
                                            <TableHead className="text-right">Rate</TableHead>
                                            <TableHead className="text-right">Total</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {job.labor.map(item => (
                                            <TableRow key={item.id}>
                                                <TableCell>{item.description}</TableCell>
                                                <TableCell className="text-center">{item.hours.toFixed(2)}</TableCell>
                                                <TableCell className="text-right">${item.rate.toFixed(2)}</TableCell>
                                                <TableCell className="text-right">${(item.hours * item.rate).toFixed(2)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        <div className="flex justify-end">
                            <div className="w-full max-w-sm">
                                <Table>
                                    <TableBody>
                                        <TableRow>
                                            <TableCell>Parts Subtotal</TableCell>
                                            <TableCell className="text-right">${partsSubtotal.toFixed(2)}</TableCell>
                                        </TableRow>
                                         <TableRow>
                                            <TableCell>Labor Subtotal</TableCell>
                                            <TableCell className="text-right">${laborSubtotal.toFixed(2)}</TableCell>
                                        </TableRow>
                                        {job.taxable && (
                                            <TableRow>
                                                <TableCell>Tax ({taxRate.toFixed(2)}%)</TableCell>
                                                <TableCell className="text-right">${taxAmount.toFixed(2)}</TableCell>
                                            </TableRow>
                                        )}
                                        <TableRow className="text-lg font-bold">
                                            <TableCell>Total</TableCell>
                                            <TableCell className="text-right">${totalCost.toFixed(2)}</TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        </div>

                    </section>
                    
                    <footer className="mt-12 text-center text-muted-foreground text-sm">
                        <p>Thank you for your business!</p>
                        <p>5280 Auto | {shopPhone} | 5280AutoLLC@Gmail.com</p>
                    </footer>
                </div>
            </main>
        </div>
    )
}
