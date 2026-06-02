import { Route, Switch } from "wouter";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { GameProvider } from "./context/GameContext";
import CurrencyBar from "./components/layout/CurrencyBar";
import BottomNav from "./components/layout/BottomNav";
import LoginPage from "./pages/LoginPage";
import GamePage from "./pages/GamePage";
import ShopPage from "./pages/ShopPage";
import ProfilePage from "./pages/ProfilePage";
import LeaderboardPage from "./pages/LeaderboardPage";
import MissionsPage from "./pages/MissionsPage";
import WithdrawPage from "./pages/WithdrawPage";
import AdminPage from "./pages/AdminPage";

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
    </GameProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
