'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { summarizeJobNotes } from '@/ai/flows/summarize-job-notes';
import { JobNote } from '@/lib/types';
import { Sparkles, Loader2 } from 'lucide-react';
import { 
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogAction
} from '@/components/ui/alert-dialog';

type NoteSummaryProps = {
  notes: JobNote[];
};

export default function NoteSummary({ notes }: NoteSummaryProps) {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleSummarize = async () => {
    if (notes.length === 0) {
      setSummary('No notes available to summarize.');
      setIsDialogOpen(true);
      return;
    }

    setIsLoading(true);
    const jobNotes = notes.map(note => `${note.author}: ${note.note}`).join('\n');
    
    try {
      const result = await summarizeJobNotes({ jobNotes });
      setSummary(result.summary);
    } catch (error) {
      console.error('Failed to summarize notes:', error);
      setSummary('Sorry, I was unable to generate a summary. Please try again.');
    } finally {
      setIsLoading(false);
      setIsDialogOpen(true);
    }
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={handleSummarize} disabled={isLoading} className="mt-2">
        {isLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="mr-2 h-4 w-4" />
        )}
        Summarize Notes
      </Button>

      <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Job Notes Summary</AlertDialogTitle>
            <AlertDialogDescription>
              {summary}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setIsDialogOpen(false)}>Close</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
