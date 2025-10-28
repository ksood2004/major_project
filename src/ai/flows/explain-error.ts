'use server';

/**
 * @fileOverview A flow for explaining compiler or runtime errors.
 *
 * - explainError - A function that explains an error and suggests a fix.
 * - ExplainErrorInput - The input type for the explainError function.
 * - ExplainErrorOutput - The return type for the explainError function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainErrorInputSchema = z.object({
  errorMessage: z.string().describe('The error message to explain.'),
  responseLanguage: z
    .string()
    .optional()
    .describe('The language for the explanation.'),
});

export type ExplainErrorInput = z.infer<typeof ExplainErrorInputSchema>;

const ExplainErrorOutputSchema = z.object({
  explanation: z.string().describe('The explanation of the error message.'),
  suggestedFix: z.string().describe('A suggested fix for the error.'),
  confidence: z.number().describe('A score from 0 to 100 of how confident you are in your explanation and fix.'),
});

export type ExplainErrorOutput = z.infer<typeof ExplainErrorOutputSchema>;

export async function explainError(
  input: ExplainErrorInput
): Promise<ExplainErrorOutput> {
  return explainErrorFlow(input);
}

const explainErrorPrompt = ai.definePrompt({
  name: 'explainErrorPrompt',
  input: {schema: ExplainErrorInputSchema},
  output: {schema: ExplainErrorOutputSchema},
  prompt: `You are an expert developer and debugger. A user has encountered an error. Explain the error in plain language and suggest a possible fix. Respond in {{responseLanguage}}. Finally, rate your confidence in this explanation and fix on a scale from 0 to 100.

Error Message:
\`\`\`
{{{errorMessage}}}
\`\`\`
`,
});

const explainErrorFlow = ai.defineFlow(
  {
    name: 'explainErrorFlow',
    inputSchema: ExplainErrorInputSchema,
    outputSchema: ExplainErrorOutputSchema,
  },
  async input => {
    const {output} = await explainErrorPrompt(input);
    return output!;
  }
);
