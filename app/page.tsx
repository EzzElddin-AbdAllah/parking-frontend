'use client';

import { Button, Group, Stack, Title, Text, Card, Grid } from '@mantine/core';
import { IconCar, IconUsers, IconSettings, IconLogin } from '@tabler/icons-react';
import Link from 'next/link';
import { Layout } from '@/components/Layout';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { useAuth } from '@/hooks/useStore';

export default function Home() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto">
          <Stack gap="xl">
            <Card>
              <Stack align="center" gap="md">
                <IconLogin size={64} color="var(--mantine-color-blue-6)" />
                <Title order={2} ta="center">
                  Welcome to Parking Reservation System
                </Title>
                <Text c="dimmed" ta="center" size="lg">
                  Please sign in to access the system
                </Text>
                <Button 
                  component={Link} 
                  href="/login"
                  size="lg"
                  leftSection={<IconLogin size={16} />}
                >
                  Sign In
                </Button>
              </Stack>
            </Card>
          </Stack>
        </div>
      </Layout>
    );
  }

  return (
    <ErrorBoundary>
      <Layout>
        <div className="max-w-6xl mx-auto">
          <Stack gap="xl">
          <Grid>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Card withBorder h="100%">
                <Stack gap="md" h="100%">
                  <Group>
                    <IconCar size={32} color="var(--mantine-color-blue-6)" />
                    <div>
                      <Title order={3}>Gate Check-in</Title>
                      <Text c="dimmed" size="sm">
                        Visitor and subscriber check-in interface
                      </Text>
                    </div>
                  </Group>
                  <Text size="sm" c="dimmed">
                    Complete check-in system with real-time zone status, 
                    form validation, and ticket generation.
                  </Text>
                  <Button 
                    component={Link} 
                    href="/gate"
                    variant="filled"
                    size="lg"
                    leftSection={<IconCar size={16} />}
                    fullWidth
                  >
                    Open Gate Screen
                  </Button>
                </Stack>
              </Card>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6 }}>
              <Card withBorder h="100%">
                <Stack gap="md" h="100%">
                  <Group>
                    <IconUsers size={32} color="var(--mantine-color-green-6)" />
                    <div>
                      <Title order={3}>Checkpoint</Title>
                      <Text c="dimmed" size="sm">
                        Employee checkout interface
                      </Text>
                    </div>
                  </Group>
                  <Text size="sm" c="dimmed">
                    Employee checkout system with ticket scanning 
                    and payment processing.
                  </Text>
                  <Button 
                    component={Link} 
                    href="/checkpoint"
                    variant="filled"
                    size="lg"
                    leftSection={<IconUsers size={16} />}
                    fullWidth
                  >
                    Open Checkpoint
                  </Button>
                </Stack>
              </Card>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6 }}>
              <Card withBorder h="100%">
                <Stack gap="md" h="100%">
                  <Group>
                    <IconSettings size={32} color="var(--mantine-color-orange-6)" />
                    <div>
                      <Title order={3}>Admin Dashboard</Title>
                      <Text c="dimmed" size="sm">
                        System management interface
                      </Text>
                    </div>
                  </Group>
                  <Text size="sm" c="dimmed">
                    Complete admin panel with live updates, 
                    audit logs, and system configuration.
                  </Text>
                  <Button 
                    component={Link}
                    href="/admin"
                    variant="filled"
                    size="lg"
                    leftSection={<IconSettings size={16} />}
                    fullWidth
                  >
                    Open Admin Dashboard
                  </Button>
                </Stack>
              </Card>
            </Grid.Col>

          </Grid>
          </Stack>
        </div>
      </Layout>
    </ErrorBoundary>
  );
}
