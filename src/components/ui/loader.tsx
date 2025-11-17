'use client';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type LoaderProps = {
  className?: string;
  text?: string;
};

export default function Loader({ className, text }: LoaderProps) {
  return (
    <div className={cn('flex items-center justify-center gap-2', className)}>
      <Loader2 className="h-4 w-4 animate-spin" />
      {text && <span>{text}</span>}
    </div>
  );
}
