import styles from './KpiCard.module.css';

interface KpiCardProps {
  label: string;
  value: number;
  icon: 'total' | 'matched' | 'unmatched' | 'pending' | 'failed';
  accent: 'blue' | 'green' | 'orange' | 'yellow' | 'red';
  loading?: boolean;
}

const iconMap: Record<KpiCardProps['icon'], string> = {
  total: '📊',
  matched: '✅',
  unmatched: '⚠️',
  pending: '🕐',
  failed: '❌',
};

export function KpiCard({ label, value, icon, accent, loading = false }: KpiCardProps) {
  const accentVar = `var(--accent-${accent})`;
  const iconEmoji = iconMap[icon];

  return (
    <div className={styles.card} style={{ borderTopColor: accentVar }}>
      <div className={styles.iconRow}>
        <span className={styles.icon}>{iconEmoji}</span>
      </div>
      {loading ? (
        <>
          <div className={`${styles.skeleton} ${styles.skeletonValue}`} />
          <div className={`${styles.skeleton} ${styles.skeletonLabel}`} />
        </>
      ) : (
        <>
          <div className={styles.value} data-testid={`kpi-value-${label.toLowerCase().replace(/\s+/g, '-')}`}>{value.toLocaleString()}</div>
          <div className={styles.label}>{label}</div>
        </>
      )}
    </div>
  );
}

export default KpiCard;
