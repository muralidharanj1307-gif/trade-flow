import { useState, useEffect } from 'react';
import styles from './AppHeader.module.css';

export default function AppHeader() {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <h1 className={styles.appName}>TradeFlow</h1>
        <p className={styles.subtitle}>Trade Matching &amp; Monitoring System</p>
      </div>
      <div className={styles.timestamp}>
        Last updated: {time}
      </div>
    </header>
  );
}
