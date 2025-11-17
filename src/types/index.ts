export type DailyEntry = {
  date: string; // YYYY-MM-DD
  exercised: boolean;
  studyHours: number;
  nutrition: number;
};

export type DailyFeedback = {
  message: string;
  isPositive: boolean;
};
