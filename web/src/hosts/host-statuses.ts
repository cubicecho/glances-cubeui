import type { HostStatus } from '@/__generated__/graphql';
import type { StatusLook } from '@/components/ui/status-badge';

/** How each host status reads and which badge it wears, for `StatusBadge` and the sidebar. */
export const HOST_STATUSES = {
  ONLINE: { label: 'Online', variant: 'positive' },
  UNREACHABLE: { label: 'Unreachable', variant: 'destructive' },
  PENDING: { label: 'Waiting', variant: 'secondary' },
} as const satisfies Record<HostStatus, StatusLook>;
