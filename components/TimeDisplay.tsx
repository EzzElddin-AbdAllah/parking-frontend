'use client';

import React, { useState, useEffect } from 'react';
import { Group, Text } from '@mantine/core';
import { IconClock } from '@tabler/icons-react';

export const TimeDisplay: React.FC = () => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setCurrentTime(new Date().toLocaleTimeString());

    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Group gap="xs">
      <IconClock size={16} />
      <Text size="sm" c="dimmed">
        {isClient ? currentTime : '--:--:--'}
      </Text>
    </Group>
  );
};
