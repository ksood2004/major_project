'use server';

/**
 * @fileOverview A flow for summarizing code into a high-level explanation.
 *
 * - summarizeCode - A function that summarizes a code snippet.
 * - SummarizeCodeInput - The input type for the summarizeCode function.
 * - SummarizeCodeOutput - The return type for the summarizeCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeCodeInputSchema = z.object({
  code: z.string().describe('The code snippet to summarize.'),
  responseLanguage: z
    .string()
    .optional()
    .describe('The language for the summary.'),
});

export type SummarizeCodeInput = z.infer<typeof SummarizeCodeInputSchema>;

const SummarizeCodeOutputSchema = z.object({
  summary: z.string().describe('The high-level summary of the code.'),
});

export type SummarizeCodeOutput = z.infer<typeof SummarizeCodeOutputSchema>;

export async function summarizeCode(
  input: SummarizeCodeInput
): Promise<SummarizeCodeOutput> {
  return summarizeCodeFlow(input);
}

const summarizeCodePrompt = ai.definePrompt({
  name: 'summarizeCodePrompt',
  input: {schema: SummarizeCodeInputSchema},
  output: {schema: SummarizeCodeOutputSchema},
  prompt: `You are an expert developer. Summarize the following code into a high-level explanation that a beginner could understand. Respond in {{responseLanguage}}.

Code:
\`\`\`
{{{code}}}
\`\`\`
`,
});

const summarizeCodeFlow = ai.defineFlow(
  {
    name: 'summarizeCodeFlow',
    inputSchema: SummarizeCodeInputSchema,
    outputSchema: SummarizeCodeOutputSchema,
  },
  async input => {
    const {output} = await summarizeCodePrompt(input);
    return output!;
  }
);
