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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getJobs, getCustomers, getVehicles } from "@/lib/data";
import { PlusCircle } from "lucide-react";
import Link from 'next/link';
import { cn } from "@/lib/utils";

export default async function JobsPage() {
  const jobs = await getJobs();
  const customers = await getCustomers();
  const vehicles = await getVehicles();

  const getJobDetails = (jobId: string) => {
    const job = jobs.find(j => j.id === jobId);
    if (!job) return { customerName: 'N/A', vehicleName: 'N/A' };
    const customer = customers.find(c => c.id === job.customerId);
    const vehicle = vehicles.find(v => v.id === job.vehicleId);
    return {
      customerName: customer?.name || 'N/A',
      vehicleName: vehicle ? `${vehicle.make} ${vehicle.model}` : 'N/A',
    };
  };

  const getStatusVariant = (status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled') => {
    switch (status) {
      case 'Completed':
        return 'default';
      case 'In Progress':
        return 'secondary';
      case 'Pending':
        return 'outline';
      case 'Cancelled':
        return 'destructive';
      default:
        return 'default';
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Jobs</h2>
        <div className="flex items-center space-x-2">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Job
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Job List</CardTitle>
          <CardDescription>Manage and track all repair jobs.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead className="hidden md:table-cell">Service</TableHead>
                <TableHead>Technician</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.map((job) => {
                const { customerName, vehicleName } = getJobDetails(job.id);
                return (
                  <TableRow key={job.id}>
                    <TableCell>
                      <Link href={`/jobs/${job.id}`} className="font-medium hover:underline">{customerName}</Link>
                    </TableCell>
                    <TableCell>{vehicleName}</TableCell>
                    <TableCell className="hidden md:table-cell truncate max-w-xs">{job.description}</TableCell>
                    <TableCell>{job.assignedTechnician}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(job.status)}>
                        {job.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">${job.cost.toFixed(2)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
