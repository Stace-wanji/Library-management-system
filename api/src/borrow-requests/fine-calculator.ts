export const DEFAULT_DAILY_FINE_RATE = 1.5; // $1.50 per day

/**
 * Pure function to calculate late return fines.
 * Compares calendar dates (UTC) so returning anytime on the due date incurs $0.
 */
export function calculateFine(
  dueDate: Date | string,
  returnDate: Date | string,
  ratePerDay: number = DEFAULT_DAILY_FINE_RATE,
): number {
  if (ratePerDay < 0) {
    throw new Error('Fine rate per day cannot be negative');
  }

  const due = new Date(dueDate);
  const returned = new Date(returnDate);

  if (Number.isNaN(due.getTime()) || Number.isNaN(returned.getTime())) {
    throw new Error('Invalid date provided to calculateFine');
  }

  // Normalize both dates to UTC midnight to compare full calendar days
  const dueUtcMidnight = Date.UTC(
    due.getUTCFullYear(),
    due.getUTCMonth(),
    due.getUTCDate(),
  );
  const returnUtcMidnight = Date.UTC(
    returned.getUTCFullYear(),
    returned.getUTCMonth(),
    returned.getUTCDate(),
  );

  const msPerDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.floor((returnUtcMidnight - dueUtcMidnight) / msPerDay);

  if (diffDays <= 0) {
    return 0;
  }

  // Round to 2 decimal places to prevent JS floating-point artifacts (e.g., 4.500000000000001)
  return Math.round(diffDays * ratePerDay * 100) / 100;
}
