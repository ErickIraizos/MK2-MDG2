export const INSTITUTIONAL_TIMEZONE = 'America/La_Paz';

/**
 * Extrae partes de fecha/hora en la zona horaria oficial de Bolivia (UTC-4).
 * Evita desfases de día después de las 20:00 hora local por conversión a UTC.
 */
function getZonedParts(dateInput = new Date(), timeZone = INSTITUTIONAL_TIMEZONE) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(date.getTime())) {
    throw new Error('Fecha inválida para formateo institucional.');
  }

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  });

  const parts = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== 'literal') {
      parts[part.type] = part.value;
    }
  }
  return parts;
}

/**
 * Retorna la fecha actual o dada en Bolivia con formato 'YYYY-MM-DD'.
 */
export function getBoliviaTodayDateString(dateInput = new Date()) {
  const p = getZonedParts(dateInput);
  return `${p.year}-${p.month}-${p.day}`;
}

/**
 * Retorna fecha y hora en Bolivia con formato SQL 'YYYY-MM-DD HH:MM:SS'.
 */
export function getBoliviaNowSqlString(dateInput = new Date()) {
  const p = getZonedParts(dateInput);
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
}

/**
 * Retorna fecha y hora ISO con offset explícito de Bolivia (-04:00).
 */
export function getBoliviaNowIsoOffset(dateInput = new Date()) {
  const p = getZonedParts(dateInput);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}-04:00`;
}

/**
 * Calcula diferencia entera de días calendario entre una fecha 'YYYY-MM-DD'
 * y el día actual en Bolivia sin verse afectada por UTC.
 */
export function diffCalendarDaysBolivia(targetDateStr, refDate = new Date()) {
  if (!targetDateStr || typeof targetDateStr !== 'string') return null;
  const match = targetDateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;

  const targetMs = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const todayStr = getBoliviaTodayDateString(refDate);
  const [ty, tm, td] = todayStr.split('-').map(Number);
  const todayMs = Date.UTC(ty, tm - 1, td);

  return Math.round((targetMs - todayMs) / (1000 * 60 * 60 * 24));
}

/**
 * Parsea una fecha/hora interpretando cadenas sin zona horaria explícita
 * en hora oficial de Bolivia (America/La_Paz, UTC-04:00), evitando desfases
 * cuando el servidor corre en UTC (ej. AWS EC2 us-east-2).
 */
export function parseBoliviaDateTime(dateInput) {
  if (dateInput instanceof Date) {
    return new Date(dateInput.getTime());
  }
  if (typeof dateInput !== 'string') {
    return new Date(dateInput);
  }

  const trimmed = dateInput.trim();
  if (!trimmed) return new Date(NaN);

  // Si ya incluye indicador de zona horaria (Z o ±HH:MM / ±HHMM), respetar el offset original
  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(trimmed)) {
    const iso = (trimmed.includes(' ') && !trimmed.includes('T'))
      ? trimmed.replace(' ', 'T')
      : trimmed;
    return new Date(iso);
  }

  // Fecha sin hora: YYYY-MM-DD -> medianoche en Bolivia (-04:00)
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return new Date(`${trimmed}T00:00:00-04:00`);
  }

  // Fecha y hora sin segundos: YYYY-MM-DD HH:MM o YYYY-MM-DDTHH:MM
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}$/.test(trimmed)) {
    return new Date(`${trimmed.replace(' ', 'T')}:00-04:00`);
  }

  // Fecha y hora con segundos: YYYY-MM-DD HH:MM:SS(.sss) o YYYY-MM-DDTHH:MM:SS(.sss)
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(trimmed)) {
    return new Date(`${trimmed.replace(' ', 'T')}-04:00`);
  }

  return new Date(trimmed);
}

/**
 * Calcula años y meses cronológicos según el calendario oficial de Bolivia,
 * sin depender de la zona horaria del servidor.
 */
export function computeBoliviaAgeParts(birthDateInput, refDate = new Date()) {
  if (!birthDateInput) return null;

  let by;
  let bm;
  let bd;

  if (typeof birthDateInput === 'string') {
    const match = birthDateInput.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      by = Number(match[1]);
      bm = Number(match[2]);
      bd = Number(match[3]);
      // Validar que la fecha calendario exista realmente (evita ej. 2020-02-31)
      const check = new Date(Date.UTC(by, bm - 1, bd));
      if (
        check.getUTCFullYear() !== by ||
        check.getUTCMonth() !== bm - 1 ||
        check.getUTCDate() !== bd
      ) {
        return null;
      }
    }
  }

  if (by === undefined) {
    const parsed = parseBoliviaDateTime(birthDateInput);
    if (isNaN(parsed.getTime())) return null;
    const parts = getZonedParts(parsed);
    by = Number(parts.year);
    bm = Number(parts.month);
    bd = Number(parts.day);
  }

  const todayParts = getZonedParts(refDate);
  const ty = Number(todayParts.year);
  const tm = Number(todayParts.month);
  const td = Number(todayParts.day);

  const isFuture = by > ty || (by === ty && bm > tm) || (by === ty && bm === tm && bd > td);

  let years = ty - by;
  let months = tm - bm;
  const days = td - bd;

  if (days < 0) {
    months--;
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  return { years, months, days, isFuture };
}

/**
 * Formatea una fecha en español de Bolivia con zona America/La_Paz fija.
 */
export function formatBoliviaLongDate(dateInput = new Date()) {
  let target;
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    target = new Date(`${dateInput.trim()}T12:00:00-04:00`);
  } else {
    target = parseBoliviaDateTime(dateInput);
  }
  if (isNaN(target.getTime())) return String(dateInput || '');
  return target.toLocaleDateString('es-BO', {
    timeZone: INSTITUTIONAL_TIMEZONE,
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

/**
 * Formatea fecha y hora legible en Bolivia (America/La_Paz) para mensajes/logs.
 */
export function formatBoliviaDateTimeLocale(dateInput = new Date()) {
  const target = parseBoliviaDateTime(dateInput);
  if (isNaN(target.getTime())) return String(dateInput || '');
  return target.toLocaleString('es-BO', { timeZone: INSTITUTIONAL_TIMEZONE });
}
