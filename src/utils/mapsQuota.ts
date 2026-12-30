const QUOTA_ERROR_PATTERNS = [
  'overquotamaperror',
  'quotaexceedederror',
  'over_query_limit',
  'resource_exhausted',
  'quota exceeded',
  'rate limit',
];

export function isMapsQuotaError(err: unknown): boolean {
  if (!err) return false;

  if (typeof err === 'object') {
    const obj = err as Record<string, unknown>;
    const status = obj.status ?? obj.code;
    if (status === 429 || status === '429' || status === 'RESOURCE_EXHAUSTED' || status === 'OVER_QUERY_LIMIT') {
      return true;
    }
  }

  const message =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'string'
      ? err
      : JSON.stringify(err);

  const lower = message.toLowerCase();
  return QUOTA_ERROR_PATTERNS.some((pattern) => lower.includes(pattern));
}

export function dispatchMapsQuotaExceeded(source: string): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded', { detail: { source } }));
  }
}

export function detectAndDispatchMapsQuotaError(err: unknown, source: string): boolean {
  if (isMapsQuotaError(err)) {
    dispatchMapsQuotaExceeded(source);
    return true;
  }
  return false;
}
