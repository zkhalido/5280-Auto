'use client';
import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, PlusCircle } from 'lucide-react';
import {
  format,
  addWeeks,
  subWeeks,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isToday,
  parseISO,
  getHours,
  getMinutes,
  setHours,
  setMinutes,
} from 'date-fns';
import type { Job, Customer, Vehicle } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { getJobsCollection, getCustomersCollection, getVehiclesCollection, addJob } from '@/lib/data';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { CreateJobForm } from '../jobs/_components/create-job-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

const HOUR_HEIGHT = 64; // pixels per hour
const CALENDAR_START_HOUR = 8;
const CALENDAR_END_HOUR = 18;

export default function CalendarPage() {
  const db = useFirestore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);

  const jobsCollection = useMemoFirebase(() => db ? getJobsCollection(db) : null, [db]);
  const customersCollection = useMemoFirebase(() => db ? getCustomersCollection(db) : null, [db]);
  const vehiclesCollection = useMemoFirebase(() => db ? getVehiclesCollection(db) : null, [db]);

  const { data: jobs, isLoading: jobsLoading } = useCollection<Job>(jobsCollection);
  const { data: customers, isLoading: customersLoading } = useCollection<Customer>(customersCollection);
  const { data: vehicles, isLoading: vehiclesLoading } = useCollection<Vehicle>(vehiclesCollection);

  const weekDays = useMemo(() => {
    return eachDayOfInterval({
      start: startOfWeek(currentDate, { weekStartsOn: 1 }), // Monday
      end: endOfWeek(currentDate, { weekStartsOn: 1 }),
    });
  }, [currentDate]);

  const jobsByDay = useMemo(() => {
    const map = new Map<string, Job[]>();
    if (!jobs) return map;

    jobs.forEach(job => {
      if (job.scheduledAt) {
        const jobDateStr = format(parseISO(job.scheduledAt), 'yyyy-MM-dd');
        if (!map.has(jobDateStr)) {
          map.set(jobDateStr, []);
        }
        map.get(jobDateStr)?.push(job);
      }
    });
    return map;
  }, [jobs]);

  const getCustomerName = (customerId: string) => customers?.find(c => c.id === customerId)?.name || 'N/A';

  const timeSlots = Array.from({ length: CALENDAR_END_HOUR - CALENDAR_START_HOUR + 1 }, (_, i) => `${String(i + CALENDAR_START_HOUR).padStart(2, '0')}:00`);

  const handleAddJob = (newJob: Omit<Job, 'id'>) => {
    if (db) {
      addJob(db, newJob);
    }
  };

  const jobsForSelectedDay = useMemo(() => {
    if (!selectedDay || !jobsByDay) return [];
    const key = format(selectedDay, 'yyyy-MM-dd');
    return jobsByDay.get(key)?.sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime()) || [];
  }, [selectedDay, jobsByDay]);
  
  const isLoading = jobsLoading || customersLoading || vehiclesLoading;

  return (
    <>
      <div className="flex flex-col h-full flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-4">
            <Button variant="outline" size="icon" onClick={() => setCurrentDate(subWeeks(currentDate, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-center">
              {format(startOfWeek(currentDate, { weekStartsOn: 1 }), 'MMMM yyyy')}
            </h2>
            <Button variant="outline" size="icon" onClick={() => setCurrentDate(addWeeks(currentDate, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
             <Button variant="outline" onClick={() => setCurrentDate(new Date())}>Today</Button>
          </div>
          <Button onClick={() => setCreateModalOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Schedule Job
          </Button>
        </div>
        <Card className="flex-grow flex flex-col">
          <CardContent className="p-0 flex-grow overflow-auto">
             {isLoading ? (
                <div className="flex items-center justify-center h-full">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            ) : (
                <div className="grid grid-cols-[auto,repeat(7,1fr)] h-full">
                  {/* Time column */}
                  <div className="flex flex-col border-r bg-muted/20">
                    <div className="h-20"></div> {/* Spacer for day headers */}
                    {timeSlots.map(time => (
                      <div key={time} style={{ height: `${HOUR_HEIGHT}px` }} className="text-right pr-2 text-xs text-muted-foreground border-t -mt-px pt-1">
                        {time}
                      </div>
                    ))}
                  </div>

                  {/* Day columns */}
                  {weekDays.map(day => (
                    <div key={day.toString()} className="flex flex-col border-r">
                      <div
                        className="h-20 border-b text-center p-2 cursor-pointer hover:bg-muted"
                        onClick={() => setSelectedDay(day)}
                      >
                        <p className="font-semibold text-sm">{format(day, 'EEE')}</p>
                        <p className={cn("text-2xl mt-1", isToday(day) && "bg-primary rounded-full w-8 h-8 flex items-center justify-center text-primary-foreground mx-auto")}>{format(day, 'd')}</p>
                      </div>
                      <div className="relative flex-grow bg-background">
                         {/* Hour lines */}
                        {timeSlots.slice(0, -1).map(time => (
                          <div key={`line-${time}`} style={{ height: `${HOUR_HEIGHT}px` }} className="border-t"></div>
                        ))}
                        {/* Jobs for this day */}
                        {(jobsByDay.get(format(day, 'yyyy-MM-dd')) || []).map(job => {
                          if (!job.scheduledAt || !job.estimatedDuration) return null;
                          const scheduledDate = parseISO(job.scheduledAt);
                          const startMinutes = getHours(scheduledDate) * 60 + getMinutes(scheduledDate);
                          const calendarStartMinutes = CALENDAR_START_HOUR * 60;
                          
                          const top = ((startMinutes - calendarStartMinutes) / 60) * HOUR_HEIGHT;
                          const height = job.estimatedDuration * HOUR_HEIGHT;
                          
                          return (
                            <Link href={`/jobs/${job.id}`} key={job.id}>
                              <div
                                className="absolute w-[95%] left-[2.5%] p-2 rounded-lg text-primary-foreground shadow-lg overflow-hidden cursor-pointer hover:opacity-90"
                                style={{ top: `${top}px`, height: `${height}px`, backgroundColor: `hsl(var(--primary))` }}
                              >
                                <p className="font-semibold text-xs truncate">{job.description}</p>
                                <p className="text-xs truncate opacity-80">{getCustomerName(job.customerId)}</p>
                              </div>
                            </Link>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
            )}
          </CardContent>
        </Card>
      </div>
      <CreateJobForm
        isOpen={isCreateModalOpen}
        onOpenChange={setCreateModalOpen}
        onJobCreated={handleAddJob}
        customers={customers || []}
        vehicles={vehicles || []}
      />
       <Dialog open={!!selectedDay} onOpenChange={(isOpen) => !isOpen && setSelectedDay(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Schedule for {selectedDay && format(selectedDay, 'eeee, MMMM d')}</DialogTitle>
            <DialogDescription>
              {jobsForSelectedDay.length > 0 ? `${jobsForSelectedDay.length} job(s) scheduled.` : 'No jobs scheduled for this day.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-4">
            {jobsForSelectedDay.map(job => (
              <Link href={`/jobs/${job.id}`} key={job.id} className="block">
                <Card className="hover:bg-muted">
                    <CardHeader>
                        <CardTitle className="text-lg flex justify-between">
                            <span>{job.description}</span>
                            <span className="text-base font-medium">{job.scheduledAt && format(parseISO(job.scheduledAt), 'h:mm a')}</span>
                        </CardTitle>
                        <CardDescription>{getCustomerName(job.customerId)}</CardDescription>
                    </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </DialogContent>
       </Dialog>
    </>
  );
}
