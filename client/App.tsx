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
import StudentApplications from './pages/StudentApplications';
import StudentEvents from './pages/StudentEvents';
import StudentProfile from './pages/StudentProfile';
import University from './pages/University';
import { UniversityAnalytics, UniversityEmployers, UniversityEvents, UniversityStudents } from './pages/UniversitySections';
import Enterprise from './pages/Enterprise';
import { EnterpriseCandidates, EnterpriseInterviews, EnterpriseJobs, EnterpriseSettings } from './pages/EnterpriseSections';
import Admin from './pages/Admin';
import { AdminAudit, AdminCompanies, AdminJobs, AdminModeration } from './pages/AdminSections';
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
                                    <StudentApplications />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/events"
                            element={
                                <ProtectedRoute roles={['STUDENT']}>
                                    <StudentEvents />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/profile"
                            element={
                                <ProtectedRoute roles={['STUDENT']}>
                                    <StudentProfile />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/university"
                            element={
                                <ProtectedRoute roles={['UNIVERSITY']}>
                                    <University />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/university/students"
                            element={
                                <ProtectedRoute roles={['UNIVERSITY']}>
                                    <UniversityStudents />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/university/employers"
                            element={
                                <ProtectedRoute roles={['UNIVERSITY']}>
                                    <UniversityEmployers />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/university/events"
                            element={
                                <ProtectedRoute roles={['UNIVERSITY']}>
                                    <UniversityEvents />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/university/analytics"
                            element={
                                <ProtectedRoute roles={['UNIVERSITY']}>
                                    <UniversityAnalytics />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/enterprise"
                            element={
                                <ProtectedRoute roles={['EMPLOYER']}>
                                    <Enterprise />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/enterprise/jobs"
                            element={
                                <ProtectedRoute roles={['EMPLOYER']}>
                                    <EnterpriseJobs />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/enterprise/candidates"
                            element={
                                <ProtectedRoute roles={['EMPLOYER']}>
                                    <EnterpriseCandidates />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/enterprise/interviews"
                            element={
                                <ProtectedRoute roles={['EMPLOYER']}>
                                    <EnterpriseInterviews />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/enterprise/settings"
                            element={
                                <ProtectedRoute roles={['EMPLOYER']}>
                                    <EnterpriseSettings />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin"
                            element={
                                <ProtectedRoute roles={['ADMIN']}>
                                    <Admin />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/moderation"
                            element={
                                <ProtectedRoute roles={['ADMIN']}>
                                    <AdminModeration />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/companies"
                            element={
                                <ProtectedRoute roles={['ADMIN']}>
                                    <AdminCompanies />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/jobs"
                            element={
                                <ProtectedRoute roles={['ADMIN']}>
                                    <AdminJobs />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/audit"
                            element={
                                <ProtectedRoute roles={['ADMIN']}>
                                    <AdminAudit />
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
