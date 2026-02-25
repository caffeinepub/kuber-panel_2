import React from 'react';
import {
  createRouter,
  createRoute,
  createRootRoute,
  RouterProvider,
  Outlet,
  redirect,
} from '@tanstack/react-router';
import { AppProvider } from './context/AppContext';
import { getSession } from './lib/auth';
import { FundType } from './backend';

// Pages
import SplashScreen from './pages/SplashScreen';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AddBankAccountPage from './pages/AddBankAccountPage';
import FundPage from './pages/FundPage';
import MyCommissionPage from './pages/MyCommissionPage';
import LiveFundActivityPage from './pages/LiveFundActivityPage';
import WithdrawalPage from './pages/WithdrawalPage';
import ActivationPage from './pages/ActivationPage';
import ContactSupportPage from './pages/ContactSupportPage';
import WithdrawalHistoryPage from './pages/WithdrawalHistoryPage';

// Root route with layout
const rootRoute = createRootRoute({
  component: () => (
    <AppProvider>
      <Outlet />
    </AppProvider>
  ),
});

// Helper: require login
function requireAuth() {
  const { userId } = getSession();
  if (!userId) {
    throw redirect({ to: '/login' });
  }
}

// Helper: require admin
function requireAdmin() {
  const { userId, isAdmin } = getSession();
  if (!userId || !isAdmin) {
    throw redirect({ to: '/login' });
  }
}

// Helper: redirect if already logged in
function redirectIfLoggedIn() {
  const { userId, isAdmin } = getSession();
  if (userId) {
    throw redirect({ to: isAdmin ? '/admin-dashboard' : '/dashboard' });
  }
}

// ─── Routes ───────────────────────────────────────────────────────────────────

const splashRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: SplashScreen,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  beforeLoad: redirectIfLoggedIn,
  component: LoginPage,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  beforeLoad: redirectIfLoggedIn,
  component: RegisterPage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  beforeLoad: requireAuth,
  component: UserDashboard,
});

const adminDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin-dashboard',
  beforeLoad: requireAdmin,
  component: AdminDashboard,
});

const addBankAccountRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/add-bank-account',
  beforeLoad: requireAuth,
  component: AddBankAccountPage,
});

const fundGamingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fund/gaming',
  beforeLoad: requireAuth,
  component: () => <FundPage fundType={FundType.gaming} percentage={15} color="green" />,
});

const fundStockRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fund/stock',
  beforeLoad: requireAuth,
  component: () => <FundPage fundType={FundType.stock} percentage={30} color="blue" />,
});

const fundPoliticalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fund/political',
  beforeLoad: requireAuth,
  component: () => <FundPage fundType={FundType.political} percentage={30} color="purple" />,
});

const fundMixedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fund/mixed',
  beforeLoad: requireAuth,
  component: () => <FundPage fundType={FundType.mixed} percentage={25} color="teal" />,
});

const myCommissionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/my-commission',
  beforeLoad: requireAuth,
  component: MyCommissionPage,
});

const fundActivityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fund-activity',
  beforeLoad: requireAuth,
  component: LiveFundActivityPage,
});

const withdrawalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/withdrawal',
  beforeLoad: requireAuth,
  component: WithdrawalPage,
});

const activationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/activation',
  beforeLoad: requireAuth,
  component: ActivationPage,
});

const contactSupportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contact-support',
  component: ContactSupportPage,
});

const withdrawalHistoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/withdrawal-history',
  beforeLoad: requireAuth,
  component: WithdrawalHistoryPage,
});

// ─── Router ───────────────────────────────────────────────────────────────────

const routeTree = rootRoute.addChildren([
  splashRoute,
  loginRoute,
  registerRoute,
  dashboardRoute,
  adminDashboardRoute,
  addBankAccountRoute,
  fundGamingRoute,
  fundStockRoute,
  fundPoliticalRoute,
  fundMixedRoute,
  myCommissionRoute,
  fundActivityRoute,
  withdrawalRoute,
  activationRoute,
  contactSupportRoute,
  withdrawalHistoryRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
