'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating spoken explanations of code snippets using RAG.
 *
 * - generateCodeExplanation - A function that takes code as input and returns a spoken explanation.
 * - GenerateCodeExplanationInput - The input type for the generateCodeExplanation function.
 * - GenerateCodeExplanationOutput - The return type for the generateCodeExplanation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const GenerateCodeExplanationInputSchema = z.object({
  code: z.string().describe('The code snippet to explain.'),
  language: z
    .string()
    .optional()
    .describe('The programming language of the code snippet.'),
  responseLanguage: z
    .string()
    .optional()
    .describe('The language for the explanation.'),
});

export type GenerateCodeExplanationInput = z.infer<
  typeof GenerateCodeExplanationInputSchema
>;

const ExplanationAndConfidenceSchema = z.object({
  explanation: z.string(),
  confidence: z.number().describe('A score from 0 to 100 of how confident you are in your explanation.'),
});

const GenerateCodeExplanationOutputSchema = z.object({
  explanation: z.string().describe('The text explanation of the code snippet.'),
  media: z
    .string()
    .describe('The spoken explanation of the code snippet as a data URI.'),
  confidence: z.number().describe('The confidence score of the explanation.'),
});


export type GenerateCodeExplanationOutput = z.infer<
  typeof GenerateCodeExplanationOutputSchema
>;

export async function generateCodeExplanation(
  input: GenerateCodeExplanationInput
): Promise<GenerateCodeExplanationOutput> {
  return generateCodeExplanationFlow(input);
}

const explanationPrompt = ai.definePrompt({
  name: 'generateCodeExplanationTextPrompt',
  input: {schema: GenerateCodeExplanationInputSchema},
  output: {schema: ExplanationAndConfidenceSchema},
  prompt: `You are an expert programming tutor. Explain the following code snippet clearly and concisely, as if speaking to a student. If you know the language, explain common usage and any potential pitfalls. Respond in {{responseLanguage}}. Finally, rate your confidence in this explanation on a scale from 0 to 100.

Code:
\`\`\`{{{language}}}
{{{code}}}
\`\`\`
`,
});

const generateCodeExplanationFlow = ai.defineFlow(
  {
    name: 'generateCodeExplanationFlow',
    inputSchema: GenerateCodeExplanationInputSchema,
    outputSchema: GenerateCodeExplanationOutputSchema,
  },
  async input => {
    const {output} = await explanationPrompt(input);
    const { explanation, confidence } = output!;

    const {media} = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {voiceName: 'Algenib'},
          },
        },
      },
      prompt: explanation,
    });
    if (!media) {
      throw new Error('no media returned');
    }
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    return {
      explanation: explanation,
      media: 'data:audio/wav;base64,' + (await toWav(audioBuffer)),
      confidence: confidence,
    };
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
