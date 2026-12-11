const UNIQUE_VIOLATION = '23505';

/** True when a query failed because a value must be unique. Drizzle wraps the driver error in `cause`. */
export function isUniqueViolation(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (error as { code?: string }).code === UNIQUE_VIOLATION || isUniqueViolation(error.cause);
}
