import { Component, type ReactNode, Suspense } from "react";
import { Route, Switch } from "wouter";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { GameProvider } from "./context/GameContext";
import { MonsterMemoryProvider } from "./context/MonsterMemoryContext";
import { PlaystyleProfileProvider } from "./context/PlaystyleProfileContext";
import { WorldEventsProvider } from "./context/WorldEventsContext";
import { OfflineSimulationProvider } from "./context/OfflineSimulationContext";
import { RealityShiftProvider } from "./context/RealityShiftContext";
import { PrestigeWorldCurseProvider } from "./context/PrestigeWorldCurseContext";
import { SoulCapturePetRecruitmentProvider } from "./context/SoulCapturePetRecruitmentContext";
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

class ErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { error: Error | null }> {
  state = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return this.props.fallback || (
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

// Individual provider error boundaries for graceful degradation
class ProviderErrorBoundary extends Component<{ children: ReactNode; name: string }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error(`Error in ${this.props.name}:`, error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.children; // Return children anyway to prevent total crash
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
    <Suspense fallback={
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0618]">
        <div className="text-5xl mb-4 animate-pulse">⚔️</div>
        <div className="text-white/50 text-sm animate-pulse">Loading game systems...</div>
      </div>
    }>
      <ProviderErrorBoundary name="MonsterMemoryProvider">
        <MonsterMemoryProvider>
          <ProviderErrorBoundary name="PlaystyleProfileProvider">
            <PlaystyleProfileProvider>
              <ProviderErrorBoundary name="WorldEventsProvider">
                <WorldEventsProvider>
                  <ProviderErrorBoundary name="OfflineSimulationProvider">
                    <OfflineSimulationProvider>
                      <ProviderErrorBoundary name="RealityShiftProvider">
                        <RealityShiftProvider>
                          <ProviderErrorBoundary name="PrestigeWorldCurseProvider">
                            <PrestigeWorldCurseProvider>
                              <ProviderErrorBoundary name="SoulCapturePetRecruitmentProvider">
                                <SoulCapturePetRecruitmentProvider>
                                  <ProviderErrorBoundary name="GameProvider">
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
                                  </ProviderErrorBoundary>
                                </SoulCapturePetRecruitmentProvider>
                              </ProviderErrorBoundary>
                            </PrestigeWorldCurseProvider>
                          </ProviderErrorBoundary>
                        </RealityShiftProvider>
                      </ProviderErrorBoundary>
                    </OfflineSimulationProvider>
                  </ProviderErrorBoundary>
                </WorldEventsProvider>
              </ProviderErrorBoundary>
            </PlaystyleProfileProvider>
          </ProviderErrorBoundary>
        </MonsterMemoryProvider>
      </ProviderErrorBoundary>
    </Suspense>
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
