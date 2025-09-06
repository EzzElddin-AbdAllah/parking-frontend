'use client';

import React from 'react';
import { Alert, Button, Stack, Title, Text, Card } from '@mantine/core';
import { IconAlertTriangle, IconRefresh } from '@tabler/icons-react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ error, errorInfo });
  }

  resetError = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return <FallbackComponent error={this.state.error!} resetError={this.resetError} />;
      }

      return (
        <Card className="max-w-2xl mx-auto mt-8">
          <Stack gap="md">
            <Alert
              icon={<IconAlertTriangle size={16} />}
              title="Something went wrong"
              color="red"
              variant="light"
            >
              <Text size="sm">
                An unexpected error occurred. Please try refreshing the page or contact support if the problem persists.
              </Text>
            </Alert>

            <Stack gap="sm">
              <Title order={4}>Error Details</Title>
              <Text size="sm" ff="monospace" className="bg-gray-100 p-2 rounded">
                {this.state.error?.message || 'Unknown error'}
              </Text>

              {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm font-medium">
                    Stack Trace (Development)
                  </summary>
                  <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-auto">
                    {this.state.errorInfo.componentStack}
                  </pre>
                </details>
              )}
            </Stack>

            <Button
              leftSection={<IconRefresh size={16} />}
              onClick={this.resetError}
              variant="outline"
            >
              Try Again
            </Button>
          </Stack>
        </Card>
      );
    }

    return this.props.children;
  }
}

export const useErrorHandler = () => {
  return (error: Error) => {
    throw error;
  };
};
