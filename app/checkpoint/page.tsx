
'use client';

import { CheckpointScreen } from '@/components/screens/CheckpointScreen';
import { Layout } from '@/components/Layout';
import { AuthGuard } from '@/components/AuthGuard';

export default function CheckpointPage() {
  return (
    <AuthGuard>
      <Layout>
        <CheckpointScreen />
      </Layout>
    </AuthGuard>
  );
}
