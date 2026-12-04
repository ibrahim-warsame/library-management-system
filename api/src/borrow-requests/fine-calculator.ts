const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  const daysLate = Math.max(
    0,
    Math.ceil((returnDate.getTime() - dueDate.getTime()) / MILLISECONDS_PER_DAY),
  );
  return daysLate * ratePerDay;
}
