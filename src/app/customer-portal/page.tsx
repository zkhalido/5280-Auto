import { getCustomer, getJobs, getVehicle } from "@/lib/data";
import { notFound } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Car, Wrench } from "lucide-react";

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
  ).then(vehicles => vehicles.filter(v => v !== undefined));


  const getStatusVariant = (status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled') => {
    switch (status) {
      case 'Completed': return 'success';
      case 'In Progress': return 'secondary';
      case 'Pending': return 'outline';
      case 'Cancelled': return 'destructive';
      default: return 'default';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('');
  }

  return (
    <div className="flex justify-center bg-muted/40 p-4 sm:p-8 min-h-screen">
      <div className="w-full max-w-4xl space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Customer Portal</h1>
          <div className="flex items-center gap-3">
              <span className="font-semibold">{customer.name}</span>
              <Avatar>
                  <AvatarImage src={customer.avatarUrl} alt={customer.name} />
                  <AvatarFallback>{getInitials(customer.name)}</AvatarFallback>
              </Avatar>
          </div>
        </header>

        {customerVehicles.map(vehicle => {
            if (!vehicle) return null;
            const vehicleJobs = customerJobs.filter(j => 
                j.vehicleId === vehicle.id && 
                (j.status === 'Completed' || j.status === 'In Progress')
            );
            return (
                <Card key={vehicle.id}>
                    <CardHeader>
                        <div className="flex items-center gap-4">
                            <Car className="h-8 w-8" />
                            <div>
                                <CardTitle>{vehicle.year} {vehicle.make} {vehicle.model}</CardTitle>
                                <CardDescription>VIN: {vehicle.vin}</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                       <h3 className="font-semibold mb-4 text-lg">Service History</h3>
                       {vehicleJobs.length > 0 ? (
                           <div className="space-y-4">
                            {vehicleJobs.map(job => (
                                <div key={job.id} className="p-4 rounded-lg border">
                                     <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-semibold">{job.description}</p>
                                            <p className="text-sm text-muted-foreground">
                                                Job Date: {new Date(job.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <Badge variant={getStatusVariant(job.status)}>{job.status}</Badge>
                                    </div>
                                    {job.notes.length > 0 && (
                                        <>
                                            <Separator className="my-3" />
                                            <div className="space-y-2 text-sm">
                                                <h4 className="font-semibold">Technician Notes:</h4>
                                                {job.notes.map(note => (
                                                   <p key={note.id} className="text-muted-foreground"> - {note.note}</p> 
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                           </div>
                       ) : (
                        <p className="text-muted-foreground">No relevant service history found for this vehicle.</p>
                       )}
                    </CardContent>
                </Card>
            )
        })}

        {customerVehicles.length === 0 && (
             <Card>
                <CardContent className="pt-6">
                    <p className="text-muted-foreground text-center">You have no vehicles registered with us.</p>
                </CardContent>
             </Card>
        )}
      </div>
    </div>
  );
}
