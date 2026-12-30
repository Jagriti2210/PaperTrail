
export function addWorkingDays(
  startDate: Date,
  days: number
): Date {
  const result = new Date(startDate);

  let count = 0;

  while (count < days) {
    result.setDate(result.getDate() + 1);

    const day = result.getDay();

    // Monday to Friday
    if (day !== 0 && day !== 6) {
      count++;
    }
  }

  return result;
}

export function isWorkingDay(date: Date): boolean {
  const day = date.getDay();

  return day !== 0 && day !== 6;
}
