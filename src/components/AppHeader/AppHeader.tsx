import { useState, useEffect } from 'react';
import styles from './AppHeader.module.css';

interface AppHeaderProps {
  activeScreen: 'dashboard' | 'trades';
  onNavigate: (screen: 'dashboard' | 'trades') => void;
}

export default function AppHeader({ activeScreen, onNavigate }: AppHeaderProps) {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.topRow}>
        <div className={styles.brand}>
          <h1 className={styles.appName}>TradeFlow</h1>
          <p className={styles.subtitle}>Trade Matching &amp; Monitoring System</p>
        </div>
        <div className={styles.timestamp}>
          Last updated: {time}
        </div>
      </div>
      <nav className={styles.tabBar}>
        <button
          className={`${styles.tab} ${activeScreen === 'dashboard' ? styles.tabActive : ''}`}
          onClick={() => onNavigate('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={`${styles.tab} ${activeScreen === 'trades' ? styles.tabActive : ''}`}
          onClick={() => onNavigate('trades')}
        >
          Trade Management
        </button>
      </nav>
    </header>
  );
}
