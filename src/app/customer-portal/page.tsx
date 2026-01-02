import { getCustomer, getJobs, getVehicle } from "@/lib/data";
import { notFound } from "next/navigation";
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
import type { Vehicle } from "@/lib/types";


// For demonstration, we'll hardcode the customer ID.
// In a real app, this would come from a login session.
const CUSTOMER_ID = 'cus_1';

export default async function CustomerPortalPage() {
  const customer = await getCustomer(CUSTOMER_ID);
  if (!customer) {
    notFound();
  }

  const allJobs = await getJobs();
  const customerJobs = allJobs.filter(job => job.customerId === customer.id);
  
  const customerVehicles = await Promise.all(
    customer.vehicleIds.map(async (vid) => await getVehicle(vid))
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
    const vehicle = customerVehicles.find(v => v.id === vehicleId);
    return vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'N/A';
  }

  return (
    <div className="flex justify-center bg-muted/40 p-4 sm:p-8 min-h-screen">
      <div className="w-full max-w-6xl space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Customer Portal</h1>
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Home
            </Link>
          </Button>
        </header>

        <Card>
            <CardHeader>
                <CardTitle>My Service History</CardTitle>
                <CardDescription>A list of all your service appointments.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Vehicle</TableHead>
                            <TableHead>Service</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {customerJobs.map(job => (
                            <TableRow key={job.id}>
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
                {customerJobs.length === 0 && (
                    <p className="text-muted-foreground text-center p-8">You have no service history with us yet.</p>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
