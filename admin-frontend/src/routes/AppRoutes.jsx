import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AdminGate from "../components/common/AdminGate.jsx";
import AdminLayout from "../layouts/AdminLayout.jsx";
import { LoadingPanel } from "../components/common/Feedback.jsx";

const LoginPage = lazy(() => import("../features/auth/LoginPage.jsx"));
const ForgotPasswordPage = lazy(() => import("../features/auth/ForgotPasswordPage.jsx"));
const ResetPasswordPage = lazy(() => import("../features/auth/ResetPasswordPage.jsx"));
const VerifyEmailPage = lazy(() => import("../features/auth/VerifyEmailPage.jsx"));
const ChangePasswordPage = lazy(() => import("../features/auth/ChangePasswordPage.jsx"));
const DashboardPage = lazy(() => import("../features/dashboard/DashboardPage.jsx"));
const PropertiesPage = lazy(() => import("../features/properties/PropertiesPage.jsx"));
const CategoriesPage = lazy(() => import("../features/categories/CategoriesPage.jsx"));
const ReviewsPage = lazy(() => import("../features/reviews/ReviewsPage.jsx"));
const TransactionsPage = lazy(() => import("../features/transactions/TransactionsPage.jsx"));
const BookingsPage = lazy(() => import("../features/bookings/BookingsPage.jsx"));
const UsersPage = lazy(() => import("../features/users/UsersPage.jsx"));
const HostsPage = lazy(() => import("../features/users/HostsPage.jsx"));
const PayoutsPage = lazy(() => import("../features/payouts/PayoutsPage.jsx"));
const ReportsPage = lazy(() => import("../features/reports/ReportsPage.jsx"));
const ActivityPage = lazy(() => import("../features/reports/ActivityPage.jsx"));
const SettingsPage = lazy(() => import("../features/settings/SettingsPage.jsx"));
const ProfilePage = lazy(() => import("../features/profile/ProfilePage.jsx"));

function RouteLoading() { return <main className="route-loading"><LoadingPanel height={180}/><p>Loading dashboard…</p></main>; }
function NotFound() { return <div className="not-found"><h1>Page not found</h1><p>This route isn’t part of the admin console.</p><a className="button button-primary" href="/dashboard">Back to overview</a></div>; }

export default function AppRoutes() {
  return <Suspense fallback={<RouteLoading/>}><Routes>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/forgot-password" element={<ForgotPasswordPage/>}/>
    <Route path="/reset-password" element={<ResetPasswordPage/>}/>
    <Route path="/verify-email" element={<VerifyEmailPage/>}/>
    <Route element={<AdminGate/>}><Route element={<AdminLayout/>}>
      <Route index element={<Navigate to="/dashboard" replace/>}/>
      <Route path="dashboard" element={<DashboardPage/>}/>
      <Route path="users" element={<UsersPage/>}/>
      <Route path="hosts" element={<HostsPage/>}/>
      <Route path="properties" element={<PropertiesPage/>}/>
      <Route path="categories" element={<CategoriesPage/>}/>
      <Route path="bookings" element={<BookingsPage/>}/>
      <Route path="reviews" element={<ReviewsPage/>}/>
      <Route path="payouts" element={<PayoutsPage/>}/>
      <Route path="transactions" element={<TransactionsPage/>}/>
      <Route path="reports" element={<ReportsPage/>}/>
      <Route path="activity" element={<ActivityPage/>}/>
      <Route path="settings" element={<SettingsPage/>}/>
      <Route path="profile" element={<ProfilePage/>}/>
      <Route path="change-password" element={<ChangePasswordPage/>}/>
    </Route></Route>
    <Route path="*" element={<NotFound/>}/>
  </Routes></Suspense>;
}
