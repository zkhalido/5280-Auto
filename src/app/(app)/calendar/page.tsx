'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';

export default function CalendarPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight">Calendar</h2>
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Jobs</CardTitle>
          <CardDescription>
            This is a placeholder for the calendar view of jobs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Calendar functionality will be implemented here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
