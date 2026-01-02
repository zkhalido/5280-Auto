'use server';
/**
 * @fileOverview Looks up a part number for a given vehicle and part description.
 *
 * - lookupPartNumber - A function that looks up the part number.
 * - LookupPartNumberInput - The input type for the lookupPartNumber function.
 * - LookupPartNumberOutput - The return type for the lookupPartNumber function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LookupPartNumberInputSchema = z.object({
  vehicle: z.string().describe('The vehicle make, model, and year.'),
  partDescription: z.string().describe('The description of the part to look up (e.g., "front brake pads").'),
});
export type LookupPartNumberInput = z.infer<typeof LookupPartNumberInputSchema>;

const LookupPartNumberOutputSchema = z.object({
    partNumber: z.string().describe('The most likely OEM or equivalent part number for the requested part.'),
    notes: z.string().describe('Any additional notes, such as alternative part numbers, or warnings about compatibility.'),
});
export type LookupPartNumberOutput = z.infer<typeof LookupPartNumberOutputSchema>;

export async function lookupPartNumber(input: LookupPartNumberInput): Promise<LookupPartNumberOutput> {
  return lookupPartNumberFlow(input);
}

const prompt = ai.definePrompt({
  name: 'lookupPartNumberPrompt',
  input: {schema: LookupPartNumberInputSchema},
  output: {schema: LookupPartNumberOutputSchema},
  prompt: `You are an expert auto parts specialist. Your task is to find the correct OEM or a common high-quality aftermarket part number for a given vehicle and part description.

Vehicle: {{{vehicle}}}
Part Description: {{{partDescription}}}

Based on this, provide:
1. The most likely part number.
2. Any relevant notes, such as if multiple options exist, or if it's a dealer-only part.`,
});

const lookupPartNumberFlow = ai.defineFlow(
  {
    name: 'lookupPartNumberFlow',
    inputSchema: LookupPartNumberInputSchema,
    outputSchema: LookupPartNumberOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
