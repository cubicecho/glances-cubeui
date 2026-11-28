import { Link } from '@tanstack/react-router';
import { CardLayout } from '@/components/card-layout';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Server } from '@/components/ui/icons';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatPercent } from '@/core/format';
import { HOST_STATUSES } from '@/hosts/host-statuses';
import type { Host } from '@/hosts/use-live-hosts';
import { ReadingRings } from '@/readings/reading-rings';
import { UsageChart, usageSeries } from '@/readings/usage-chart';

/**
 * One host on the overview: its status, a ring per headline figure (GPUs included) and the trend of the same shares.
 *
 * @param props.host - The host to summarise.
 */
export function HostCard({ host }: { host: Host }) {
  const { reading } = host;

  return (
    <CardLayout
      title={host.name}
      level={2}
      iconSlot={<Server />}
      description={
        host.error ?? reading?.system.description ?? reading?.system.osName ?? 'Waiting for the first reading.'
      }
      actionSlot={<StatusBadge status={host.status} statuses={HOST_STATUSES} />}
      contentSlot={
        reading === null
          ? []
          : [
              <ReadingRings key="usage" reading={reading} />,
              <UsageChart
                key="trend"
                compact
                percent
                samples={host.history}
                series={usageSeries(host.history)}
                formatValue={formatPercent}
                label={`${host.name} use over time`}
              />,
            ]
      }
      emptySlot={<EmptyState compact title="No reading from this host yet." />}
      footerActionsSlot={
        <Button
          variant="outline"
          size="sm"
          linkSlot={<Link to="/hosts/$hostName" params={{ hostName: host.name }} />}
          content={`Open ${host.name}`}
        />
      }
    />
  );
}
