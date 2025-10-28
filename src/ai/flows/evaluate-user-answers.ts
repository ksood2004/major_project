'use server';

/**
 * @fileOverview A flow for evaluating user answers to quiz questions using an LLM.
 *
 * - evaluateUserAnswer - A function that evaluates the user's spoken answer and provides feedback.
 * - EvaluateUserAnswerInput - The input type for the evaluateUserAnswer function.
 * - EvaluateUserAnswerOutput - The return type for the evaluateUserAnswer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateUserAnswerInputSchema = z.object({
  question: z.string().describe('The quiz question asked to the user.'),
  userAnswer: z.string().describe("The user's spoken answer to the question."),
  expectedAnswer: z.string().describe('The expected answer to the question.'),
});

export type EvaluateUserAnswerInput = z.infer<typeof EvaluateUserAnswerInputSchema>;

const EvaluateUserAnswerOutputSchema = z.object({
  evaluation: z
    .string()
    .describe(
      "The evaluation of the user's answer, including feedback."
    ),
  score: z.number().describe('A score for the answer out of 100.'),
  confidence: z.number().describe('A score from 0 to 100 of how confident you are in your evaluation.'),
});

export type EvaluateUserAnswerOutput = z.infer<typeof EvaluateUserAnswerOutputSchema>;

export async function evaluateUserAnswer(
  input: EvaluateUserAnswerInput
): Promise<EvaluateUserAnswerOutput> {
  return evaluateUserAnswerFlow(input);
}

const evaluateUserAnswerPrompt = ai.definePrompt({
  name: 'evaluateUserAnswerPrompt',
  input: {schema: EvaluateUserAnswerInputSchema},
  output: {schema: EvaluateUserAnswerOutputSchema},
  prompt: `You are an AI tutor evaluating a student's answer to a quiz question.

Question: {{{question}}}
User's Answer: {{{userAnswer}}}
Expected Answer: {{{expectedAnswer}}}

Provide a detailed evaluation of the user's answer, including specific feedback on what the user did well and where they can improve. Provide a score (out of 100) for the answer. Finally, rate your confidence in this evaluation on a scale from 0 to 100.
`,
});

const evaluateUserAnswerFlow = ai.defineFlow(
  {
    name: 'evaluateUserAnswerFlow',
    inputSchema: EvaluateUserAnswerInputSchema,
    outputSchema: EvaluateUserAnswerOutputSchema,
  },
  async input => {
    const {output} = await evaluateUserAnswerPrompt(input);
    return output!;
  }
);
