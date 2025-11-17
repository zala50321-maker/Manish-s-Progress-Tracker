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
  input: {
    schema: z.object({
      exerciseFeedback: z.string(),
      studyFeedback: z.string(),
      nutritionFeedback: z.string(),
      overallFeedback: z.string(),
    }),
  },
  output: {schema: RealTimeFeedbackOutputSchema},
  prompt: `Zala Manish, based on your daily performance, here is your feedback:

Exercise: {{{exerciseFeedback}}}

Study Hours: {{{studyFeedback}}}

Nutrition: {{{nutritionFeedback}}}

Overall: {{{overallFeedback}}}`,
});

const realTimeFeedbackFlow = ai.defineFlow(
  {
    name: 'realTimeFeedbackFlow',
    inputSchema: RealTimeFeedbackInputSchema,
    outputSchema: RealTimeFeedbackOutputSchema,
  },
  async input => {
    const { exerciseCompleted, studyHours, nutritionRating, studyGoal } = input;
    
    const exerciseFeedback = exerciseCompleted 
      ? 'Great job completing your exercise goal! Keep up the good work!'
      : 'It seems you missed your exercise goal today. Try to prioritize it tomorrow.';

    let studyFeedback = '';
    if (studyHours === studyGoal) {
      studyFeedback = `You met your study goal of ${studyGoal} hours today! Fantastic!`;
    } else if (studyHours > studyGoal) {
      const diff = studyHours - studyGoal;
      studyFeedback = `Excellent! You exceeded your study goal by ${diff} ${diff === 1 ? 'hour' : 'hours'}! You're doing amazing!`;
    } else {
      studyFeedback = `You studied for ${studyHours} hours today, which is less than your goal of ${studyGoal} hours. Try to dedicate more time to studying tomorrow.`;
    }

    const nutritionFeedback = nutritionRating < 3
      ? 'It seems your nutrition intake was not optimal today. Try to focus on eating more nutritious foods tomorrow.'
      : 'Great job maintaining a good nutrition intake! Keep it up!';

    const isSuccess = exerciseCompleted && studyHours >= studyGoal && nutritionRating >= 3;
    const overallFeedback = isSuccess
      ? 'Today was a successful day! Keep striving for excellence!'
      : 'Remember, every day is a new opportunity to improve. Stay focused and committed to your goals!';

    const {output} = await prompt({
      exerciseFeedback,
      studyFeedback,
      nutritionFeedback,
      overallFeedback
    });
    return output!;
  }
);
