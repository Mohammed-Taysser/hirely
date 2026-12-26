export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type PaginatedResponse<T> = {
  data: T[];
  metadata: PaginationMeta;
};

export type DateRangeFilters = {
  createdAtStart?: string;
  createdAtEnd?: string;
};

export type PaginationFilters = {
  page?: number;
  limit?: number;
};

export type ApiSuccessEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

export type ApiErrorEnvelope = {
  success?: boolean;
  message?: string;
  error?: unknown;
};
