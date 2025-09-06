'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  Title,
  Text,
  Button,
  Group,
  Stack,
  Select,
  TextInput,
  Alert,
  Badge,
  Grid,
  LoadingOverlay,
  Paper,
  Modal,
  Stepper,
  Center,
} from '@mantine/core';
import {
  IconUser,
  IconTicket,
  IconAlertCircle,
  IconCheck,
  IconPrinter,
  IconMapPin,
  IconUsers,
  IconParking,
} from '@tabler/icons-react';
import { useGates, useZones, useCategories, useCheckin, useSubscription } from '@/hooks/useApi';
import { useUI } from '@/hooks/useStore';
import { useWebSocket } from '@/hooks/useWebSocket';
import { Zone, Gate } from '@/types';
import { UI_CONSTANTS } from '@/types/constants';
import { ZoneStatusCard } from '@/components/ZoneStatusCard';

const checkinSchema = z.object({
  gateId: z.string().min(1, 'Please select a gate'),
  zoneId: z.string().min(1, 'Please select a zone'),
  type: z.enum(['visitor', 'subscriber']),
  subscriptionId: z.string().optional(),
}).refine((data) => {
  if (data.type === 'subscriber') {
    return data.subscriptionId && data.subscriptionId.trim().length > 0;
  }
  return true;
}, {
  message: 'Subscription ID is required for subscribers',
  path: ['subscriptionId'],
});

type CheckinFormData = z.infer<typeof checkinSchema>;

export const GateScreen: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [checkinType, setCheckinType] = useState<'visitor' | 'subscriber'>('visitor');
  const [debouncedSubscriptionId, setDebouncedSubscriptionId] = useState<string>('');
  const [subscriptionVerified, setSubscriptionVerified] = useState(false);
  const [subscriptionError, setSubscriptionError] = useState<string | null>(null);
  const [selectedGate, setSelectedGate] = useState<Gate | null>(null);
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketData, setTicketData] = useState<{
    ticketId: string;
    qrCode: string;
    checkinAt: string;
    checkoutAt?: string | null;
  } | null>(null);

  const form = useForm<CheckinFormData>({
    resolver: zodResolver(checkinSchema),
    defaultValues: {
      gateId: '',
      zoneId: '',
      type: 'visitor',
      subscriptionId: '',
    },
  });

  const { data: gates, isLoading: gatesLoading } = useGates();
  const { data: zones, isLoading: zonesLoading, error: zonesError } = useZones();
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const checkinMutation = useCheckin();
  const { showSuccess, showError } = useUI();

  const subscriptionId = form.watch('subscriptionId');
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSubscriptionId(subscriptionId || '');
    }, UI_CONSTANTS.DEBOUNCE_DELAY);

    return () => clearTimeout(timer);
  }, [subscriptionId]);

  const { 
    data: subscription, 
    isLoading: subscriptionLoading, 
    error: subError 
  } = useSubscription(
    debouncedSubscriptionId,
    checkinType === 'subscriber' && !!debouncedSubscriptionId.trim()
  );

  const { watch, setValue, handleSubmit, formState: { errors } } = form;
  const watchedType = watch('type');
  const watchedGateId = watch('gateId');
  const watchedZoneId = watch('zoneId');

  useEffect(() => {
    if (watchedType) {
      setCheckinType(watchedType);
      if (watchedType === 'visitor') {
        setValue('subscriptionId', '');
        setSubscriptionVerified(false);
        setSubscriptionError(null);
      }
    }
  }, [watchedType, setValue]);

  useEffect(() => {
    if (checkinType === 'subscriber' && debouncedSubscriptionId.trim()) {
      if (subscription) {
        setSubscriptionVerified(true);
        setSubscriptionError(null);
      } else if (subError) {
        setSubscriptionVerified(false);
        setSubscriptionError('Invalid subscription ID');
      } else if (!subscriptionLoading) {
        setSubscriptionVerified(false);
        setSubscriptionError(null);
      }
    } else if (checkinType === 'subscriber' && !debouncedSubscriptionId.trim()) {
      setSubscriptionVerified(false);
      setSubscriptionError(null);
    }
  }, [subscription, subError, subscriptionLoading, checkinType, debouncedSubscriptionId]);

  useEffect(() => {
    if (watchedGateId && gates) {
      const gate = gates.find(g => g.id === watchedGateId);
      setSelectedGate(gate || null);
    }
  }, [watchedGateId, gates]);

  useEffect(() => {
    if (watchedZoneId && zones) {
      const zone = zones.find(z => z.id === watchedZoneId);
      setSelectedZone(zone || null);
    }
  }, [watchedZoneId, zones]);

  const handleZoneUpdate = useCallback(() => {
  }, []);
  const handleAdminUpdate = useCallback(() => {
  }, []);

  const { subscribeToGate, unsubscribeFromGate, isConnected } = useWebSocket({
    onZoneUpdate: handleZoneUpdate,
    onAdminUpdate: handleAdminUpdate,
  });

  useEffect(() => {
    if (watchedGateId && isConnected) {
      subscribeToGate(watchedGateId);
      return () => unsubscribeFromGate(watchedGateId);
    }
  }, [watchedGateId, isConnected, subscribeToGate, unsubscribeFromGate]);

  const handleCheckin = async (data: CheckinFormData) => {
    try {
      const checkinData = {
        gateId: data.gateId,
        zoneId: data.zoneId,
        type: data.type,
        subscriptionId: data.type === 'subscriber' ? data.subscriptionId : undefined,
      };

      const result = await checkinMutation.mutateAsync(checkinData);
      
      setTicketData({
        ticketId: result.ticket.id,
        qrCode: result.ticket.id,
        checkinAt: result.ticket.checkinAt,
      });
      
      setShowTicketModal(true);
      showSuccess('Check-in successful!');
      
      setActiveStep(0);
      form.reset();
    } catch (error) {
      showError('Check-in failed. Please try again.');
    }
  };

  const handlePrintTicket = (ticket: { ticketId: string; qrCode: string; checkinAt: string }) => {
    const printWindow = window.open('', '_blank', `width=${UI_CONSTANTS.PRINT_WINDOW_WIDTH},height=${UI_CONSTANTS.PRINT_WINDOW_HEIGHT}`);
    if (!printWindow) {
      showError('Please allow popups for this site to print tickets');
      return;
    }

    const ticketHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Parking Ticket</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
            .ticket { 
              border: 2px solid #000; 
              padding: ${UI_CONSTANTS.TICKET_PADDING}px; 
              max-width: ${UI_CONSTANTS.TICKET_MAX_WIDTH}px; 
              margin: 0 auto;
            }
            .header { text-align: center; margin-bottom: 20px; }
            .qr-code { text-align: center; margin: 20px 0; }
            .details { margin: 20px 0; }
            .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="ticket">
            <div class="header">
              <h1>PARKING TICKET</h1>
              <p>Keep this ticket safe</p>
            </div>
            <div class="qr-code">
              <div style="font-family: monospace; font-size: 24px; letter-spacing: 2px;">${ticket.qrCode}</div>
            </div>
            <div class="details">
              <div class="detail-row">
                <span><strong>Ticket ID:</strong></span>
                <span>${ticket.ticketId}</span>
              </div>
              <div class="detail-row">
                <span><strong>Check-in Time:</strong></span>
                <span>${new Date(ticket.checkinAt).toLocaleString()}</span>
              </div>
            </div>
            <div class="footer">
              <p>Present this ticket when exiting</p>
            </div>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(ticketHTML);
    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.print();
      printWindow.close();
    };
  };

  const availableZones = zones?.filter(zone => {
    if (!selectedGate) return false;
    if (!selectedGate.zoneIds.includes(zone.id)) return false;

    if (checkinType === 'visitor') {
      return zone.availableForVisitors > 0 && zone.open;
    } else if (checkinType === 'subscriber') {
      return zone.availableForSubscribers > 0 && zone.open;
    }
    return false;
  }) || [];

  const zoneCategory = categories?.find(cat => 
    selectedZone?.categoryId === cat.id
  );
  const isLoading = gatesLoading || zonesLoading || categoriesLoading || checkinMutation.isPending || subscriptionLoading;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <Stack gap="lg">
        <Grid>
          <Grid.Col span={{ base: 12, md: 8 }}>
            <Card className="relative">
              <LoadingOverlay visible={isLoading} />
              
              <Title order={3} mb="md">
                <IconTicket className="inline mr-2" size={20} />
                Check-in Form
              </Title>

              <form onSubmit={handleSubmit(handleCheckin)}>
                <Stepper active={activeStep} onStepClick={setActiveStep} mb="xl">
                  <Stepper.Step
                    label="Select Type"
                    description="Choose visitor or subscriber"
                    icon={<IconUser size={16} />}
                  />
                  <Stepper.Step
                    label="Select Gate & Zone"
                    description="Choose parking location"
                    icon={<IconMapPin size={16} />}
                  />
                  <Stepper.Step
                    label="Confirm & Check-in"
                    description="Review and complete check-in"
                    icon={<IconCheck size={16} />}
                  />
                </Stepper>

                {activeStep === 0 && (
                  <Stack gap="md">
                    <Title order={4}>Select Check-in Type</Title>
                    <Group>
                      <Button
                        variant={checkinType === 'visitor' ? 'filled' : 'outline'}
                        leftSection={<IconUser size={16} />}
                        onClick={() => {
                          setCheckinType('visitor');
                          setValue('type', 'visitor');
                          setValue('subscriptionId', '');
                          setSubscriptionVerified(false);
                          setSubscriptionError(null);
                        }}
                        size="lg"
                      >
                        Visitor
                      </Button>
                      <Button
                        variant={checkinType === 'subscriber' ? 'filled' : 'outline'}
                        leftSection={<IconUsers size={16} />}
                        onClick={() => {
                          setCheckinType('subscriber');
                          setValue('type', 'subscriber');
                        }}
                        size="lg"
                      >
                        Subscriber
                      </Button>
                    </Group>

                    {checkinType === 'subscriber' && (
                      <Stack gap="sm">
                        <TextInput
                          label="Subscription ID"
                          placeholder="Enter subscription ID"
                          value={form.watch('subscriptionId') || ''}
                          onChange={(e) => setValue('subscriptionId', e.target.value)}
                          error={errors.subscriptionId?.message}
                          leftSection={<IconTicket size={16} />}
                          required
                        />
                        {subscriptionLoading && (
                          <Center p="sm">
                            <LoadingOverlay visible />
                          </Center>
                        )}
                        {subscriptionVerified && subscription && (
                          <Alert color="green" icon={<IconCheck size={16} />}>
                            <Text size="sm">
                              Subscription verified for <strong>{subscription.userName}</strong>
                            </Text>
                          </Alert>
                        )}
                        {subscriptionError && (
                          <Alert color="red" icon={<IconAlertCircle size={16} />}>
                            <Text size="sm">{subscriptionError}</Text>
                          </Alert>
                        )}
                      </Stack>
                    )}

                    <Group>
                      <Button 
                        onClick={() => setActiveStep(1)}
                        disabled={checkinType === 'subscriber' && (!form.watch('subscriptionId')?.trim() || !subscriptionVerified)}
                      >
                        Next Step
                      </Button>
                    </Group>
                  </Stack>
                )}

                {activeStep === 1 && (
                  <Stack gap="md">
                    <Title order={4}>Select Gate and Zone</Title>
                    
                    <Select
                      label="Select Gate"
                      placeholder="Choose a gate"
                      data={gates?.map(gate => ({
                        value: gate.id,
                        label: `${gate.name} - ${gate.location}`,
                      })) || []}
                      value={watchedGateId}
                      onChange={(value) => setValue('gateId', value || '')}
                      error={errors.gateId?.message}
                      leftSection={<IconMapPin size={16} />}
                      required
                    />

                    {watchedGateId && (
                      <Select
                        label="Select Zone"
                        placeholder="Choose a zone"
                        data={availableZones.map(zone => ({
                          value: zone.id,
                          label: `${zone.name} (${checkinType === 'visitor' ? zone.availableForVisitors : zone.availableForSubscribers}/${zone.totalSlots} available)`,
                        }))}
                        value={watchedZoneId}
                        onChange={(value) => setValue('zoneId', value || '')}
                        error={errors.zoneId?.message}
                        leftSection={<IconParking size={16} />}
                        required
                      />
                    )}

                    <Group>
                      <Button variant="outline" onClick={() => setActiveStep(0)}>
                        Previous
                      </Button>
                      <Button 
                        onClick={() => setActiveStep(2)}
                      >
                        Next Step
                      </Button>
                    </Group>
                  </Stack>
                )}

                {activeStep === 2 && (
                  <Stack gap="md">
                    <Title order={4}>Confirm Check-in</Title>
                    
                    {selectedZone && (
                      <Paper p="md" withBorder>
                        <Title order={5} mb="md">Check-in Summary</Title>
                        <Stack gap="sm">
                          <Group justify="space-between">
                            <Text fw={500}>Type:</Text>
                            <Badge color={checkinType === 'visitor' ? 'blue' : 'green'}>
                              {checkinType === 'visitor' ? 'Visitor' : 'Subscriber'}
                            </Badge>
                          </Group>
                          
                          {checkinType === 'subscriber' && subscription && (
                            <>
                              <Group justify="space-between">
                                <Text fw={500}>Subscriber:</Text>
                                <Text>{subscription.userName}</Text>
                              </Group>
                              <Group justify="space-between">
                                <Text fw={500}>Subscription ID:</Text>
                                <Text ff="monospace" size="sm">{subscription.id}</Text>
                              </Group>
                            </>
                          )}
                          
                          <Group justify="space-between">
                            <Text fw={500}>Zone:</Text>
                            <Text>{selectedZone.name}</Text>
                          </Group>
                          
                          {zoneCategory && (
                            <Group justify="space-between">
                              <Text fw={500}>Category:</Text>
                              <Text>{zoneCategory.name}</Text>
                            </Group>
                          )}
                        </Stack>
                      </Paper>
                    )}

                    <Group>
                      <Button variant="outline" onClick={() => setActiveStep(1)}>
                        Previous
                      </Button>
                      <Button 
                        type="submit"
                        loading={checkinMutation.isPending}
                        leftSection={<IconCheck size={16} />}
                      >
                        Complete Check-in
                      </Button>
                    </Group>
                  </Stack>
                )}
              </form>
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 4 }}>
            <Stack gap="md">
              <ZoneStatusCard 
                zones={zones} 
                zonesError={zonesError}
                title="Zone Status"
                icon={<IconParking className="inline mr-2" size={20} />}
              />
            </Stack>
          </Grid.Col>
        </Grid>

        <Modal
          opened={showTicketModal}
          onClose={() => setShowTicketModal(false)}
          title="Check-in Successful"
          size="md"
        >
          {ticketData && (
            <Stack gap="md">
              <Paper p="md" withBorder>
                <Title order={5} mb="md">Your Parking Ticket</Title>
                <Stack gap="sm">
                  <Group justify="space-between">
                    <Text fw={500}>Ticket ID:</Text>
                    <Text ff="monospace">{ticketData.ticketId}</Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fw={500}>QR Code:</Text>
                    <Text ff="monospace" size="lg">{ticketData.qrCode}</Text>
                  </Group>
                  <Group justify="space-between">
                    <Text fw={500}>Check-in Time:</Text>
                    <Text>{new Date(ticketData.checkinAt).toLocaleString()}</Text>
                  </Group>
                </Stack>
              </Paper>
              
              <Group>
                <Button
                  onClick={() => handlePrintTicket(ticketData)}
                  leftSection={<IconPrinter size={16} />}
                  fullWidth
                >
                  Print Ticket
                </Button>
              </Group>
            </Stack>
          )}
        </Modal>
      </Stack>
    </div>
  );
};