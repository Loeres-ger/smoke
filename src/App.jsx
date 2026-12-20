import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageTransition from '@/components/PageTransition';
import BottomNav from '@/components/kippenradar/BottomNav';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import { BASE } from '@/lib/appUrl';
// Add page imports here
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import AdminRoute from '@/components/admin/AdminRoute';
import AdminLayout from '@/components/admin/AdminLayout';
import AdminDashboard from '@/pages/admin/Dashboard';
import AdminMachines from '@/pages/admin/Machines';
import AdminSettings from '@/pages/admin/Settings';
import AdminRanks from '@/pages/admin/Ranks';
import AdminShopItems from '@/pages/admin/ShopItems';
import AdminTransactions from '@/pages/admin/Transactions';
import AdminGamificationUsers from '@/pages/admin/GamificationUsers';
import Profile from '@/pages/Profile';
import Shop from '@/pages/Shop';
import Leaderboard from '@/pages/Leaderboard';
import Friends from '@/pages/Friends';
import PublicProfile from '@/pages/PublicProfile';
import Inventory from '@/pages/Inventory';
import Feed from '@/pages/Feed';
import SettingsPage from '@/pages/Settings';
import Maintenance from '@/pages/Maintenance';
import Impressum from '@/pages/legal/Impressum';
import Datenschutz from '@/pages/legal/Datenschutz';
import Cookies from '@/pages/legal/Cookies';
import StorageNotice from '@/components/legal/StorageNotice';
import { ThemeProvider } from '@/lib/ThemeContext';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin, appSettings, user } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Maintenance mode: show maintenance page for non-admins
  // Legal pages stay reachable during maintenance.
  const legalPage = ['/impressum', '/datenschutz', '/cookies'].some((p) => window.location.pathname.endsWith(p));
  if (appSettings?.maintenance_mode && user?.role !== 'admin' && !legalPage) {
    return <Maintenance message={appSettings.maintenance_message} />;
  }

  // Render the main app
  return (
    <>
      <Routes>
        {/* Add your page Route elements here */}
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
        <Route path="/forgot-password" element={<PageTransition><ForgotPassword /></PageTransition>} />
        <Route path="/reset-password" element={<PageTransition><ResetPassword /></PageTransition>} />
        <Route path="/impressum" element={<PageTransition><Impressum /></PageTransition>} />
        <Route path="/datenschutz" element={<PageTransition><Datenschutz /></PageTransition>} />
        <Route path="/cookies" element={<PageTransition><Cookies /></PageTransition>} />
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/settings" element={<PageTransition><SettingsPage /></PageTransition>} />
      <Route path="/profile" element={<PageTransition><Profile /></PageTransition>} />
      <Route path="/shop" element={<PageTransition><Shop /></PageTransition>} />
      <Route path="/leaderboard" element={<PageTransition><Leaderboard /></PageTransition>} />
      <Route path="/friends" element={<PageTransition><Friends /></PageTransition>} />
      <Route path="/u/:userId" element={<PageTransition><PublicProfile /></PageTransition>} />
      <Route path="/inventory" element={<PageTransition><Inventory /></PageTransition>} />
      <Route path="/feed" element={<PageTransition><Feed /></PageTransition>} />
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<PageTransition><AdminDashboard /></PageTransition>} />
            <Route path="/admin/machines" element={<PageTransition><AdminMachines /></PageTransition>} />
            <Route path="/admin/settings" element={<PageTransition><AdminSettings /></PageTransition>} />
          <Route path="/admin/ranks" element={<PageTransition><AdminRanks /></PageTransition>} />
          <Route path="/admin/shop-items" element={<PageTransition><AdminShopItems /></PageTransition>} />
          <Route path="/admin/transactions" element={<PageTransition><AdminTransactions /></PageTransition>} />
          <Route path="/admin/users" element={<PageTransition><AdminGamificationUsers /></PageTransition>} />
          </Route>
        </Route>
        <Route path="*" element={<PageTransition><PageNotFound /></PageTransition>} />
      </Routes>
      <BottomNav />
      <StorageNotice />
    </>
  );
};


function App() {

  return (
    <AuthProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClientInstance}>
        <Router basename={BASE.replace(/\/$/, '') || undefined}>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App