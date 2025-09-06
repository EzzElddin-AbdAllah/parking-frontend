
'use client';

import { GateScreen } from '@/components/screens/GateScreen';
import { Layout } from '@/components/Layout';
import { AuthGuard } from '@/components/AuthGuard';

export default function GatePage() {
  return (
    <AuthGuard>
      <Layout>
        <GateScreen />
      </Layout>
    </AuthGuard>
  );
}
