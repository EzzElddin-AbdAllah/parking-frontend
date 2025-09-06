'use client';

import { AdminDashboardScreen } from '@/components/screens/AdminDashboardScreen';
import { Layout } from '@/components/Layout';
import { AuthGuard } from '@/components/AuthGuard';

export default function AdminPage() {
  return (
    <AuthGuard requireAdmin={true}>
      <Layout>
        <AdminDashboardScreen />
      </Layout>
    </AuthGuard>
  );
}
