import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatKES(amount: number | undefined | null): string {
  if (amount === undefined || amount === null) return "KES 0";
  return `KES ${amount.toLocaleString("en-KE")}`;
}
