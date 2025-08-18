'use server';

/**
 * @fileOverview Lore generation AI agent.
 *
 * - generateLore - A function that handles the lore generation process.
 * - GenerateLoreInput - The input type for the generateLore function.
 * - GenerateLoreOutput - The return type for the generateLore function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLoreInputSchema = z.object({
  theme: z.string().describe('The theme for the lore generation.'),
});
export type GenerateLoreInput = z.infer<typeof GenerateLoreInputSchema>;

const GenerateLoreOutputSchema = z.object({
  lore: z.string().describe('The generated lore based on the theme.'),
});
export type GenerateLoreOutput = z.infer<typeof GenerateLoreOutputSchema>;

export async function generateLore(input: GenerateLoreInput): Promise<GenerateLoreOutput> {
  return generateLoreFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateLorePrompt',
  input: {schema: GenerateLoreInputSchema},
  output: {schema: GenerateLoreOutputSchema},
  prompt: `You are a fantasy world lore expert. Generate a background lore and stories based on the provided theme. Theme: {{{theme}}}`,
});

const generateLoreFlow = ai.defineFlow(
  {
    name: 'generateLoreFlow',
    inputSchema: GenerateLoreInputSchema,
    outputSchema: GenerateLoreOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
