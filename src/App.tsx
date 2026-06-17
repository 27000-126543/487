import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import CommandCenter from './pages/CommandCenter';
import FireStation from './pages/FireStation';
import FireResponse from './pages/FireResponse';
import Market from './pages/Market';
import Guild from './pages/Guild';
import Reports from './pages/Reports';
import Leaderboard from './pages/Leaderboard';
import { useGameStore } from './store/gameStore';

function GameEngine() {
  const { tickEngine, generateNewFire, simulateTradeDeal, tick } = useGameStore();
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  useEffect(() => {
    const tickInterval = setInterval(() => {
      tickEngine();
    }, 2000);

    const fireInterval = setInterval(() => {
      if (Math.random() < 0.45) {
        generateNewFire();
      }
    }, 15000);

    const tradeInterval = setInterval(() => {
      if (Math.random() < 0.6) {
        simulateTradeDeal();
      }
    }, 10000);

    return () => {
      clearInterval(tickInterval);
      clearInterval(fireInterval);
      clearInterval(tradeInterval);
    };
  }, []);

  return null;
}

function AnimatedRoutes() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<CommandCenter />} />
        <Route path="/fire-station" element={<FireStation />} />
        <Route path="/fire-response" element={<FireResponse />} />
        <Route path="/market" element={<Market />} />
        <Route path="/guild" element={<Guild />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="*" element={<CommandCenter />} />
      </Routes>
    </AppLayout>
  );
}

export default function App() {
  return (
    <Router>
      <GameEngine />
      <AnimatedRoutes />
    </Router>
  );
}
