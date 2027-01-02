import type { TradeStatus } from '../../types/trade';

interface StatusBadgeProps {
  status: TradeStatus;
}

const ACCENT_MAP: Record<TradeStatus, string> = {
  'Received':           '--accent-blue',
  'Matched':            '--accent-green',
  'Unmatched':          '--accent-orange',
  'Pending Settlement': '--accent-yellow',
  'Failed':             '--accent-red',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const token = ACCENT_MAP[status];
  return (
    <span
      data-testid="status-badge"
      style={{
        display: 'inline-block',
        padding: '2px 10px',
        borderRadius: '12px',
        fontSize: '0.75rem',
        fontWeight: 600,
        letterSpacing: '0.03em',
        background: `color-mix(in srgb, var(${token}) 15%, transparent)`,
        border: `1px solid var(${token})`,
        color: `var(${token})`,
        whiteSpace: 'nowrap',
      }}
    >
      {status}
    </span>
  );
}

export default StatusBadge;
