import { config } from 'dotenv';
config();

import '@/ai/flows/generate-code-explanations.ts';
import '@/ai/flows/evaluate-user-answers.ts';
import '@/ai/flows/fetch-relevant-documentation.ts';
import '@/ai/flows/generate-quiz-questions.ts';
import '@/ai/flows/explain-error.ts';
import '@/ai/flows/summarize-code.ts';
