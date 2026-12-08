/** HTTP status codes this server sends or checks. */
export const HttpStatus = {
  Ok: 200,
  Unauthorized: 401,
  NotFound: 404,
  PayloadTooLarge: 413,
} as const;
export type HttpStatus = (typeof HttpStatus)[keyof typeof HttpStatus];

/** Milliseconds in a second. */
export const MS_PER_SECOND = 1000;
/** Seconds in a minute. */
export const SECONDS_PER_MINUTE = 60;
/** Seconds in an hour. */
export const SECONDS_PER_HOUR = 3600;
/** Seconds in a day. */
export const SECONDS_PER_DAY = 86_400;
