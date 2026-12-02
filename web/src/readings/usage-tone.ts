import { type ProgressTone, progressTone } from '../components/ui/progress-base.ts';

/** From this share in use, a bar or a ring turns `warning`. */
export const USAGE_WARNING_AT = 70;
/** From this share in use, a bar or a ring turns `negative`. */
export const USAGE_NEGATIVE_AT = 90;

/**
 * A ring's stroke at each step. Below the warning point it is `positive`, not `neutral` as a
 * `Progress` fill is: `neutral` is the palette's plain grey (near-white in dark mode), which
 * leaves a ring on its own uncoloured.
 */
const RING_STROKES: Record<ProgressTone, string> = {
  neutral: 'stroke-positive',
  warning: 'stroke-warning',
  negative: 'stroke-negative',
};

/**
 * The stroke class for a ring showing a share in use, stepped at the same points as `UsageBar`.
 *
 * @param percent - 0 to 100.
 * @returns A Tailwind `stroke-*` class.
 */
export function usageRingStroke(percent: number): string {
  return RING_STROKES[progressTone(percent, USAGE_WARNING_AT, USAGE_NEGATIVE_AT)];
}
