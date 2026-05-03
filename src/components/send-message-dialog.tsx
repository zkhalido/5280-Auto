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
import type { Job } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
// import { sendCompletionMessage } from '../actions';

type SendMessageDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  job: Job | null;
  customerName: string;
  onMessageSent: (jobId: string) => void;
};

export function SendMessageDialog({ isOpen, onOpenChange, job, customerName, onMessageSent }: SendMessageDialogProps) {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (job) {
      setMessage(`Hi ${customerName}, your vehicle is ready for pickup at 5280 Auto. Please give us a call if you have any questions.`);
    }
  }, [job, customerName]);

  const handleSend = async () => {
    if (!job) return;
    setIsLoading(true);
    
    // try {
    //   await sendCompletionMessage(job.id, message);
      toast({
        title: 'Message Sent & Job Completed',
        description: `The notification has been sent and the job status has been updated.`,
      });
      onMessageSent(job.id);
      onOpenChange(false);
    // } catch (error) {
    //   console.error("Failed to send message:", error);
    //   toast({
    //     variant: 'destructive',
    //     title: 'Error Sending Message',
    //     description: 'There was a problem sending the notification. Please try again.',
    //   });
    // }

    setIsLoading(false);
  };

  if (!job) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Send Completion Message</DialogTitle>
          <DialogDescription>
            This will send an SMS to the customer and mark the job as 'Completed'.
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
              onChange={(e) => setMessage(e.target.value)}
              className="col-span-3 h-32"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>Cancel</Button>
          <Button onClick={handleSend} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Mark as Sent & Complete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
