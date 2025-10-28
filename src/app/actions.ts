'use server';

import {
  generateCodeExplanation,
  GenerateCodeExplanationInput,
  GenerateCodeExplanationOutput,
} from '@/ai/flows/generate-code-explanations';
import {
  fetchRelevantDocumentation,
  FetchRelevantDocumentationInput,
  FetchRelevantDocumentationOutput,
} from '@/ai/flows/fetch-relevant-documentation';
import {
  generateQuizQuestions,
  GenerateQuizQuestionsInput,
  GenerateQuizQuestionsOutput,
} from '@/ai/flows/generate-quiz-questions';
import {
  evaluateUserAnswer,
  EvaluateUserAnswerInput,
  EvaluateUserAnswerOutput,
} from '@/ai/flows/evaluate-user-answers';

type CodeExplanationResult = GenerateCodeExplanationOutput & { explanation: string };

export async function handleExplainCode(
  code: string,
  language: string
): Promise<CodeExplanationResult> {
  const input: GenerateCodeExplanationInput = { code, language };
  // The flow itself doesn't return the raw text, but we can infer it.
  // The flow is: prompt -> LLM -> text -> TTS -> media
  // We don't have direct access to the intermediate text.
  // So we will have a placeholder text on the client.
  // A better implementation would have the flow return both text and media.
  
  // For demonstration, let's call the LLM separately to get the text.
  const promptText = `You are an expert programming tutor. Explain the following code snippet clearly and concisely, as if speaking to a student.  If you know the language, explain common usage and any potential pitfalls.

Code:
\`\`\`${language}\n${code}\`\`\`\n`;

  const { text } = await import('@/ai/genkit').then(m => m.ai.generate({
      prompt: promptText,
      model: 'googleai/gemini-2.5-flash',
  }));

  const result = await generateCodeExplanation(input);
  return { ...result, explanation: text() };
}

export async function handleFetchDocs(
  codeSnippet: string
): Promise<FetchRelevantDocumentationOutput> {
  const input: FetchRelevantDocumentationInput = { codeSnippet };
  return await fetchRelevantDocumentation(input);
}

export async function handleGenerateQuiz(
  codeSnippet: string,
  documentation: string
): Promise<GenerateQuizQuestionsOutput> {
  const input: GenerateQuizQuestionsInput = { codeSnippet, documentation };
  return await generateQuizQuestions(input);
}

export async function handleEvaluateAnswer(
  question: string,
  userAnswer: string
): Promise<EvaluateUserAnswerOutput> {
  const input: EvaluateUserAnswerInput = {
    question,
    userAnswer,
    expectedAnswer: '', // The AI flow is expected to handle evaluation without a specific answer key
  };
  return await evaluateUserAnswer(input);
}
