import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateDurationHours(startDate: string | Date, endDate: Date = new Date()): number {
  const start = new Date(startDate);
  const end = endDate;
  return Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60));
}

export function formatDuration(startDate: string | Date, endDate: Date = new Date()): string {
  const hours = calculateDurationHours(startDate, endDate);
  return `${hours} hours`;
}
