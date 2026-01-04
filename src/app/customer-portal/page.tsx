'use client';
import { getJobsCollection, getCustomersCollection, getVehiclesCollection } from "@/lib/data";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Home } from "lucide-react";
import type { Customer, Vehicle, Job } from "@/lib/types";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { useMemo } from "react";

export default function CustomerPortalPage() {
  const db = useFirestore();
  const jobsCollection = useMemoFirebase(() => db ? getJobsCollection(db) : null, [db]);
  const customersCollection = useMemoFirebase(() => db ? getCustomersCollection(db) : null, [db]);
  const vehiclesCollection = useMemoFirebase(() => db ? getVehiclesCollection(db) : null, [db]);

  const { data: allJobs, isLoading: jobsLoading } = useCollection<Job>(jobsCollection);
  const { data: allCustomers, isLoading: customersLoading } = useCollection<Customer>(customersCollection);
  const { data: allVehicles, isLoading: vehiclesLoading } = useCollection<Vehicle>(vehiclesCollection);

  const sortedJobs = useMemo(() => {
    if (!allJobs) return [];

    return [...allJobs].sort((a, b) => {
      // Primary sort: 'Completed' jobs go to the bottom
      if (a.status === 'Completed' && b.status !== 'Completed') {
        return 1;
      }
      if (a.status !== 'Completed' && b.status === 'Completed') {
        return -1;
      }

      // Secondary sort: for all jobs, sort by most recent date
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [allJobs]);

  const getStatusVariant = (status: Job['status']): 'success' | 'secondary' | 'destructive' | 'warning' | 'pending' | 'default' => {
    switch (status) {
      case 'Completed': return 'success';
      case 'In Progress': return 'secondary';
      case 'Cancelled': return 'destructive';
      case 'Waiting for Parts': return 'warning';
      case 'Pending Payment': return 'pending';
      default: return 'default';
    }
  };

  const getVehicleName = (vehicleId: string) => {
    const vehicle = allVehicles?.find(v => v.id === vehicleId);
    return vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'N/A';
  }
  
  const getCustomerName = (customerId: string) => {
    const customer = allCustomers?.find(c => c.id === customerId);
    return customer ? customer.name : 'N/A';
  }

  const isLoading = jobsLoading || customersLoading || vehiclesLoading;

  return (
    <div className="dark flex justify-center bg-background p-4 sm:p-8 min-h-screen text-foreground">
      <div className="w-full max-w-6xl space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Service History</h1>
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Home
            </Link>
          </Button>
        </header>

        <Card>
            <CardHeader>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Customer</TableHead>
                            <TableHead>Vehicle</TableHead>
                            <TableHead className="hidden sm:table-cell">Service</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading && <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>}
                        {!isLoading && sortedJobs?.map(job => (
                            <TableRow key={job.id}>
                                <TableCell>{getCustomerName(job.customerId)}</TableCell>
                                <TableCell className="font-medium">{getVehicleName(job.vehicleId)}</TableCell>
                                <TableCell className="hidden sm:table-cell">{job.description}</TableCell>
                                <TableCell>{new Date(job.createdAt).toLocaleDateString()}</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusVariant(job.status)}>{job.status}</Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {!isLoading && sortedJobs?.length === 0 && (
                    <p className="text-muted-foreground text-center p-8">There is no service history yet.</p>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
