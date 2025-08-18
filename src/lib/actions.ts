
"use server";

import { generateLore, GenerateLoreInput } from "@/ai/flows/generate-lore";
import { z } from "zod";

const GenerateLoreInputSchema = z.object({
  theme: z.string().min(3, "Theme must be at least 3 characters long."),
});

export async function generateLoreAction(input: GenerateLoreInput) {
  try {
    const validatedInput = GenerateLoreInputSchema.parse(input);
    const output = await generateLore(validatedInput);
    return { lore: output.lore, error: null };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { lore: null, error: error.errors.map(e => e.message).join(', ') };
    }
    console.error(error);
    return { lore: null, error: "Failed to generate lore due to an unexpected error." };
  }
}
