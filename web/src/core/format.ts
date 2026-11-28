import {
  formatPercent as formatRatio,
  formatBytes as formatSize,
  formatRate as formatSizeRate,
} from '../lib/format.ts';
import { BYTE_UNITS_BINARY, type ByteUnits, type TemperatureUnit } from '../settings/defaults.ts';

/**
 * What `formatBytesOf` calls each step, the same names cubeui's `formatBytes` writes, which does
 * not export them. `formatBytesOf` needs them because it writes two figures in one unit.
 */
const BYTE_SCALES: Record<ByteUnits, { bytesPerUnit: number; unitNames: readonly string[] }> = {
  binary: { bytesPerUnit: 1024, unitNames: ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'] },
  decimal: { bytesPerUnit: 1000, unitNames: ['B', 'kB', 'MB', 'GB', 'TB', 'PB'] },
};
const FAHRENHEIT_PER_CELSIUS = 1.8;
const FAHRENHEIT_AT_FREEZING = 32;
const TEMPERATURE_SYMBOLS: Record<TemperatureUnit, string> = { celsius: '°C', fahrenheit: '°F' };
/** Converts a temperature in the other unit into the one named. */
const TEMPERATURE_INTO: Record<TemperatureUnit, (degrees: number) => number> = {
  celsius: (fahrenheit) => (fahrenheit - FAHRENHEIT_AT_FREEZING) / FAHRENHEIT_PER_CELSIUS,
  fahrenheit: (celsius) => celsius * FAHRENHEIT_PER_CELSIUS + FAHRENHEIT_AT_FREEZING,
};
/** Temperatures keep one decimal at most. */
const TEMPERATURE_ROUNDING = 10;
const FULL_PERCENT = 100;
/** In `formatBytesOf`, below this a scaled figure keeps one decimal; from it up, none. */
const WHOLE_NUMBER_FROM = 100;

const TIME_FORMAT = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });

/**
 * Writes a byte count: cubeui's `formatBytes` in the chosen units, with a dash for no reading.
 *
 * @param bytes - The count, or `null` when the host did not report one.
 * @param [units] - Binary (GiB) or decimal (GB) units. Binary when left out.
 * @returns For example `"3.2 GiB"`, or an em dash for `null`.
 */
export function formatBytes(bytes: number | null, units: ByteUnits = BYTE_UNITS_BINARY): string {
  return bytes === null ? '—' : formatSize(Math.max(bytes, 0), { units });
}

/**
 * Writes how much of a byte total is in use, both figures in the total's unit so they compare at a glance.
 *
 * @param usedBytes - The part in use.
 * @param totalBytes - The whole.
 * @param [units] - Binary (GiB) or decimal (GB) units. Binary when left out.
 * @returns For example `"31.2/62.7 GiB"`.
 */
export function formatBytesOf(usedBytes: number, totalBytes: number, units: ByteUnits = BYTE_UNITS_BINARY): string {
  const { bytesPerUnit, unitNames } = BYTE_SCALES[units];
  let divisor = 1;
  let unit = 0;
  while (totalBytes / divisor >= bytesPerUnit && unit < unitNames.length - 1) {
    divisor *= bytesPerUnit;
    unit += 1;
  }
  const scale = (bytes: number): string => {
    const value = Math.max(bytes, 0) / divisor;
    const digits = unit === 0 || value >= WHOLE_NUMBER_FROM ? 0 : 1;
    return value.toFixed(digits);
  };
  return `${scale(usedBytes)}/${scale(totalBytes)} ${unitNames[unit]}`;
}

/**
 * Writes a transfer rate: cubeui's `formatRate` in the chosen units, with a dash for no reading.
 *
 * @param bytesPerSecond - The rate, or `null` when unknown.
 * @param [units] - Binary (MiB/s) or decimal (MB/s) units. Binary when left out.
 * @returns For example `"1.4 MiB/s"`.
 */
export function formatRate(bytesPerSecond: number | null, units: ByteUnits = BYTE_UNITS_BINARY): string {
  return bytesPerSecond === null ? '—' : formatSizeRate(Math.max(bytesPerSecond, 0), { units });
}

/**
 * Writes a temperature in the unit the reader chose, converting when the host reported the other.
 *
 * @param degrees - The temperature, or `null` when unknown.
 * @param reportedIn - The unit the host reported it in.
 * @param shownIn - The unit to write it in.
 * @returns For example `"45 °C"` or `"113 °F"`, with one decimal at most.
 */
export function formatTemperature(
  degrees: number | null,
  reportedIn: TemperatureUnit,
  shownIn: TemperatureUnit,
): string {
  if (degrees === null) {
    return '—';
  }
  const value = reportedIn === shownIn ? degrees : TEMPERATURE_INTO[shownIn](degrees);
  return `${Math.round(value * TEMPERATURE_ROUNDING) / TEMPERATURE_ROUNDING} ${TEMPERATURE_SYMBOLS[shownIn]}`;
}

/**
 * Writes a percentage with one decimal: cubeui's `formatPercent`, which takes a ratio, so the
 * 0 to 100 Glances reports is divided by 100 first.
 *
 * @param percent - 0 to 100, or `null` when unknown.
 * @returns For example `"42.5%"`.
 */
export function formatPercent(percent: number | null): string {
  return percent === null ? '—' : formatRatio(percent / FULL_PERCENT, 1);
}

/**
 * Writes a load average or another small plain figure.
 *
 * @param value - The figure, or `null` when unknown.
 * @returns Two decimals, or an em dash.
 */
export function formatFigure(value: number | null): string {
  return value === null ? '—' : value.toFixed(2);
}

/**
 * Writes the time of day of an ISO timestamp, in the reader's locale.
 *
 * @param iso - An ISO 8601 timestamp.
 * @returns For example `"14:03:27"`.
 */
export function formatTime(iso: string): string {
  return TIME_FORMAT.format(new Date(iso));
}
