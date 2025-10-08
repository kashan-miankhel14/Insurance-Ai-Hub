import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Index from './pages/Index';
import AuthPage from './components/auth/AuthPage';
import Companies from './pages/Companies';
import Blogs from './pages/Blogs';
import BlogDetail from './pages/BlogDetail';
import Questions from './pages/Questions';
import QuestionDetail from './pages/QuestionDetail';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import NotFound from './pages/NotFound';
import AIChatWidget from './components/AIChatWidget';
import PageTransition from './components/PageTransition';
import { AnimatePresence } from 'framer-motion';

const queryClient = new QueryClient();

function AppRoutes() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/auth';
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Index /></PageTransition>} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/companies" element={<PageTransition><Companies /></PageTransition>} />
        <Route path="/blogs" element={<PageTransition><Blogs /></PageTransition>} />
        <Route path="/blog/:slug" element={<PageTransition><BlogDetail /></PageTransition>} />
        <Route path="/questions" element={<PageTransition><Questions /></PageTransition>} />
        <Route path="/question/:id" element={<PageTransition><QuestionDetail /></PageTransition>} />
        <Route path="/dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
        <Route path="/admin" element={<PageTransition><AdminDashboard /></PageTransition>} />
        <Route path="/company" element={<PageTransition><CompanyDashboard /></PageTransition>} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router>
          <AppContent />
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function AppContent() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/auth';
  
  if (isAuthPage) {
    return (
      <>
        <AppRoutes />
        <Toaster />
        <Sonner />
      </>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow">
        <AppRoutes />
      </main>
      <Footer />
      <Toaster />
      <Sonner />
      <AIChatWidget />
    </div>
  );
}

export default App;
