'use client';

import { useState, useEffect } from 'react';
import type { DailyEntry, DailyFeedback } from '@/types';
import DashboardHeader from '@/components/dashboard-header';
import DailyChecklist from '@/components/daily-checklist';
import MonthlyReport from '@/components/monthly-report';
import FeedbackCard from '@/components/feedback-card';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [feedback, setFeedback] = useState<DailyFeedback | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const savedEntries = localStorage.getItem('dailyEntries');
      if (savedEntries) {
        setEntries(JSON.parse(savedEntries));
      }
    } catch (error) {
      console.error('Failed to parse entries from localStorage', error);
      // If parsing fails, it's better to start fresh
      localStorage.removeItem('dailyEntries');
    }
  }, []);

  const handleNewEntry = (entry: DailyEntry, newFeedback: DailyFeedback) => {
    const updatedEntries = [...entries.filter(e => e.date !== entry.date), entry];
    setEntries(updatedEntries);
    setFeedback(newFeedback);
    localStorage.setItem('dailyEntries', JSON.stringify(updatedEntries));
  };

  const today = new Date('2025-11-17T12:00:00Z').toISOString().split('T')[0];
  const todayEntryExists = entries.some(entry => entry.date === today);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <DashboardHeader />
      <main className="container mx-auto p-4 md:p-8">
        {isClient ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 flex flex-col gap-8">
              <DailyChecklist
                onNewEntry={handleNewEntry}
                disabled={todayEntryExists}
                key={entries.length} // Re-mount to reset form after submission
              />
              {feedback && <FeedbackCard {...feedback} />}
            </div>
            <div className="lg:col-span-1">
              <MonthlyReport entries={entries} />
            </div>
          </div>
        ) : (
          <DashboardSkeleton />
        )}
      </main>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2 flex flex-col gap-8">
        <Skeleton className="h-[450px] w-full rounded-xl" />
      </div>
      <div className="lg:col-span-1">
        <Skeleton className="h-[300px] w-full rounded-xl" />
      </div>
    </div>
  );
}
