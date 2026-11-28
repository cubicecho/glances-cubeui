import type { CSSProperties } from 'react';
import { Progress } from '@/components/ui/progress';
import { useAnimationMs } from '@/hosts/use-live-hosts';
import { cn } from '@/lib/utils';
import { USAGE_NEGATIVE_AT, USAGE_WARNING_AT } from '@/readings/usage-tone';

/**
 * A share in use drawn as a bar that turns `warning` and then `negative` as it fills. A new share
 * is moved to over half the time between updates, not jumped to.
 *
 * @param props.percent - 0 to 100.
 * @param props.label - What the bar measures, as its accessible name.
 * @param props.valueLabel - The figure as a screen reader should say it.
 * @param props.className - Extra classes for the track, such as its width.
 */
export function UsageBar({
  percent,
  label,
  valueLabel,
  className,
}: {
  percent: number;
  label: string;
  valueLabel: string;
  className?: string;
}) {
  const durationMs = useAnimationMs();

  return (
    <Progress
      value={percent}
      label={label}
      valueLabel={valueLabel}
      warningAt={USAGE_WARNING_AT}
      negativeAt={USAGE_NEGATIVE_AT}
      className={cn('h-1.5', className)}
      indicatorClassName="transition-[width,background-color] duration-(--usage-duration) ease-out motion-reduce:transition-none"
      style={{ '--usage-duration': `${durationMs}ms` } as CSSProperties}
    />
  );
}
