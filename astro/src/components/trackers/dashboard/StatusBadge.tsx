import type { Chip } from './schema';

const STATUS_CLASS: Record<Chip['status'], string> = {
  GA: 'status-ga',
  Sampling: 'status-sampling',
  'Pre-GA': 'status-prega',
  'Cloud-only': 'status-cloud',
};

/** Whether a chip can be bought, is sampling, or is only reachable in a cloud. */
export default function StatusBadge({ status }: { status: Chip['status'] }) {
  return <span className={`status-badge ${STATUS_CLASS[status]}`}>{status}</span>;
}
