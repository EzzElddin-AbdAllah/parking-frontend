'use client';

import React from 'react';
import { 
  Loader, 
  Skeleton, 
  Stack, 
  Card, 
  Text, 
  Center,
  Overlay,
  Container,
  Group,
  Button
} from '@mantine/core';
import { IconLoader } from '@tabler/icons-react';

interface LoadingSpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'dots' | 'bars' | 'dots';
  color?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  variant = 'dots',
  color = 'blue',
  className = ''
}) => (
  <Center className={className}>
    <Loader size={size} type={variant} color={color} />
  </Center>
);

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
  className?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  message = 'Loading...',
  className = ''
}) => {
  if (!visible) return null;

  return (
    <Overlay
      className={className}
      center
      backgroundOpacity={0.6}
    >
      <Stack align="center" gap="md">
        <LoadingSpinner size="lg" />
        <Text size="sm" c="white">
          {message}
        </Text>
      </Stack>
    </Overlay>
  );
};

interface LoadingCardProps {
  height?: number;
  className?: string;
}

export const LoadingCard: React.FC<LoadingCardProps> = ({
  height = 200,
  className = ''
}) => (
  <Card className={className} style={{ height }}>
    <Stack gap="md">
      <Skeleton height={20} width="60%" />
      <Skeleton height={16} width="40%" />
      <Skeleton height={16} width="80%" />
      <Skeleton height={16} width="30%" />
    </Stack>
  </Card>
);

interface LoadingTableProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export const LoadingTable: React.FC<LoadingTableProps> = ({
  rows = 5,
  columns = 4,
  className = ''
}) => (
  <div className={className}>
    <Stack gap="sm">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <Group key={rowIndex} gap="md">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} height={16} width={`${100 / columns}%`} />
          ))}
        </Group>
      ))}
    </Stack>
  </div>
);

interface LoadingButtonProps {
  loading: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'filled' | 'outline' | 'light' | 'subtle';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const LoadingButton: React.FC<LoadingButtonProps> = ({
  loading,
  children,
  onClick,
  disabled,
  variant = 'filled',
  size = 'md',
  className = ''
}) => (
  <Button
    variant={variant}
    size={size}
    onClick={onClick}
    disabled={disabled || loading}
    loading={loading}
    leftSection={loading ? <IconLoader size={16} /> : undefined}
    className={className}
  >
    {children}
  </Button>
);

interface LoadingPageProps {
  message?: string;
  height?: number;
}

export const LoadingPage: React.FC<LoadingPageProps> = ({
  message = 'Loading...',
  height = 400
}) => (
  <Container size="sm" className="py-8">
    <Card style={{ height }} className="flex items-center justify-center">
      <Stack align="center" gap="md">
        <LoadingSpinner size="xl" />
        <Text size="lg" c="dimmed">
          {message}
        </Text>
      </Stack>
    </Card>
  </Container>
);

interface LoadingStateProps {
  loading: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  height?: number;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  loading,
  children,
  fallback,
  height = 200
}) => {
  if (loading) {
    return fallback || <LoadingCard height={height} />;
  }
  return <>{children}</>;
};
