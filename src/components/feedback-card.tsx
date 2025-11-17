'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface FeedbackCardProps {
  message: string;
  isPositive: boolean;
}

export default function FeedbackCard({ message, isPositive }: FeedbackCardProps) {
  const cardStyle = {
    borderColor: isPositive
      ? 'hsl(var(--chart-2))'
      : 'hsl(var(--destructive))',
    '--icon-color': isPositive
      ? 'hsl(var(--chart-2))'
      : 'hsl(var(--destructive))',
  } as React.CSSProperties;

  const Icon = isPositive ? CheckCircle2 : AlertTriangle;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-5 duration-500">
      <Card
        className="w-full border-2 transition-all duration-300"
        style={cardStyle}
      >
        <CardHeader>
          <CardTitle
            className="font-headline flex items-center gap-2"
            style={{ color: 'var(--icon-color)' }}
          >
            <Icon className="h-6 w-6" />
            Today's Feedback
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {message.split('\n').map(
            (line, i) =>
              line && (
                <p key={i} className="text-foreground/90">
                  {line}
                </p>
              )
          )}
        </CardContent>
      </Card>
    </div>
  );
}
