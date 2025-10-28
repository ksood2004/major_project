// This file is machine-generated - edit at your own risk!

'use server';

/**
 * @fileOverview Generates quiz questions based on a code snippet and related documentation.
 *
 * - generateQuizQuestions - A function that generates quiz questions.
 * - GenerateQuizQuestionsInput - The input type for the generateQuizQuestions function.
 * - GenerateQuizQuestionsOutput - The return type for the generateQuizQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateQuizQuestionsInputSchema = z.object({
  codeSnippet: z.string().describe('The code snippet to generate questions for.'),
  documentation: z.string().describe('Relevant documentation for the code snippet.'),
});
export type GenerateQuizQuestionsInput = z.infer<typeof GenerateQuizQuestionsInputSchema>;

const GenerateQuizQuestionsOutputSchema = z.object({
  questions: z.array(z.string()).describe('An array of quiz questions.'),
});
export type GenerateQuizQuestionsOutput = z.infer<typeof GenerateQuizQuestionsOutputSchema>;

export async function generateQuizQuestions(
  input: GenerateQuizQuestionsInput
): Promise<GenerateQuizQuestionsOutput> {
  return generateQuizQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuizQuestionsPrompt',
  input: {schema: GenerateQuizQuestionsInputSchema},
  output: {schema: GenerateQuizQuestionsOutputSchema},
  prompt: `You are an AI quiz generator. Generate quiz questions based on the following code snippet and documentation.\n\nCode Snippet: {{{codeSnippet}}}\n\nDocumentation: {{{documentation}}}\n\nGenerate at least 3 questions. Return the questions as a JSON array of strings.\n\nExample:\n{
  "questions": [
    "Question 1",
    "Question 2",
    "Question 3"
  ]
}\n\n`, // Ensure that the prompt requests for a JSON array of strings
});

const generateQuizQuestionsFlow = ai.defineFlow(
  {
    name: 'generateQuizQuestionsFlow',
    inputSchema: GenerateQuizQuestionsInputSchema,
    outputSchema: GenerateQuizQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
