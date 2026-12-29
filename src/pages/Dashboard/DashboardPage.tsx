import { useDashboardData } from '../../hooks/useDashboardData';
import { KpiGrid } from '../../components/KpiGrid/KpiGrid';
import { VolumeChart } from '../../components/VolumeChart/VolumeChart';
import styles from './DashboardPage.module.css';

export function DashboardPage() {
  const { kpis, dailyVolume, loading, error } = useDashboardData();

  return (
    <main className={styles.page}>
      <h2 className={styles.pageTitle}>Dashboard</h2>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <span>⚠️</span> {error}
        </div>
      )}

      <KpiGrid
        total={kpis.total}
        matched={kpis.matched}
        unmatched={kpis.unmatched}
        pendingSettlement={kpis.pendingSettlement}
        failed={kpis.failed}
        loading={loading}
      />

      <VolumeChart data={dailyVolume} loading={loading} />
    </main>
  );
}

export default DashboardPage;
