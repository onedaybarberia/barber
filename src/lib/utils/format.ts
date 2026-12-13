/**
 * Format a number as Mexican Peso currency.
 * Example: formatCurrency(100) → "$100"
 */
export function formatCurrency(
  amount: number | string,
  currency = "MXN"
): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

/**
 * Format a date in the business timezone for display.
 * Example: formatDate(new Date()) → "sábado 12 de abril de 2026"
 */
export function formatDate(
  date: Date | string,
  timezone = "America/Mexico_City"
): string {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: timezone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

/**
 * Format a time for display in the business timezone.
 * Example: formatTime(new Date()) → "10:30 AM"
 */
export function formatTime(
  date: Date | string,
  timezone = "America/Mexico_City"
): string {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: timezone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(date));
}

/**
 * Format a phone number for display.
 * Example: formatPhone("5512345678") → "(55) 1234-5678"
 */
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
}

/**
 * Generate a human-readable booking reference.
 * Example: generateBookingRef() → "ODB-240412-A3F7"
 */
export function generateBookingRef(): string {
  const date = new Date()
    .toISOString()
    .slice(2, 10)
    .replace(/-/g, "");
  const random = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `ODB-${date}-${random}`;
}
