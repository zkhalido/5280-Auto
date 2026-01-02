'use server';
/**
 * @fileOverview Estimates the time required for a job and provides warnings about potential delays.
 *
 * - estimateJobHours - A function that estimates the job hours.
 * - EstimateJobHoursInput - The input type for the estimateJobHours function.
 * - EstimateJobHoursOutput - The return type for the estimateJobHours function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EstimateJobHoursInputSchema = z.object({
  vehicle: z.string().describe('The vehicle make, model, and year.'),
  jobDescription: z.string().describe('The description of the job to be performed.'),
});
export type EstimateJobHoursInput = z.infer<typeof EstimateJobHoursInputSchema>;

const EstimateJobHoursOutputSchema = z.object({
    estimatedHours: z.number().describe('The estimated number of hours to complete the job.'),
    procedure: z.string().describe('A brief, step-by-step guide on the procedures to complete the job.'),
    warnings: z.string().describe('Any warnings or potential issues that could cause the job to take longer than estimated.'),
});
export type EstimateJobHoursOutput = z.infer<typeof EstimateJobHoursOutputSchema>;

export async function estimateJobHours(input: EstimateJobHoursInput): Promise<EstimateJobHoursOutput> {
  return estimateJobHoursFlow(input);
}

const prompt = ai.definePrompt({
  name: 'estimateJobHoursPrompt',
  input: {schema: EstimateJobHoursInputSchema},
  output: {schema: EstimateJobHoursOutputSchema},
  prompt: `You are an expert auto mechanic with 20 years of experience. Your task is to provide an accurate estimate for the number of hours a job will take, a brief step-by-step procedure, and to identify any potential warnings or complications that could cause delays.

Analyze the provided vehicle information and job description.

Vehicle: {{{vehicle}}}
Job Description: {{{jobDescription}}}

Based on this, provide:
1. A realistic estimate of the hours required for the job.
2. A brief, step-by-step guide on the procedures to complete the job.
3. A list of warnings about potential issues (e.g., rusted bolts on an older vehicle, special tools required, common related failures that might be discovered). If there are no specific warnings, state that.`,
});

const estimateJobHoursFlow = ai.defineFlow(
  {
    name: 'estimateJobHoursFlow',
    inputSchema: EstimateJobHoursInputSchema,
    outputSchema: EstimateJobHoursOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
