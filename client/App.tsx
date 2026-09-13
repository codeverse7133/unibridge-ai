import './global.css';

import { Toaster } from '@/components/ui/toaster';
import { createRoot } from 'react-dom/client';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import Login from './pages/Login';
import Index from './pages/Index';
import Jobs from './pages/Jobs';
import Placeholder from './pages/Placeholder';
import University from './pages/University';
import Enterprise from './pages/Enterprise';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient();

const App = () => (
	<QueryClientProvider client={queryClient}>
		<TooltipProvider>
			<Toaster />
			<Sonner />
			<AuthProvider>
				<BrowserRouter>
					<Routes>
						<Route path="/login" element={<Login />} />
						<Route
							path="/"
							element={
								<ProtectedRoute roles={['STUDENT']}>
									<Index />
								</ProtectedRoute>
							}
						/>
						<Route
							path="/jobs"
							element={
								<ProtectedRoute roles={['STUDENT']}>
									<Jobs />
								</ProtectedRoute>
							}
						/>
						<Route
							path="/jobs/:jobId"
							element={
								<ProtectedRoute roles={['STUDENT']}>
									<Jobs />
								</ProtectedRoute>
							}
						/>
						<Route
							path="/applications"
							element={
								<ProtectedRoute roles={['STUDENT']}>
									<Placeholder />
								</ProtectedRoute>
							}
						/>
						<Route
							path="/events"
							element={
								<ProtectedRoute roles={['STUDENT']}>
									<Placeholder />
								</ProtectedRoute>
							}
						/>
						<Route
							path="/profile"
							element={
								<ProtectedRoute roles={['STUDENT']}>
									<Placeholder />
								</ProtectedRoute>
							}
						/>
						<Route
							path="/university/*"
							element={
								<ProtectedRoute roles={['UNIVERSITY']}>
									<University />
								</ProtectedRoute>
							}
						/>
						<Route
							path="/enterprise/*"
							element={
								<ProtectedRoute roles={['EMPLOYER']}>
									<Enterprise />
								</ProtectedRoute>
							}
						/>
						<Route
							path="/admin/*"
							element={
								<ProtectedRoute roles={['ADMIN']}>
									<Admin />
								</ProtectedRoute>
							}
						/>
						<Route path="*" element={<NotFound />} />
					</Routes>
				</BrowserRouter>
			</AuthProvider>
		</TooltipProvider>
	</QueryClientProvider>
);

createRoot(document.getElementById('root')!).render(<App />);
