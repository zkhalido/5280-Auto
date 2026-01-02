'use server';
/**
 * @fileOverview Summarizes job notes using AI.
 *
 * - summarizeJobNotes - A function that summarizes the job notes.
 * - SummarizeJobNotesInput - The input type for the summarizeJobNotes function.
 * - SummarizeJobNotesOutput - The return type for the summarizeJobNotes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeJobNotesInputSchema = z.object({
  jobNotes: z.string().describe('The job notes to summarize.'),
});
export type SummarizeJobNotesInput = z.infer<typeof SummarizeJobNotesInputSchema>;

const SummarizeJobNotesOutputSchema = z.object({
  summary: z.string().describe('The summary of the job notes.'),
});
export type SummarizeJobNotesOutput = z.infer<typeof SummarizeJobNotesOutputSchema>;

export async function summarizeJobNotes(input: SummarizeJobNotesInput): Promise<SummarizeJobNotesOutput> {
  return summarizeJobNotesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeJobNotesPrompt',
  input: {schema: SummarizeJobNotesInputSchema},
  output: {schema: SummarizeJobNotesOutputSchema},
  prompt: `You are an expert service manager specializing in summarizing notes from a job.

  Please summarize the following job notes in a concise manner.

  Job Notes: {{{jobNotes}}}`,
});

const summarizeJobNotesFlow = ai.defineFlow(
  {
    name: 'summarizeJobNotesFlow',
    inputSchema: SummarizeJobNotesInputSchema,
    outputSchema: SummarizeJobNotesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
