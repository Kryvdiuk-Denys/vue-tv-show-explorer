const UNKNOWN_DATE = 'Дата невідома';

export function formatAirDate(airDate: string | null, locale = 'uk-UA'): string {
  if (!airDate) {
    return UNKNOWN_DATE;
  }

  const date = new Date(`${airDate}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return UNKNOWN_DATE;
  }

  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(
    date,
  );
}
