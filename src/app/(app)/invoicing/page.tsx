'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';

export default function InvoicingPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight">Invoicing</h2>
      <Card>
        <CardHeader>
          <CardTitle>Invoicing Tool</CardTitle>
          <CardDescription>
            This is the placeholder for the invoicing application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Future invoicing functionality will be built here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
