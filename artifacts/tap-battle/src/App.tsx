import { Component, type ReactNode } from "react";
import { Route, Switch } from "wouter";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { GameProvider } from "./context/GameContext";
import { NotificationProvider } from "./context/NotificationContext";
import { firebaseConfigured } from "./firebase/config";
import { useWithdrawalNotifications } from "./hooks/useWithdrawalNotifications";
import CurrencyBar from "./components/layout/CurrencyBar";
import BottomNav from "./components/layout/BottomNav";
import ToastNotification from "./components/layout/ToastNotification";
import NotificationPanel from "./components/layout/NotificationPanel";
import LoginPage from "./pages/LoginPage";
import GamePage from "./pages/GamePage";
import ShopPage from "./pages/ShopPage";
import ProfilePage from "./pages/ProfilePage";
import LeaderboardPage from "./pages/LeaderboardPage";
import MissionsPage from "./pages/MissionsPage";
import WithdrawPage from "./pages/WithdrawPage";
import AdminPage from "./pages/AdminPage";
import SetupPage from "./pages/SetupPage";

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0618] px-6 text-center">
          <div className="text-5xl mb-4">💥</div>
          <h2 className="text-white font-bold text-lg mb-2">Something went wrong</h2>
          <p className="text-white/50 text-sm mb-6 max-w-xs">
            {(this.state.error as Error).message}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 rounded-xl bg-purple-700 text-white font-bold text-sm"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function WithdrawalWatcher() {
  useWithdrawalNotifications();
  return null;
}

function AppShell() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0618]">
        <div className="text-5xl mb-4 animate-pulse">⚔️</div>
        <div className="text-white/50 text-sm animate-pulse">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <GameProvider>
      <WithdrawalWatcher />
      <div className="flex flex-col h-screen max-w-md mx-auto bg-[#0a0618] relative overflow-hidden">
        <CurrencyBar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <Switch>
            <Route path="/" component={GamePage} />
            <Route path="/shop" component={ShopPage} />
            <Route path="/missions" component={MissionsPage} />
            <Route path="/leaderboard" component={LeaderboardPage} />
            <Route path="/profile" component={ProfilePage} />
            <Route path="/withdraw" component={WithdrawPage} />
            <Route path="/admin" component={AdminPage} />
          </Switch>
        </div>
        <BottomNav />
      </div>
      <NotificationPanel />
      <ToastNotification />
    </GameProvider>
  );
}

export default function App() {
  if (!firebaseConfigured) {
    return (
      <ErrorBoundary>
        <SetupPage />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <AuthProvider>
        <NotificationProvider>
          <AppShell />
        </NotificationProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
