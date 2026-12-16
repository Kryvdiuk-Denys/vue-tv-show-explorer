const UNKNOWN_DATE = 'Дата невідома';

/** Converts YYYY-MM-DD to a localized date, for example «24 червня 2013 р.» */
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
