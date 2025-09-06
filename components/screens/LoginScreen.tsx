
'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import {
  Title,
  Text,
  Button,
  Stack,
  TextInput,
  PasswordInput,
  Alert,
  LoadingOverlay,
  Paper,
  Center,
  Box,
} from '@mantine/core';
import {
  IconLogin,
  IconAlertCircle,
  IconCheck,
  IconCar,
  IconShield,
} from '@tabler/icons-react';
import { authApi } from '@/services/api';
import { apiClient } from '@/services/apiClient';
import { useAuth } from '@/hooks/useStore';
import { useNotifications } from '@/hooks/useNotifications';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginScreen: React.FC = () => {

  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const router = useRouter();
  const { login, isAuthenticated, isAdmin } = useAuth();
  const { showSuccess, showError } = useNotifications();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const { handleSubmit, formState: { errors } } = form;

  useEffect(() => {

    if (isAuthenticated) {
      if (isAdmin) {
        router.push('/admin');
      } else {
        router.push('/');
      }
    }
  }, [isAuthenticated, isAdmin, router]);

  const handleLogin = async (data: LoginFormData) => {
    setIsLoading(true);
    setLoginError(null);
    setLoginSuccess(false);

    try {
      const response = await authApi.login(data);

      const tokenExpiry = Date.now() + (24 * 60 * 60 * 1000);

      login(response.user, response.token, tokenExpiry);

      apiClient.setAuthToken(response.token);

      setLoginSuccess(true);
      showSuccess({
        title: 'Login Successful',
        message: `Welcome back, ${response.user.username}!`,
      });

      setTimeout(() => {
        if (response.user.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/');
        }
      }, 1000);

    } catch (error: unknown) {

      let errorMessage = 'Login failed. Please check your credentials and try again.';

      if (error && typeof error === 'object') {
        if ('response' in error) {
          const axiosError = error as { response: { data: { message: string } } };
          errorMessage = axiosError.response?.data?.message || errorMessage;
        } else if ('message' in error) {
          errorMessage = (error as { message: string }).message;
        }
      }

      setLoginError(errorMessage);
      showError({
        title: 'Login Failed',
        message: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Center h="100vh" p="md">
      <Box w="100%" maw={400}>
        <Paper shadow="md" p="xl" radius="md" className="relative">
          <LoadingOverlay visible={isLoading} />

          {}
          <Center mb="xl">
            <Stack align="center" gap="xs">
              <IconCar size={48} className="text-blue-600" />
              <Title order={2} ta="center">
                Parking System
              </Title>
              <Text c="dimmed" ta="center" size="sm">
                Sign in to access the system
              </Text>
            </Stack>
          </Center>

          {}
          {loginSuccess && (
            <Alert
              icon={<IconCheck size={16} />}
              color="green"
              mb="md"
              variant="light"
            >
              Login successful! Redirecting...
            </Alert>
          )}

          {}
          {loginError && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              color="red"
              mb="md"
              variant="light"
            >
              {loginError}
            </Alert>
          )}

          {}
          <form onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(handleLogin)(e);
          }}>
            <Stack gap="md">
              <TextInput
                label="Username"
                placeholder="Enter your username"
                {...form.register('username')}
                error={errors.username?.message}
                leftSection={<IconShield size={16} />}
                required
                disabled={isLoading}
              />

              <PasswordInput
                label="Password"
                placeholder="Enter your password"
                {...form.register('password')}
                error={errors.password?.message}
                required
                disabled={isLoading}
              />

              <Button
                type="submit"
                fullWidth
                size="md"
                leftSection={<IconLogin size={16} />}
                loading={isLoading}
                disabled={loginSuccess}
              >
                {loginSuccess ? 'Success!' : 'Sign In'}
              </Button>
            </Stack>
          </form>

          {}
          <Paper mt="xl" p="md" bg="gray.0" radius="md">
            <Text size="sm" fw={500} mb="xs">
              Demo Credentials:
            </Text>
            <Stack gap="xs">
              <Text size="xs" c="dimmed">
                <strong>Admin:</strong> admin / admin123
              </Text>
              <Text size="xs" c="dimmed">
                <strong>Employee:</strong> employee1 / employee123
              </Text>
            </Stack>
          </Paper>
        </Paper>
      </Box>
    </Center>
  );
};
