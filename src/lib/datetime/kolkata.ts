const KOLKATA_TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/**
 * Formats an ISO timestamp (or fallback HH:mm:ss string) as 24-hour HH:mm in Asia/Kolkata.
 */
export function formatKolkataTime24(isoInstant?: string | null, fallbackTime?: string | null): string {
  if (isoInstant) {
    const parsed = new Date(isoInstant);
    if (!Number.isNaN(parsed.getTime())) {
      return KOLKATA_TIME_FORMATTER.format(parsed);
    }
  }
  if (fallbackTime) {
    return fallbackTime.slice(0, 5);
  }
  return '—';
}

export function formatKolkataRange24(
  scheduledStart?: string | null,
  scheduledEnd?: string | null,
  startTimeFallback?: string | null,
  endTimeFallback?: string | null
): string {
  const start = formatKolkataTime24(scheduledStart, startTimeFallback);
  const end = formatKolkataTime24(scheduledEnd, endTimeFallback);
  return `${start} – ${end} IST`;
}
