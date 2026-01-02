import { getJobs, getCustomers, getVehicle } from "@/lib/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
import type { Customer, Vehicle } from "@/lib/types";

export default async function CustomerPortalPage() {
  const allJobs = await getJobs();
  const allCustomers = await getCustomers();
  const allVehicles = await Promise.all(
    allJobs.map(job => getVehicle(job.vehicleId))
  ).then(vehicles => vehicles.filter((v): v is Vehicle => v !== undefined));

  const getStatusVariant = (status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled') => {
    switch (status) {
      case 'Completed': return 'success';
      case 'In Progress': return 'secondary';
      case 'Pending': return 'outline';
      case 'Cancelled': return 'destructive';
      default: return 'default';
    }
  };

  const getVehicleName = (vehicleId: string) => {
    const vehicle = allVehicles.find(v => v.id === vehicleId);
    return vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'N/A';
  }
  
  const getCustomerName = (customerId: string) => {
    const customer = allCustomers.find(c => c.id === customerId);
    return customer ? customer.name : 'N/A';
  }

  return (
    <div className="flex justify-center bg-muted/40 p-4 sm:p-8 min-h-screen">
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
                <CardTitle>All Jobs</CardTitle>
                <CardDescription>A list of all service appointments.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Customer</TableHead>
                            <TableHead>Vehicle</TableHead>
                            <TableHead>Service</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {allJobs.map(job => (
                            <TableRow key={job.id}>
                                <TableCell className="font-medium">{getCustomerName(job.customerId)}</TableCell>
                                <TableCell className="font-medium">{getVehicleName(job.vehicleId)}</TableCell>
                                <TableCell>{job.description}</TableCell>
                                <TableCell>{new Date(job.createdAt).toLocaleDateString()}</TableCell>
                                <TableCell>
                                    <Badge variant={getStatusVariant(job.status)}>{job.status}</Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {allJobs.length === 0 && (
                    <p className="text-muted-foreground text-center p-8">There is no service history yet.</p>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
