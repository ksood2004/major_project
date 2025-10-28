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

export async function handleExplainCode(
  code: string,
  language: string
): Promise<GenerateCodeExplanationOutput> {
  const input: GenerateCodeExplanationInput = { code, language };
  return await generateCodeExplanation(input);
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
