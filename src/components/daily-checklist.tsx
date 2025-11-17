'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Dumbbell, BookOpen, Apple, Trophy } from 'lucide-react';
import { generateRealTimeFeedback } from '@/ai/flows/real-time-feedback';
import type { DailyEntry, DailyFeedback } from '@/types';
import { useToast } from '@/hooks/use-toast';
import Loader from './ui/loader';

const formSchema = z.object({
  exercised: z.boolean().default(false),
  studyHours: z.coerce.number().min(0, 'Study hours cannot be negative.'),
  nutrition: z.number().min(1).max(5),
});

type DailyChecklistProps = {
  onNewEntry: (entry: DailyEntry, feedback: DailyFeedback) => void;
  disabled: boolean;
};

export default function DailyChecklist({
  onNewEntry,
  disabled,
}: DailyChecklistProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      exercised: false,
      studyHours: 0,
      nutrition: 3,
    },
  });

  async function onSubmit(data: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      const feedbackResponse = await generateRealTimeFeedback({
        exerciseCompleted: data.exercised,
        studyHours: data.studyHours,
        nutritionRating: data.nutrition,
        studyGoal: 2,
      });

      const isPositive =
        !feedbackResponse.feedback.includes('missed') &&
        !feedbackResponse.feedback.includes('less than') &&
        !feedbackResponse.feedback.includes('not optimal');

      const newEntry: DailyEntry = {
        date: new Date('2025-11-17T12:00:00Z').toISOString().split('T')[0],
        exercised: data.exercised,
        studyHours: data.studyHours,
        nutrition: data.nutrition,
      };

      onNewEntry(newEntry, {
        message: feedbackResponse.feedback,
        isPositive,
      });
    } catch (error) {
      console.error('Failed to get feedback:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate feedback. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  }

  if (disabled) {
    return (
      <Card className="w-full transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Trophy className="text-accent" />
            All Done for Today!
          </CardTitle>
          <CardDescription>
            You've already submitted your entry for today. Great job!
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Come back tomorrow to track your progress again. Keep up the momentum!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
      <CardHeader>
        <CardTitle className="font-headline">Daily Progress Checklist</CardTitle>
        <CardDescription>
          Log your activities for today, {new Date('2025-11-17T12:00:00Z').toLocaleDateString()}.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-8">
            <FormField
              control={form.control}
              name="exercised"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base flex items-center gap-2">
                      <Dumbbell className="text-primary" />
                      Exercise
                    </FormLabel>
                    <FormDescription>
                      Did you complete your exercise for today?
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="studyHours"
              render={({ field }) => (
                <FormItem className="rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base flex items-center gap-2">
                      <BookOpen className="text-primary" />
                      Study Hours
                    </FormLabel>
                    <FormDescription>
                      How many hours did you study today? (Goal: 2 hours)
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Input type="number" step="0.5" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="nutrition"
              render={({ field }) => (
                <FormItem className="rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base flex items-center gap-2">
                      <Apple className="text-primary" />
                      Nutrition Rating
                    </FormLabel>
                    <FormDescription>
                      Rate your nutrition quality today from 1 (low) to 5
                      (high).
                    </FormDescription>
                  </div>
                  <FormControl>
                    <div className="flex items-center gap-4 pt-2">
                      <Slider
                        min={1}
                        max={5}
                        step={1}
                        value={[field.value]}
                        onValueChange={vals => field.onChange(vals[0])}
                      />
                      <span className="text-lg font-bold text-primary w-4 text-center">{field.value}</span>
                    </div>
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button
              type="submit"
              className="w-full"
              disabled={loading}
              size="lg"
            >
              {loading ? (
                <Loader text="Analyzing..." />
              ) : (
                'Complete Day'
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
