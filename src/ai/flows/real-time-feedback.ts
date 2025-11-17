'use server';

/**
 * @fileOverview Generates real-time feedback for the user based on their daily checklist.
 *
 * - generateRealTimeFeedback - A function that generates the real-time feedback.
 * - RealTimeFeedbackInput - The input type for the generateRealTimeFeedback function.
 * - RealTimeFeedbackOutput - The return type for the generateRealTimeFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RealTimeFeedbackInputSchema = z.object({
  exerciseCompleted: z.boolean().describe('Whether the exercise goal was completed.'),
  studyHours: z.number().describe('The number of study hours completed.'),
  nutritionRating: z
    .number()
    .min(1)
    .max(5)
    .describe('The rating of the nutrition intake (1-5).'),
  studyGoal: z.number().describe('The daily study goal in hours (typically 2).'),
});

export type RealTimeFeedbackInput = z.infer<typeof RealTimeFeedbackInputSchema>;

const RealTimeFeedbackOutputSchema = z.object({
  feedback: z.string().describe('The real-time feedback message for the user.'),
});

export type RealTimeFeedbackOutput = z.infer<typeof RealTimeFeedbackOutputSchema>;

export async function generateRealTimeFeedback(input: RealTimeFeedbackInput): Promise<RealTimeFeedbackOutput> {
  return realTimeFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'realTimeFeedbackPrompt',
  input: {schema: RealTimeFeedbackInputSchema},
  output: {schema: RealTimeFeedbackOutputSchema},
  prompt: `Zala Manish, based on your daily performance, here is your feedback:\n\nExercise: {{#if exerciseCompleted}}Great job completing your exercise goal! Keep up the good work!{{else}}It seems you missed your exercise goal today. Try to prioritize it tomorrow.{{/if}}\n\nStudy Hours: You aimed for {{studyGoal}} hours of study today. {{#if (gt studyHours studyGoal)}}Excellent! You exceeded your study goal by {{math studyHours "-" studyGoal}} hours! You're doing amazing!{{else}}{{#if (lt studyHours studyGoal)}}You studied for {{studyHours}} hours today, which is less than your goal of {{studyGoal}} hours. Try to dedicate more time to studying tomorrow.{{else}}You met your study goal of {{studyGoal}} hours today! Fantastic!{{/if}}{{/if}}\n\nNutrition: Your nutrition rating was {{nutritionRating}}. {{#if (lt nutritionRating 3)}}It seems your nutrition intake was not optimal today. Try to focus on eating more nutritious foods tomorrow.{{else}}Great job maintaining a good nutrition intake! Keep it up!{{/if}}\n\nOverall: {{#if (and exerciseCompleted (gte studyHours studyGoal) (gte nutritionRating 3))}}Today was a successful day! Keep striving for excellence!{{else}}Remember, every day is a new opportunity to improve. Stay focused and committed to your goals!{{/if}}`,
});

const realTimeFeedbackFlow = ai.defineFlow(
  {
    name: 'realTimeFeedbackFlow',
    inputSchema: RealTimeFeedbackInputSchema,
    outputSchema: RealTimeFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
