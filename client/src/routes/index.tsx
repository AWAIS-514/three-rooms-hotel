import type { JSX } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RequireAdmin } from '../components/RequireAdmin/index.tsx';
import { PublicLayout } from '../screens/public/PublicLayout/index.tsx';
import { HomeScreen } from '../screens/public/Home/index.tsx';
import { BookScreen } from '../screens/public/Book/index.tsx';
import { ManageBookingScreen } from '../screens/public/ManageBooking/index.tsx';
import { ReviewScreen } from '../screens/public/Review/index.tsx';
import { AdminLayout } from '../screens/admin/AdminLayout/index.tsx';
import { LoginScreen } from '../screens/admin/Login/index.tsx';
import { OverviewScreen } from '../screens/admin/Overview/index.tsx';
import { BookingsScreen } from '../screens/admin/Bookings/index.tsx';
import { DinnersScreen } from '../screens/admin/Dinners/index.tsx';
import { ReviewsScreen } from '../screens/admin/Reviews/index.tsx';

export function AppRouter(): JSX.Element {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomeScreen />} />
          <Route path="book" element={<BookScreen />} />
          <Route path="manage" element={<ManageBookingScreen />} />
          <Route path="review" element={<ReviewScreen />} />
        </Route>

        <Route path="admin/login" element={<LoginScreen />} />
        <Route
          path="admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<OverviewScreen />} />
          <Route path="bookings" element={<BookingsScreen />} />
          <Route path="dinners" element={<DinnersScreen />} />
          <Route path="reviews" element={<ReviewsScreen />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
