'use client';
import React, { useState, useEffect } from "react";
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { getJobs, getCustomers } from "@/lib/data";
import { DollarSign, FileText, ChevronDown, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Job, JobNote } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import NoteSummary from "../jobs/[id]/_components/note-summary";
import { Textarea } from "@/components/ui/textarea";

export default function AccountingPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [openRow, setOpenRow] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    async function fetchData() {
      const jobsData = await getJobs();
      const customersData = await getCustomers();
      setJobs(jobsData);
      setCustomers(customersData);
    }
    fetchData();
  }, []);
  
  const jobsToShow = jobs.filter(job => job.status !== 'Cancelled');
  const completedJobs = jobs.filter(job => job.status === 'Completed');
  const totalRevenue = completedJobs.reduce((acc, job) => acc + job.cost, 0);

  const getCustomerName = (customerId: string) => {
    return customers.find(c => c.id === customerId)?.name || 'N/A';
  };

  const getStatusVariant = (
    status: Job['status']
  ) => {
    switch (status) {
      case 'Completed':
        return 'success';
      case 'In Progress':
        return 'secondary';
      case 'Pending':
        return 'outline';
      case 'Cancelled':
        return 'destructive';
      case 'Waiting for Parts':
        return 'warning';
      default:
        return 'default';
    }
  };

  const handleAddNote = (jobId: string) => {
    if (!newNote.trim()) return;

    const noteToAdd: JobNote = {
      id: `note_${Date.now()}`,
      author: 'Admin', // Assuming the logged in user is Admin
      note: newNote,
      createdAt: new Date().toISOString(),
    };

    const updatedJobs = jobs.map(j => {
      if (j.id === jobId) {
        return {
          ...j,
          notes: [...j.notes, noteToAdd],
        };
      }
      return j;
    });

    setJobs(updatedJobs);
    setNewNote('');
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight">Accounting Summary</h2>
      
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground">From all completed jobs</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jobs Billed</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedJobs.length}</div>
            <p className="text-xs text-muted-foreground">Total number of completed jobs</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Jobs</CardTitle>
          <CardDescription>A detailed list of all jobs, excluding cancelled ones.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[48px]"></TableHead>
                <TableHead>Job ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead className="hidden md:table-cell">Service</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobsToShow.map((job) => {
                const isOpen = openRow === job.id;
                return (
                  <React.Fragment key={job.id}>
                    <TableRow>
                      <TableCell>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => setOpenRow(isOpen ? null : job.id)}>
                            <ChevronDown
                              className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")}
                            />
                            <span className="sr-only">Toggle notes</span>
                          </Button>
                        </CollapsibleTrigger>
                      </TableCell>
                      <TableCell className="font-medium">{job.id.split('_')[1]}</TableCell>
                      <TableCell>{getCustomerName(job.customerId)}</TableCell>
                      <TableCell className="hidden md:table-cell">{job.description}</TableCell>
                      <TableCell className="hidden md:table-cell">{new Date(job.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(job.status)}>
                          {job.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">${job.cost.toFixed(2)}</TableCell>
                    </TableRow>
                    <Collapsible open={isOpen} asChild>
                        <CollapsibleContent asChild>
                          <tr>
                            <TableCell colSpan={7} className="p-0">
                              <div className="p-4 bg-muted/50">
                                  <div className="flex justify-between items-center mb-2">
                                    <h4 className="font-semibold">Job Notes</h4>
                                    <NoteSummary notes={job.notes} />
                                  </div>
                                  {job.notes.length > 0 ? (
                                    <div className="space-y-3 mb-4">
                                      {job.notes.map((note) => (
                                        <div key={note.id} className="flex items-start gap-3 text-sm">
                                          <Avatar className="h-8 w-8">
                                              <AvatarImage src={`https://picsum.photos/seed/${note.author}/32/32`} />
                                              <AvatarFallback>{note.author.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                          <div>
                                            <p className="font-semibold">{note.author} <span className="text-xs text-muted-foreground font-normal">{new Date(note.createdAt).toLocaleString()}</span></p>
                                            <p className="text-muted-foreground">{note.note}</p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-sm text-muted-foreground mb-4">No notes for this job.</p>
                                  )}
                                  <div className="flex flex-col gap-2">
                                      <Textarea
                                        placeholder="Add a new note..."
                                        value={openRow === job.id ? newNote : ''}
                                        onChange={(e) => setNewNote(e.target.value)}
                                      />
                                      <Button onClick={() => handleAddNote(job.id)} size="sm" className="self-start">Add Note</Button>
                                  </div>
                              </div>
                            </TableCell>
                          </tr>
                        </CollapsibleContent>
                    </Collapsible>
                  </React.Fragment>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
