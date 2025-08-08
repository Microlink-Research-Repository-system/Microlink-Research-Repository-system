'use server';

/**
 * @fileOverview A simple AI assistant for the research repository.
 *
 * - assistantFlow - A flow that answers user queries.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const AssistantInputSchema = z.object({ query: z.string() });

export const assistantFlow = ai.defineFlow(
  {
    name: 'assistantFlow',
    inputSchema: AssistantInputSchema,
    outputSchema: z.string(),
  },
  async (input) => {
    const llmResponse = await ai.generate({
      prompt: `You are an AI assistant for the Microlink Repository Hub. Your role is to help users explore and understand the research papers available in the repository.

      Be helpful, friendly, and knowledgeable. Answer the user's query concisely based on the context of a research repository.

      User Query: ${input.query}
      `,
      model: 'googleai/gemini-2.0-flash',
    });

    return llmResponse.text;
  }
);
