
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Center, Loader, Text } from '@mantine/core';
import { useAuth } from '@/hooks/useStore';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
  redirectTo?: string;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ 
  children, 
  requireAdmin = false,
  redirectTo = '/login'
}) => {
  const { isAuthenticated, isAdmin, isLoggingIn } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {

    if (!isHydrated || isLoggingIn) return;

    if (!isAuthenticated) {
      router.push(redirectTo);
      return;
    }

    if (requireAdmin && !isAdmin) {
      router.push('/gate'); // Redirect non-admin users to gate
      return;
    }

    setIsChecking(false);
  }, [isAuthenticated, isAdmin, isLoggingIn, requireAdmin, redirectTo, router, isHydrated]);

  if (!isHydrated || isChecking || isLoggingIn) {
    return (
      <Center h="100vh">
        <div className="text-center">
          <Loader size="lg" />
          <Text mt="md" c="dimmed">
            {!isHydrated ? 'Loading...' : 'Checking authentication...'}
          </Text>
        </div>
      </Center>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (requireAdmin && !isAdmin) {
    return null;
  }

  return <>{children}</>;
};
