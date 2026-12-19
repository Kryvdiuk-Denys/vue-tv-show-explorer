export interface PaginatedItems<T> {
  items: T[];
  page: number;
  totalPages: number;
  hasNextPage: boolean;
}

export function paginateItems<T>(items: readonly T[], page: number, pageSize: number): PaginatedItems<T> {
  if (!Number.isInteger(page) || page < 1) {
    throw new RangeError('Page must be a positive integer.');
  }

  if (!Number.isInteger(pageSize) || pageSize < 1) {
    throw new RangeError('Page size must be a positive integer.');
  }

  const totalPages = Math.ceil(items.length / pageSize);
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const start = (currentPage - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    page: currentPage,
    totalPages,
    hasNextPage: currentPage < totalPages,
  };
}
