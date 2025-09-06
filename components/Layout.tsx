'use client';

import React, { useEffect } from 'react';
import { AppShell, Container, Group, Text, Button, Stack, Burger, Drawer, ScrollArea, Divider, Badge } from '@mantine/core';
import { IconHome, IconCar, IconUsers, IconSettings, IconLogout } from '@tabler/icons-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useStore';
import { useDisclosure } from '@mantine/hooks';
import { useWebSocket } from '@/hooks/useWebSocket';
import { usePathname } from 'next/navigation';
import { apiClient } from '@/services/apiClient';
import { TimeDisplay } from './TimeDisplay';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { isAuthenticated, user, logout, token } = useAuth();
  const [opened, { open, close }] = useDisclosure(false);
  const { isConnected } = useWebSocket();
  const pathname = usePathname();

  useEffect(() => {
    if (token) {
      apiClient.setAuthToken(token);
    }
  }, [token]);

  const isActive = (path: string) => pathname === path;

  return (
    <AppShell
      header={{ height: 60 }}
      footer={{ height: 60 }}
      padding="md"
    >
      <AppShell.Header>
        <Container size="xl" h="100%">
          <Group justify="space-between" h="100%" wrap="nowrap">
            <Group gap="md" visibleFrom="md" style={{ flexShrink: 0 }}>
              {isAuthenticated && (
                <Group gap="xs">
                  <Button
                    component={Link}
                    href="/"
                    variant={isActive('/') ? 'filled' : 'subtle'}
                    size="sm"
                    leftSection={<IconHome size={16} />}
                  >
                    Home
                  </Button>
                  <Button
                    component={Link}
                    href="/gate"
                    variant={isActive('/gate') ? 'filled' : 'subtle'}
                    size="sm"
                    leftSection={<IconCar size={16} />}
                  >
                    Gate
                  </Button>
                  <Button
                    component={Link}
                    href="/checkpoint"
                    variant={isActive('/checkpoint') ? 'filled' : 'subtle'}
                    size="sm"
                    leftSection={<IconUsers size={16} />}
                  >
                    Checkpoint
                  </Button>
                  {user?.role === 'admin' && (
                    <Button
                      component={Link}
                      href="/admin"
                      variant={isActive('/admin') ? 'filled' : 'subtle'}
                      size="sm"
                      leftSection={<IconSettings size={16} />}
                    >
                      Admin
                    </Button>
                  )}
                </Group>
              )}

              {}
              <Group gap="md">
                {isAuthenticated && user && (
                  <Group gap="xs">
                    <Text size="sm" c="dimmed">
                      {user.username} ({user.role})
                    </Text>
                    <Badge 
                      color={isConnected ? "green" : "red"} 
                      size="sm"
                    >
                      {isConnected ? "Live Updates Active" : "Offline"}
                    </Badge>
                    <Button
                      variant="subtle"
                      size="sm"
                      leftSection={<IconLogout size={16} />}
                      onClick={logout}
                    >
                      Logout
                    </Button>
                  </Group>
                )}
                <TimeDisplay />
              </Group>
            </Group>

            {}
            <Group gap="md" hiddenFrom="md" style={{ flexShrink: 0 }}>
              {}
              <TimeDisplay />

              {}
              {isAuthenticated && (
                <Burger
                  opened={opened}
                  onClick={open}
                  size="sm"
                  aria-label="Toggle navigation"
                />
              )}
            </Group>
          </Group>
        </Container>
      </AppShell.Header>

      {}
      <Drawer
        opened={opened}
        onClose={close}
        title="Navigation"
        size="sm"
        hiddenFrom="md"
      >
        <ScrollArea h="100%">
          <Stack gap="md">
            {isAuthenticated && user && (
              <>
                <Divider />
                <Group justify="space-between" align="center">
                  <Text size="sm" c="dimmed">
                    Logged in as: {user.username} ({user.role})
                  </Text>
                  <Badge 
                    color={isConnected ? "green" : "red"} 
                    size="sm"
                  >
                    {isConnected ? "Live Updates Active" : "Offline"}
                  </Badge>
                </Group>
                <Divider />
              </>
            )}

            {isAuthenticated && (
              <Stack gap="xs">
                <Button
                  component={Link}
                  href="/"
                  variant={isActive('/') ? 'filled' : 'subtle'}
                  size="md"
                  leftSection={<IconHome size={16} />}
                  fullWidth
                  onClick={close}
                >
                  Home
                </Button>
                <Button
                  component={Link}
                  href="/gate"
                  variant={isActive('/gate') ? 'filled' : 'subtle'}
                  size="md"
                  leftSection={<IconCar size={16} />}
                  fullWidth
                  onClick={close}
                >
                  Gate
                </Button>
                <Button
                  component={Link}
                  href="/checkpoint"
                  variant={isActive('/checkpoint') ? 'filled' : 'subtle'}
                  size="md"
                  leftSection={<IconUsers size={16} />}
                  fullWidth
                  onClick={close}
                >
                  Checkpoint
                </Button>
                {user?.role === 'admin' && (
                  <Button
                    component={Link}
                    href="/admin"
                    variant={isActive('/admin') ? 'filled' : 'subtle'}
                    size="md"
                    leftSection={<IconSettings size={16} />}
                    fullWidth
                    onClick={close}
                  >
                    Admin
                  </Button>
                )}
              </Stack>
            )}

            {isAuthenticated && (
              <>
                <Divider />
                <Button
                  variant="light"
                  color="red"
                  size="md"
                  leftSection={<IconLogout size={16} />}
                  fullWidth
                  onClick={() => {
                    logout();
                    close();
                  }}
                >
                  Logout
                </Button>
              </>
            )}
          </Stack>
        </ScrollArea>
      </Drawer>

      <AppShell.Main>
        <Container size="xl">
          {children}
        </Container>
      </AppShell.Main>

      <AppShell.Footer>
        <Container size="xl" h="100%">
          <Group justify="center" h="100%">
            <Text size="sm" c="dimmed" ta="center">
              © 2024 Parking Reservation System. Built with Next.js, TypeScript, Mantine, and Tailwind CSS.
            </Text>
          </Group>
        </Container>
      </AppShell.Footer>
    </AppShell>
  );
};
