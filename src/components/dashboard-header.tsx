import { Sparkles } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function DashboardHeader() {
  const heroImage = PlaceHolderImages.find(
    img => img.id === 'hero-motivational'
  );

  return (
    <header className="relative mb-8 overflow-hidden rounded-b-3xl bg-primary/20 pb-8 pt-24 text-center shadow-lg md:pt-32">
      {heroImage && (
        <Image
          src={heroImage.imageUrl}
          alt={heroImage.description}
          fill
          priority
          className="object-cover opacity-20"
          data-ai-hint={heroImage.imageHint}
        />
      )}
      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent/80 px-4 py-1">
          <Sparkles className="h-5 w-5 text-accent-foreground" />
          <p className="font-semibold text-accent-foreground">
            Progress Tracker
          </p>
        </div>
        <h1 className="mt-4 font-headline text-4xl font-bold tracking-tight text-foreground md:text-6xl">
          Zala Manish's Dashboard
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-foreground/80">
          Your daily journey to excellence starts here. Track, improve, and conquer
          your goals.
        </p>
      </div>
    </header>
  );
}
