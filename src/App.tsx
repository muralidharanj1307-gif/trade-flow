import { useState } from 'react';
import AppHeader from './components/AppHeader/AppHeader';
import DashboardPage from './pages/Dashboard/DashboardPage';
import TradeManagementPage from './pages/TradeManagement/TradeManagementPage';

type Screen = 'dashboard' | 'trades';

function App() {
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard');
  return (
    <div>
      <AppHeader activeScreen={activeScreen} onNavigate={setActiveScreen} />
      {activeScreen === 'dashboard' && <DashboardPage />}
      {activeScreen === 'trades'    && <TradeManagementPage />}
    </div>
  );
}

export default App;
