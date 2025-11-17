'use server';

/**
 * @fileOverview Generates a personalized monthly performance report for the user.
 *
 * - generateMonthlyReport - A function that generates the monthly report.
 * - MonthlyReportInput - The input type for the generateMonthlyReport function.
 * - MonthlyReportOutput - The return type for the generateMonthlyReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MonthlyReportInputSchema = z.object({
  exerciseDays: z
    .number()
    .describe('The number of days the user exercised during the month.'),
  studyHours: z
    .number()
    .describe('The total number of hours the user studied during the month.'),
  lowNutritionDays: z
    .number()
    .describe(
      'The number of days the user had a nutrition rating below 3 out of 5.'
    ),
  extraStudyHours: z
    .number()
    .describe(
      'The number of extra study hours the user studied beyond the goal of 60 hours.'
    ),
});
export type MonthlyReportInput = z.infer<typeof MonthlyReportInputSchema>;

const MonthlyReportOutputSchema = z.object({
  report: z.string().describe('The generated monthly performance report.'),
});
export type MonthlyReportOutput = z.infer<typeof MonthlyReportOutputSchema>;

export async function generateMonthlyReport(
  input: MonthlyReportInput
): Promise<MonthlyReportOutput> {
  return monthlyReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'monthlyReportPrompt',
  input: {
    schema: MonthlyReportInputSchema.extend({
      extraStudyMessage: z.string(),
      exerciseImprovement: z.string(),
      studyImprovement: z.string(),
      nutritionImprovement: z.string(),
    }),
  },
  output: {schema: MonthlyReportOutputSchema},
  prompt: `Zala Manish, here is your monthly performance report:

Exercise: You exercised {{{exerciseDays}}} days this month.
Study: You studied for {{{studyHours}}} hours this month.
Nutrition: You had a nutrition rating below 3 for {{{lowNutritionDays}}} days this month.
{{{extraStudyMessage}}}

{{{exerciseImprovement}}}
{{{studyImprovement}}}
{{{nutritionImprovement}}}
`,
});

const monthlyReportFlow = ai.defineFlow(
  {
    name: 'monthlyReportFlow',
    inputSchema: MonthlyReportInputSchema,
    outputSchema: MonthlyReportOutputSchema,
  },
  async input => {
    let extraStudyMessage = '';
    if (input.extraStudyHours > 0) {
      extraStudyMessage = `Great job! You studied an extra ${input.extraStudyHours} hours this month. Keep up the excellent work!`;
    }

    let exerciseImprovement = '';
    if (input.exerciseDays < 26) {
      exerciseImprovement = 'Improvement needed: Aim to exercise at least 26 days a month.';
    }

    let studyImprovement = '';
    if (input.studyHours < 60) {
      studyImprovement = 'Improvement needed: Aim to study for at least 60 hours a month.';
    }

    let nutritionImprovement = '';
    if (input.lowNutritionDays > 5) {
      nutritionImprovement = 'Improvement needed: Try to maintain a nutrition rating of 3 or higher for at least 25 days a month.';
    }

    const {output} = await prompt({
      ...input,
      extraStudyMessage,
      exerciseImprovement,
      studyImprovement,
      nutritionImprovement,
    });
    return output!;
  }
);
