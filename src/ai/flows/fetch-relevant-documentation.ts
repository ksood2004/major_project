'use server';

/**
 * @fileOverview Fetches relevant documentation and code examples using RAG based on a given code snippet.
 *
 * - fetchRelevantDocumentation - A function that fetches relevant documentation.
 * - FetchRelevantDocumentationInput - The input type for the fetchRelevantDocumentation function.
 * - FetchRelevantDocumentationOutput - The return type for the fetchRelevantDocumentation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FetchRelevantDocumentationInputSchema = z.object({
  codeSnippet: z
    .string()
    .describe('The code snippet to fetch documentation for.'),
});

export type FetchRelevantDocumentationInput = z.infer<
  typeof FetchRelevantDocumentationInputSchema
>;

const FetchRelevantDocumentationOutputSchema = z.object({
  documentation: z
    .string()
    .describe('The relevant documentation for the code snippet.'),
  codeExamples: z.string().describe('Relevant code examples.'),
});

export type FetchRelevantDocumentationOutput = z.infer<
  typeof FetchRelevantDocumentationOutputSchema
>;

export async function fetchRelevantDocumentation(
  input: FetchRelevantDocumentationInput
): Promise<FetchRelevantDocumentationOutput> {
  return fetchRelevantDocumentationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'fetchRelevantDocumentationPrompt',
  input: {schema: FetchRelevantDocumentationInputSchema},
  output: {schema: FetchRelevantDocumentationOutputSchema},
  prompt: `You are an AI assistant that fetches relevant documentation and code examples for a given code snippet using Retrieval-Augmented Generation (RAG).

  Given the following code snippet:
  {{codeSnippet}}

  Fetch relevant documentation and code examples that would help a user understand the code snippet.
  Include links to the documentation where possible.
  Format the code examples to be understandable and readable.
  `,
});

const fetchRelevantDocumentationFlow = ai.defineFlow(
  {
    name: 'fetchRelevantDocumentationFlow',
    inputSchema: FetchRelevantDocumentationInputSchema,
    outputSchema: FetchRelevantDocumentationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
