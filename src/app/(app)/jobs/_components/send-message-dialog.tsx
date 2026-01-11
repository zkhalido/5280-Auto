'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import type { Job, Customer } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { MessageSquare } from 'lucide-react';
import Link from 'next/link';

type SendMessageDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  job: Job | null;
  customer: Customer | null;
  onMessageSent: (jobId: string) => void;
};

export function SendMessageDialog({ isOpen, onOpenChange, job, customer, onMessageSent }: SendMessageDialogProps) {
  const [message, setMessage] = useState('');
  const [smsLink, setSmsLink] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (job && customer && customer.phone) {
      const defaultMessage = `Hi ${customer.name}, your vehicle is ready for pickup at 5280 Auto. Please give us a call if you have any questions.`;
      setMessage(defaultMessage);
      
      const encodedMessage = encodeURIComponent(defaultMessage);
      // Use '?' to start query parameters for better cross-platform compatibility
      setSmsLink(`sms:${customer.phone}?body=${encodedMessage}`);
    } else {
      setMessage('');
      setSmsLink('');
    }
  }, [job, customer]);

  const handleMarkAsCompleted = () => {
    if (!job) return;
    toast({
      title: 'Job Marked as Completed',
      description: `The job status has been updated.`,
    });
    onMessageSent(job.id);
    onOpenChange(false);
  };
  
  const handleOpenSms = () => {
    if (!job) return;
    onOpenChange(false);
    onMessageSent(job.id);
     toast({
        title: 'Job Marked as Completed',
        description: `Your messaging app should open. After sending, the job status will be updated.`,
      });
  }

  if (!job || !customer) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Send Completion Message</DialogTitle>
          <DialogDescription>
            Click the button below to open your default SMS app. The job will be marked as &apos;Completed&apos; after you click the link.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="message" className="text-right pt-2">
              Message
            </Label>
            <Textarea
              id="message"
              value={message}
              readOnly
              className="col-span-3 h-32 bg-muted"
            />
          </div>
        </div>
        <DialogFooter className="sm:justify-between gap-2">
           <Button variant="ghost" onClick={handleMarkAsCompleted}>
            Skip &amp; Mark as Completed
          </Button>
          <Button asChild disabled={!customer.phone}>
            <Link href={smsLink} onClick={handleOpenSms}>
                <MessageSquare className="mr-2 h-4 w-4" />
                Open SMS App
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
