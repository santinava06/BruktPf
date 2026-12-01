import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import PreferencesProvider from './context/PreferencesProvider';
import { CategoryProvider } from './context/CategoryContext';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAuth } from './hooks/useAuth';
import AuthGuard from './components/AuthGuard';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import PageSkeleton from './components/ui/PageSkeleton';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { pageVariants, pageTransition } from './config/animations';
import { isAndroidRuntime, isNativeRuntime } from './config/runtime';

const Groups = lazy(() => import('./pages/Groups'));
const Friends = lazy(() => import('./pages/Friends'));
const GroupDetails = lazy(() => import('./pages/GroupDetails'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const ChangePassword = lazy(() => import('./pages/ChangePassword'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const PersonalExpenses = lazy(() => import('./pages/PersonalExpenses'));

function PrivateRoute({ children }) {
  const { token } = useAuth();
  return token ? <AuthGuard>{children}</AuthGuard> : <Navigate to="/login" />;
}

function HomeRoute({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/personal-expenses" replace /> : children;
}

function PageTransition({ children }) {
  return (
    <Motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={pageTransition}
    >
      {children}
    </Motion.div>
  );
}

function AppContent() {
  const location = useLocation();
  const isAuthPage = ['/login', '/register', '/forgot-password', '/reset-password'].includes(location.pathname);
  const isAndroid = isAndroidRuntime();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <Box
        component="main"
        sx={{
          flex: 1,
          p: isAuthPage ? 0 : { xs: 2, md: 3 },
          pb: isAuthPage ? 0 : (isAndroid ? '88px' : undefined),
          width: '100%',
        }}
      >
        <AppRoutes />
      </Box>
    </Box>
  );
}

function AppRoutes() {
  const location = useLocation();
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
          <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
          <Route path="/forgot-password" element={<PageTransition><ForgotPassword /></PageTransition>} />
          <Route path="/reset-password" element={<PageTransition><ResetPassword /></PageTransition>} />
          <Route path="/" element={<HomeRoute>{isNativeRuntime() ? <Navigate to="/login" replace /> : <PageTransition><LandingPage /></PageTransition>}</HomeRoute>} />
          <Route path="/groups" element={<PrivateRoute><PageTransition><Groups /></PageTransition></PrivateRoute>} />
          <Route path="/personal-expenses" element={<PrivateRoute><PageTransition><PersonalExpenses /></PageTransition></PrivateRoute>} />
          <Route path="/friends" element={<PrivateRoute><PageTransition><Friends /></PageTransition></PrivateRoute>} />
          <Route path="/groups/:groupId/expenses" element={<PrivateRoute><PageTransition><GroupDetails /></PageTransition></PrivateRoute>} />
          <Route path="/groups/:groupId" element={<PrivateRoute><PageTransition><GroupDetails /></PageTransition></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><PageTransition><Profile /></PageTransition></PrivateRoute>} />
          <Route path="/settings" element={<PrivateRoute><PageTransition><Settings /></PageTransition></PrivateRoute>} />
          <Route path="/change-password" element={<PrivateRoute><PageTransition><ChangePassword /></PageTransition></PrivateRoute>} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <PreferencesProvider><CategoryProvider>
          <Router>
            <AppContent />
          </Router>
          </CategoryProvider></PreferencesProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
