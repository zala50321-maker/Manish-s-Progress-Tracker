'use client';

import { useState, useMemo } from 'react';
import type { DailyEntry } from '@/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { generateMonthlyReport } from '@/ai/flows/monthly-performance-report';
import {
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  parseISO,
} from 'date-fns';
import { Dumbbell, BookOpen, HeartPulse, FileText, CalendarDays } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Loader from './ui/loader';

type MonthlyReportProps = {
  entries: DailyEntry[];
};

export default function MonthlyReport({ entries }: MonthlyReportProps) {
  const [report, setReport] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const monthlyStats = useMemo(() => {
    const today = new Date('2025-11-17T12:00:00Z');
    const firstDayOfMonth = startOfMonth(today);
    const lastDayOfMonth = endOfMonth(today);
    
    const monthEntries = entries.filter(e => {
      try {
        const entryDate = parseISO(e.date);
        return isWithinInterval(entryDate, { start: firstDayOfMonth, end: lastDayOfMonth });
      } catch (error) {
        return false;
      }
    });

    const exerciseDays = monthEntries.filter(e => e.exercised).length;
    const studyHours = monthEntries.reduce((sum, e) => sum + e.studyHours, 0);
    const lowNutritionDays = monthEntries.filter(e => e.nutrition < 3).length;
    const extraStudyHours = Math.max(0, studyHours - 60);

    return {
      exerciseDays,
      studyHours,
      lowNutritionDays,
      extraStudyHours,
      totalDaysTracked: monthEntries.length,
    };
  }, [entries]);

  async function handleGenerateReport() {
    setIsLoading(true);
    try {
      const result = await generateMonthlyReport({
        exerciseDays: monthlyStats.exerciseDays,
        studyHours: monthlyStats.studyHours,
        lowNutritionDays: monthlyStats.lowNutritionDays,
        extraStudyHours: monthlyStats.extraStudyHours,
      });
      setReport(result.report);
      setIsDialogOpen(true);
    } catch (e) {
      console.error('Failed to generate report:', e);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate monthly report. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <Card className="w-full transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline">This Month's Progress</CardTitle>
          <CardDescription>
            A summary of your performance in{' '}
            {new Date('2025-11-17T12:00:00Z').toLocaleString('default', { month: 'long' })}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <StatItem
            icon={CalendarDays}
            label="Days Tracked"
            value={monthlyStats.totalDaysTracked}
            color="text-primary"
          />
          <StatItem
            icon={Dumbbell}
            label="Days Exercised"
            value={`${monthlyStats.exerciseDays} / 26`}
            color="text-green-600"
          />
          <StatItem
            icon={BookOpen}
            label="Total Study Hours"
            value={`${monthlyStats.studyHours.toFixed(1)} / 60`}
            color="text-blue-600"
          />
          <StatItem
            icon={HeartPulse}
            label="Low Nutrition Days"
            value={`${monthlyStats.lowNutritionDays} (goal: <5)`}
            color="text-red-600"
          />
        </CardContent>
        <CardFooter>
          <Button
            onClick={handleGenerateReport}
            disabled={isLoading || monthlyStats.totalDaysTracked === 0}
            className="w-full"
          >
            {isLoading ? (
              <Loader text="Generating Report..." />
            ) : (
              <>
                <FileText className="mr-2 h-4 w-4" />
                Generate Monthly Report
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-headline">
              Your Monthly Performance Report
            </DialogTitle>
            <DialogDescription>
              Here's a detailed breakdown of your performance this month and
              suggestions for improvement.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-2 text-sm text-foreground/90">
            {report?.split('\n').map(
              (line, i) =>
                line && (
                  <p key={i}>
                    {line}
                  </p>
                )
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function StatItem({ icon: Icon, label, value, color }: { icon: React.ElementType, label: string, value: string | number, color: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border p-3">
      <div className="flex items-center gap-3">
        <Icon className={`h-6 w-6 ${color}`} />
        <p className="font-medium">{label}</p>
      </div>
      <p className={`font-bold text-lg ${color}`}>{value}</p>
    </div>
  )
}
