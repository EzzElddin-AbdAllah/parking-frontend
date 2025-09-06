'use client';

import React from 'react';
import { Card, Title, Alert, ScrollArea, Stack, Paper, Group, Text, Badge } from '@mantine/core';
import { IconAlertCircle, IconMapPin } from '@tabler/icons-react';
import { Zone } from '@/types';
import { UI_CONSTANTS } from '@/types/constants';

interface ZoneStatusCardProps {
  zones: Zone[] | undefined;
  zonesError: Error | null;
  title?: string;
  icon?: React.ReactNode;
}

export const ZoneStatusCard: React.FC<ZoneStatusCardProps> = ({ 
  zones, 
  zonesError, 
  title = "Zone Status",
  icon = <IconMapPin className="inline mr-2" size={20} />
}) => {
  return (
    <Card>
      <Title order={4} mb="md">
        {icon}
        {title}
      </Title>
      
      {zonesError ? (
        <Alert icon={<IconAlertCircle size={16} />} color="red">
          Failed to load zone data
        </Alert>
      ) : (
        <ScrollArea h={UI_CONSTANTS.SCROLL_AREA_HEIGHT}>
          <Stack gap="sm">
            {zones?.map(zone => (
              <Paper key={zone.id} p="sm" withBorder>
                <Group justify="space-between" mb="xs">
                  <Text fw={500} size="sm">{zone.name}</Text>
                  <Badge color={zone.open ? 'green' : 'red'} size="sm">
                    {zone.open ? 'Open' : 'Closed'}
                  </Badge>
                </Group>
                <Group justify="space-between">
                  <Text size="xs" c="dimmed">Visitors:</Text>
                  <Text size="xs">{zone.availableForVisitors}/{zone.totalSlots}</Text>
                </Group>
                <Group justify="space-between">
                  <Text size="xs" c="dimmed">Subscribers:</Text>
                  <Text size="xs">{zone.availableForSubscribers}/{zone.totalSlots}</Text>
                </Group>
              </Paper>
            ))}
          </Stack>
        </ScrollArea>
      )}
    </Card>
  );
};
