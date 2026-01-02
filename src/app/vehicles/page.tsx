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
import { Button } from "@/components/ui/button";
import { getVehicles, getCustomers } from "@/lib/data";
import { PlusCircle } from "lucide-react";

export default async function VehiclesPage() {
  const vehicles = await getVehicles();
  const customers = await getCustomers();

  const getOwnerName = (ownerId: string) => {
    return customers.find(c => c.id === ownerId)?.name || 'N/A';
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Vehicles</h2>
        <div className="flex items-center space-x-2">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Vehicle
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Vehicle Database</CardTitle>
          <CardDescription>A list of all customer vehicles.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Make</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Year</TableHead>
                <TableHead className="hidden md:table-cell">VIN</TableHead>
                <TableHead className="text-right">Owner</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vehicles.map((vehicle) => (
                <TableRow key={vehicle.id}>
                  <TableCell className="font-medium">{vehicle.make}</TableCell>
                  <TableCell>{vehicle.model}</TableCell>
                  <TableCell>{vehicle.year}</TableCell>
                  <TableCell className="hidden md:table-cell">{vehicle.vin}</TableCell>
                  <TableCell className="text-right">{getOwnerName(vehicle.ownerId)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
